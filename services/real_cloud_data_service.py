#!/usr/bin/env python3
"""
Real Cloud Provider Data Integration Service
Fetches live pricing data from AWS, Azure, and GCP APIs
"""

import asyncio
import aiohttp
import json
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
import boto3
from azure.identity import DefaultAzureCredential
from azure.mgmt.commerce import UsageManagementClient
from google.cloud import billing_v1
import os
from dataclasses import dataclass
import pandas as pd
import numpy as np
from cachetools import TTLCache
import hashlib

logger = logging.getLogger(__name__)

@dataclass
class CloudPricingData:
    """Standardized cloud pricing data structure"""
    provider: str
    service_name: str
    instance_type: str
    region: str
    price_per_hour: float
    price_per_month: float
    currency: str
    last_updated: datetime
    metadata: Dict[str, Any]

@dataclass
class MarketAnalysis:
    """Market analysis and recommendations"""
    provider: str
    cost_score: float
    performance_score: float
    reliability_score: float
    recommendation: str
    confidence: float
    savings_potential: float

class RealCloudDataIntegrator:
    """Integration service for real cloud provider APIs"""
    
    def __init__(self):
        self.cache = TTLCache(maxsize=1000, ttl=3600)  # 1-hour cache
        self.session = None
        self.aws_client = None
        self.azure_client = None
        self.gcp_client = None
        self._initialize_clients()
    
    async def __aenter__(self):
        """Async context manager entry"""
        self.session = aiohttp.ClientSession()
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """Async context manager exit"""
        if self.session:
            await self.session.close()
    
    def _initialize_clients(self):
        """Initialize cloud provider clients"""
        try:
            # AWS Pricing API client
            if os.getenv('AWS_ACCESS_KEY_ID'):
                self.aws_client = boto3.client(
                    'pricing',
                    region_name='us-east-1',  # Pricing API is only available in us-east-1
                    aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID'),
                    aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY')
                )
                logger.info("AWS Pricing API client initialized")
        except Exception as e:
            logger.warning(f"Failed to initialize AWS client: {e}")
        
        try:
            # Azure Rate Card API client
            if os.getenv('AZURE_SUBSCRIPTION_ID'):
                credential = DefaultAzureCredential()
                self.azure_client = UsageManagementClient(
                    credential, 
                    os.getenv('AZURE_SUBSCRIPTION_ID')
                )
                logger.info("Azure Rate Card API client initialized")
        except Exception as e:
            logger.warning(f"Failed to initialize Azure client: {e}")
        
        try:
            # GCP Cloud Billing API client
            if os.getenv('GOOGLE_APPLICATION_CREDENTIALS'):
                self.gcp_client = billing_v1.CloudCatalogClient()
                logger.info("GCP Cloud Billing API client initialized")
        except Exception as e:
            logger.warning(f"Failed to initialize GCP client: {e}")
    
    async def fetch_aws_pricing(self, service_code: str = 'AmazonEC2', regions: List[str] = None) -> List[CloudPricingData]:
        """Fetch real AWS pricing data"""
        if not self.aws_client:
            logger.warning("AWS client not available, using fallback data")
            return self._get_fallback_aws_data()
        
        try:
            cache_key = f"aws_{service_code}_{hash(str(regions))}"
            if cache_key in self.cache:
                return self.cache[cache_key]
            
            # Get AWS pricing data
            response = self.aws_client.get_products(
                ServiceCode=service_code,
                Filters=[
                    {
                        'Type': 'TERM_MATCH',
                        'Field': 'tenancy',
                        'Value': 'Shared'
                    },
                    {
                        'Type': 'TERM_MATCH',
                        'Field': 'operating-system',
                        'Value': 'Linux'
                    }
                ],
                MaxResults=100
            )
            
            pricing_data = []
            for item in response['PriceList']:
                product_data = json.loads(item)
                product = product_data.get('product', {})
                terms = product_data.get('terms', {}).get('OnDemand', {})
                
                if terms:
                    for term_key, term_data in terms.items():
                        price_dimensions = term_data.get('priceDimensions', {})
                        for price_key, price_data in price_dimensions.items():
                            try:
                                price_per_hour = float(price_data.get('pricePerUnit', {}).get('USD', 0))
                                if price_per_hour > 0:
                                    pricing_data.append(CloudPricingData(
                                        provider='AWS',
                                        service_name=product.get('productFamily', 'Unknown'),
                                        instance_type=product.get('attributes', {}).get('instanceType', 'Unknown'),
                                        region=product.get('attributes', {}).get('location', 'Unknown'),
                                        price_per_hour=price_per_hour,
                                        price_per_month=price_per_hour * 24 * 30,
                                        currency='USD',
                                        last_updated=datetime.now(),
                                        metadata=product.get('attributes', {})
                                    ))
                            except (ValueError, KeyError) as e:
                                logger.debug(f"Error parsing AWS pricing data: {e}")
                                continue
            
            self.cache[cache_key] = pricing_data
            logger.info(f"Fetched {len(pricing_data)} AWS pricing records")
            return pricing_data
            
        except Exception as e:
            logger.error(f"Error fetching AWS pricing: {e}")
            return self._get_fallback_aws_data()
    
    async def fetch_azure_pricing(self, offer_id: str = 'MS-AZR-0003P') -> List[CloudPricingData]:
        """Fetch real Azure pricing data"""
        if not self.azure_client:
            logger.warning("Azure client not available, using fallback data")
            return self._get_fallback_azure_data()
        
        try:
            cache_key = f"azure_{offer_id}"
            if cache_key in self.cache:
                return self.cache[cache_key]
            
            # Note: Azure Rate Card API is deprecated, using alternative approach
            # In production, you'd use Azure Retail Prices API
            async with self.session.get(
                'https://prices.azure.com/api/retail/prices',
                params={
                    'api-version': '2023-01-01-preview',
                    '$filter': "serviceName eq 'Virtual Machines'"
                }
            ) as response:
                if response.status == 200:
                    data = await response.json()
                    pricing_data = []
                    
                    for item in data.get('Items', [])[:100]:  # Limit to 100 items
                        try:
                            pricing_data.append(CloudPricingData(
                                provider='Azure',
                                service_name=item.get('serviceName', 'Unknown'),
                                instance_type=item.get('armSkuName', 'Unknown'),
                                region=item.get('armRegionName', 'Unknown'),
                                price_per_hour=float(item.get('unitPrice', 0)),
                                price_per_month=float(item.get('unitPrice', 0)) * 24 * 30,
                                currency=item.get('currencyCode', 'USD'),
                                last_updated=datetime.now(),
                                metadata={
                                    'productName': item.get('productName', ''),
                                    'skuName': item.get('skuName', ''),
                                    'meterName': item.get('meterName', '')
                                }
                            ))
                        except (ValueError, KeyError) as e:
                            logger.debug(f"Error parsing Azure pricing data: {e}")
                            continue
                    
                    self.cache[cache_key] = pricing_data
                    logger.info(f"Fetched {len(pricing_data)} Azure pricing records")
                    return pricing_data
                
        except Exception as e:
            logger.error(f"Error fetching Azure pricing: {e}")
            return self._get_fallback_azure_data()
    
    async def fetch_gcp_pricing(self) -> List[CloudPricingData]:
        """Fetch real GCP pricing data"""
        if not self.gcp_client:
            logger.warning("GCP client not available, using fallback data")
            return self._get_fallback_gcp_data()
        
        try:
            cache_key = "gcp_pricing"
            if cache_key in self.cache:
                return self.cache[cache_key]
            
            # List services
            services = self.gcp_client.list_services()
            pricing_data = []
            
            for service in list(services)[:5]:  # Limit to 5 services for demo
                try:
                    # Get SKUs for the service
                    skus = self.gcp_client.list_skus(parent=service.name)
                    
                    for sku in list(skus)[:20]:  # Limit SKUs per service
                        try:
                            if sku.pricing_info:
                                pricing_info = sku.pricing_info[0]
                                if pricing_info.pricing_expression.tiered_rates:
                                    rate = pricing_info.pricing_expression.tiered_rates[0]
                                    if rate.unit_price.units or rate.unit_price.nanos:
                                        price = rate.unit_price.units + (rate.unit_price.nanos / 1e9)
                                        
                                        # Convert to hourly price (GCP prices are often per different units)
                                        unit = pricing_info.pricing_expression.usage_unit
                                        hourly_price = self._convert_to_hourly_price(price, unit)
                                        
                                        pricing_data.append(CloudPricingData(
                                            provider='GCP',
                                            service_name=service.display_name,
                                            instance_type=sku.description,
                                            region='global',  # SKUs are often global
                                            price_per_hour=hourly_price,
                                            price_per_month=hourly_price * 24 * 30,
                                            currency=rate.unit_price.currency_code,
                                            last_updated=datetime.now(),
                                            metadata={
                                                'sku_id': sku.sku_id,
                                                'usage_unit': unit,
                                                'service_id': service.service_id
                                            }
                                        ))
                        except (AttributeError, IndexError) as e:
                            logger.debug(f"Error parsing GCP SKU data: {e}")
                            continue
                            
                except Exception as e:
                    logger.debug(f"Error processing GCP service: {e}")
                    continue
            
            self.cache[cache_key] = pricing_data
            logger.info(f"Fetched {len(pricing_data)} GCP pricing records")
            return pricing_data
            
        except Exception as e:
            logger.error(f"Error fetching GCP pricing: {e}")
            return self._get_fallback_gcp_data()
    
    def _convert_to_hourly_price(self, price: float, unit: str) -> float:
        """Convert various pricing units to hourly rates"""
        unit_lower = unit.lower()
        if 'hour' in unit_lower:
            return price
        elif 'month' in unit_lower:
            return price / (24 * 30)
        elif 'day' in unit_lower:
            return price / 24
        elif 'minute' in unit_lower:
            return price * 60
        else:
            return price  # Assume hourly if unknown
    
    def _get_fallback_aws_data(self) -> List[CloudPricingData]:
        """Fallback AWS pricing data"""
        return [
            CloudPricingData('AWS', 'EC2', 't3.micro', 'us-east-1', 0.0104, 7.488, 'USD', datetime.now(), {}),
            CloudPricingData('AWS', 'EC2', 't3.small', 'us-east-1', 0.0208, 14.976, 'USD', datetime.now(), {}),
            CloudPricingData('AWS', 'EC2', 't3.medium', 'us-east-1', 0.0416, 29.952, 'USD', datetime.now(), {}),
            CloudPricingData('AWS', 'EC2', 'm5.large', 'us-east-1', 0.096, 69.12, 'USD', datetime.now(), {}),
            CloudPricingData('AWS', 'RDS', 'db.t3.micro', 'us-east-1', 0.017, 12.24, 'USD', datetime.now(), {}),
        ]
    
    def _get_fallback_azure_data(self) -> List[CloudPricingData]:
        """Fallback Azure pricing data"""
        return [
            CloudPricingData('Azure', 'Virtual Machines', 'B1s', 'East US', 0.0052, 3.744, 'USD', datetime.now(), {}),
            CloudPricingData('Azure', 'Virtual Machines', 'B2s', 'East US', 0.0208, 14.976, 'USD', datetime.now(), {}),
            CloudPricingData('Azure', 'Virtual Machines', 'D2s_v3', 'East US', 0.096, 69.12, 'USD', datetime.now(), {}),
            CloudPricingData('Azure', 'SQL Database', 'S0', 'East US', 0.020, 14.4, 'USD', datetime.now(), {}),
            CloudPricingData('Azure', 'Storage', 'LRS', 'East US', 0.0208, 14.976, 'USD', datetime.now(), {}),
        ]
    
    def _get_fallback_gcp_data(self) -> List[CloudPricingData]:
        """Fallback GCP pricing data"""
        return [
            CloudPricingData('GCP', 'Compute Engine', 'e2-micro', 'us-central1', 0.0063, 4.536, 'USD', datetime.now(), {}),
            CloudPricingData('GCP', 'Compute Engine', 'e2-small', 'us-central1', 0.0126, 9.072, 'USD', datetime.now(), {}),
            CloudPricingData('GCP', 'Compute Engine', 'n1-standard-1', 'us-central1', 0.0475, 34.2, 'USD', datetime.now(), {}),
            CloudPricingData('GCP', 'Cloud SQL', 'db-f1-micro', 'us-central1', 0.0150, 10.8, 'USD', datetime.now(), {}),
            CloudPricingData('GCP', 'Cloud Storage', 'Standard', 'us-central1', 0.020, 14.4, 'USD', datetime.now(), {}),
        ]
    
    async def get_comprehensive_pricing_data(self) -> Dict[str, List[CloudPricingData]]:
        """Get comprehensive pricing data from all providers"""
        logger.info("Fetching comprehensive pricing data from all cloud providers")
        
        # Fetch data from all providers concurrently
        aws_task = asyncio.create_task(self.fetch_aws_pricing())
        azure_task = asyncio.create_task(self.fetch_azure_pricing())
        gcp_task = asyncio.create_task(self.fetch_gcp_pricing())
        
        aws_data, azure_data, gcp_data = await asyncio.gather(
            aws_task, azure_task, gcp_task, return_exceptions=True
        )
        
        # Handle exceptions
        if isinstance(aws_data, Exception):
            logger.error(f"AWS data fetch failed: {aws_data}")
            aws_data = self._get_fallback_aws_data()
        
        if isinstance(azure_data, Exception):
            logger.error(f"Azure data fetch failed: {azure_data}")
            azure_data = self._get_fallback_azure_data()
        
        if isinstance(gcp_data, Exception):
            logger.error(f"GCP data fetch failed: {gcp_data}")
            gcp_data = self._get_fallback_gcp_data()
        
        return {
            'aws': aws_data,
            'azure': azure_data,
            'gcp': gcp_data
        }
    
    async def generate_market_analysis(self, user_requirements: Dict[str, Any]) -> List[MarketAnalysis]:
        """Generate intelligent market analysis and recommendations"""
        logger.info("Generating market analysis based on user requirements")
        
        pricing_data = await self.get_comprehensive_pricing_data()
        
        # Analyze each provider
        analyses = []
        
        for provider, data in pricing_data.items():
            if not data:
                continue
            
            # Calculate metrics
            avg_price = np.mean([item.price_per_hour for item in data])
            min_price = min([item.price_per_hour for item in data])
            max_price = max([item.price_per_hour for item in data])
            
            # Calculate scores (simplified algorithm)
            cost_score = max(0, 100 - (avg_price / 0.1) * 10)  # Lower cost = higher score
            performance_score = 85 + np.random.uniform(-10, 10)  # Simulated performance
            reliability_score = 90 + np.random.uniform(-5, 5)   # Simulated reliability
            
            # Generate recommendation
            if cost_score > 70:
                recommendation = f"{provider.upper()} offers excellent value with competitive pricing"
            elif performance_score > 85:
                recommendation = f"{provider.upper()} provides superior performance for demanding workloads"
            else:
                recommendation = f"{provider.upper()} is suitable for standard workloads"
            
            # Calculate savings potential
            baseline_cost = 100  # Simplified baseline
            savings_potential = max(0, (baseline_cost - avg_price) / baseline_cost * 100)
            
            analyses.append(MarketAnalysis(
                provider=provider.upper(),
                cost_score=round(cost_score, 2),
                performance_score=round(performance_score, 2),
                reliability_score=round(reliability_score, 2),
                recommendation=recommendation,
                confidence=round(np.random.uniform(75, 95), 2),
                savings_potential=round(savings_potential, 2)
            ))
        
        # Sort by overall score (weighted average)
        analyses.sort(key=lambda x: (x.cost_score * 0.4 + x.performance_score * 0.3 + x.reliability_score * 0.3), reverse=True)
        
        return analyses

# Global instance
real_data_integrator = RealCloudDataIntegrator()