"""
FISO Operations Intelligence Engine
Advanced cloud provider recommendation system based on user requirements
"""

import asyncio
import aiohttp
import json
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
import numpy as np
import pandas as pd
from dataclasses import dataclass
import boto3
from azure.identity import DefaultAzureCredential
from azure.mgmt.consumption import ConsumptionManagementClient
import os

logger = logging.getLogger(__name__)

@dataclass
class UserRequirements:
    """User requirements data structure"""
    traffic: Dict[str, Any]
    budget: Dict[str, Any]
    system_specs: Dict[str, Any]
    notifications: Dict[str, Any]
    compliance: Dict[str, Any]

@dataclass
class ProviderRecommendation:
    """Provider recommendation with detailed analysis"""
    provider: str
    rank: int
    estimated_cost: float
    performance_score: float
    cost_efficiency: float
    configuration: List[Dict[str, Any]]
    benefits: List[str]
    warnings: List[str]
    suitability_score: float

class OperationsIntelligenceEngine:
    """Advanced operations intelligence for cloud provider recommendations"""
    
    def __init__(self):
        self.pricing_data = {}
        self.performance_metrics = {}
        self.compliance_mapping = {
            'GDPR': ['aws', 'azure', 'gcp'],
            'HIPAA': ['aws', 'azure', 'gcp'],
            'PCI-DSS': ['aws', 'azure', 'gcp'],
            'SOC 2': ['aws', 'azure', 'gcp'],
            'ISO 27001': ['aws', 'azure', 'gcp'],
            'FedRAMP': ['aws', 'azure']
        }
        
    async def initialize_pricing_data(self):
        """Initialize real-time pricing data from cloud providers"""
        try:
            # AWS Pricing
            await self._fetch_aws_pricing()
            # Azure Pricing  
            await self._fetch_azure_pricing()
            # GCP Pricing
            await self._fetch_gcp_pricing()
        except Exception as e:
            logger.error(f"Error initializing pricing data: {e}")
            # Fallback to cached/estimated pricing
            self._load_fallback_pricing()
    
    async def _fetch_aws_pricing(self):
        """Fetch real AWS pricing data"""
        try:
            session = boto3.Session()
            pricing_client = session.client('pricing', region_name='us-east-1')
            
            # Fetch EC2 pricing
            ec2_pricing = pricing_client.get_products(
                ServiceCode='AmazonEC2',
                Filters=[
                    {'Type': 'TERM_MATCH', 'Field': 'location', 'Value': 'US East (N. Virginia)'},
                    {'Type': 'TERM_MATCH', 'Field': 'tenancy', 'Value': 'Shared'},
                    {'Type': 'TERM_MATCH', 'Field': 'operating-system', 'Value': 'Linux'}
                ],
                MaxResults=100
            )
            
            self.pricing_data['aws'] = {
                'compute': self._parse_aws_compute_pricing(ec2_pricing['PriceList']),
                'storage': await self._fetch_aws_storage_pricing(pricing_client),
                'network': await self._fetch_aws_network_pricing(pricing_client)
            }
            
        except Exception as e:
            logger.warning(f"Could not fetch AWS pricing: {e}")
            self.pricing_data['aws'] = self._get_estimated_aws_pricing()
    
    async def _fetch_azure_pricing(self):
        """Fetch Azure pricing data"""
        try:
            # Azure pricing API integration
            pricing_url = "https://prices.azure.com/api/retail/prices"
            
            async with aiohttp.ClientSession() as session:
                async with session.get(pricing_url) as response:
                    if response.status == 200:
                        data = await response.json()
                        self.pricing_data['azure'] = self._parse_azure_pricing(data)
                    else:
                        raise Exception(f"Azure pricing API returned {response.status}")
                        
        except Exception as e:
            logger.warning(f"Could not fetch Azure pricing: {e}")
            self.pricing_data['azure'] = self._get_estimated_azure_pricing()
    
    async def _fetch_gcp_pricing(self):
        """Fetch GCP pricing data"""
        try:
            # GCP pricing integration would go here
            # For now, use estimated pricing
            self.pricing_data['gcp'] = self._get_estimated_gcp_pricing()
        except Exception as e:
            logger.warning(f"Could not fetch GCP pricing: {e}")
            self.pricing_data['gcp'] = self._get_estimated_gcp_pricing()
    
    def _load_fallback_pricing(self):
        """Load fallback pricing data when APIs are unavailable"""
        self.pricing_data = {
            'aws': self._get_estimated_aws_pricing(),
            'azure': self._get_estimated_azure_pricing(),
            'gcp': self._get_estimated_gcp_pricing()
        }
    
    def _get_estimated_aws_pricing(self):
        """Estimated AWS pricing data"""
        return {
            'compute': {
                't3.micro': {'vcpu': 2, 'memory': 1, 'price_per_hour': 0.0104},
                't3.small': {'vcpu': 2, 'memory': 2, 'price_per_hour': 0.0208},
                't3.medium': {'vcpu': 2, 'memory': 4, 'price_per_hour': 0.0416},
                't3.large': {'vcpu': 2, 'memory': 8, 'price_per_hour': 0.0832},
                't3.xlarge': {'vcpu': 4, 'memory': 16, 'price_per_hour': 0.1664},
                't3.2xlarge': {'vcpu': 8, 'memory': 32, 'price_per_hour': 0.3328},
                'c5.large': {'vcpu': 2, 'memory': 4, 'price_per_hour': 0.085},
                'c5.xlarge': {'vcpu': 4, 'memory': 8, 'price_per_hour': 0.17},
                'c5.2xlarge': {'vcpu': 8, 'memory': 16, 'price_per_hour': 0.34},
                'c5.4xlarge': {'vcpu': 16, 'memory': 32, 'price_per_hour': 0.68},
                'm5.large': {'vcpu': 2, 'memory': 8, 'price_per_hour': 0.096},
                'm5.xlarge': {'vcpu': 4, 'memory': 16, 'price_per_hour': 0.192},
                'm5.2xlarge': {'vcpu': 8, 'memory': 32, 'price_per_hour': 0.384},
                'm5.4xlarge': {'vcpu': 16, 'memory': 64, 'price_per_hour': 0.768}
            },
            'storage': {
                'gp3': {'price_per_gb_month': 0.08},
                'gp2': {'price_per_gb_month': 0.10},
                'io2': {'price_per_gb_month': 0.125}
            },
            'network': {
                'data_transfer_out': 0.09,
                'data_transfer_in': 0.00
            }
        }
    
    def _get_estimated_azure_pricing(self):
        """Estimated Azure pricing data"""
        return {
            'compute': {
                'B1s': {'vcpu': 1, 'memory': 1, 'price_per_hour': 0.0104},
                'B2s': {'vcpu': 2, 'memory': 4, 'price_per_hour': 0.0416},
                'D2s_v3': {'vcpu': 2, 'memory': 8, 'price_per_hour': 0.096},
                'D4s_v3': {'vcpu': 4, 'memory': 16, 'price_per_hour': 0.192},
                'D8s_v3': {'vcpu': 8, 'memory': 32, 'price_per_hour': 0.384},
                'D16s_v3': {'vcpu': 16, 'memory': 64, 'price_per_hour': 0.768}
            },
            'storage': {
                'premium_ssd': {'price_per_gb_month': 0.135},
                'standard_ssd': {'price_per_gb_month': 0.075},
                'standard_hdd': {'price_per_gb_month': 0.045}
            },
            'network': {
                'data_transfer_out': 0.087,
                'data_transfer_in': 0.00
            }
        }
    
    def _get_estimated_gcp_pricing(self):
        """Estimated GCP pricing data"""
        return {
            'compute': {
                'e2-micro': {'vcpu': 2, 'memory': 1, 'price_per_hour': 0.008},
                'e2-small': {'vcpu': 2, 'memory': 2, 'price_per_hour': 0.0168},
                'e2-medium': {'vcpu': 2, 'memory': 4, 'price_per_hour': 0.0336},
                'e2-standard-2': {'vcpu': 2, 'memory': 8, 'price_per_hour': 0.067},
                'e2-standard-4': {'vcpu': 4, 'memory': 16, 'price_per_hour': 0.134},
                'e2-standard-8': {'vcpu': 8, 'memory': 32, 'price_per_hour': 0.268},
                'n2-standard-2': {'vcpu': 2, 'memory': 8, 'price_per_hour': 0.097},
                'n2-standard-4': {'vcpu': 4, 'memory': 16, 'price_per_hour': 0.194},
                'n2-standard-8': {'vcpu': 8, 'memory': 32, 'price_per_hour': 0.388}
            },
            'storage': {
                'ssd_persistent': {'price_per_gb_month': 0.17},
                'standard_persistent': {'price_per_gb_month': 0.04}
            },
            'network': {
                'data_transfer_out': 0.12,
                'data_transfer_in': 0.00
            }
        }
    
    async def generate_recommendations(self, requirements: UserRequirements) -> Dict[str, Any]:
        """Generate comprehensive cloud provider recommendations"""
        
        # Initialize pricing data if not already done
        if not self.pricing_data:
            await self.initialize_pricing_data()
        
        recommendations = {}
        
        # Analyze each provider
        for provider in ['aws', 'azure', 'gcp']:
            recommendation = await self._analyze_provider(provider, requirements)
            recommendations[provider] = recommendation
        
        # Rank recommendations
        ranked_recommendations = self._rank_recommendations(recommendations, requirements)
        
        # Generate summary
        summary = self._generate_summary(ranked_recommendations, requirements)
        
        return {
            'providers': ranked_recommendations,
            'summary': summary,
            'analysis_timestamp': datetime.now().isoformat(),
            'confidence_score': self._calculate_overall_confidence(ranked_recommendations)
        }
    
    async def _analyze_provider(self, provider: str, requirements: UserRequirements) -> ProviderRecommendation:
        """Analyze a specific provider against requirements"""
        
        # Find optimal instance configuration
        optimal_config = self._find_optimal_configuration(provider, requirements)
        
        # Calculate costs
        estimated_cost = self._calculate_total_cost(provider, optimal_config, requirements)
        
        # Performance analysis
        performance_score = self._calculate_performance_score(provider, optimal_config, requirements)
        
        # Cost efficiency
        cost_efficiency = self._calculate_cost_efficiency(provider, estimated_cost, performance_score)
        
        # Benefits analysis
        benefits = self._analyze_benefits(provider, requirements)
        
        # Warning analysis
        warnings = self._analyze_warnings(provider, requirements)
        
        # Overall suitability
        suitability_score = self._calculate_suitability_score(
            performance_score, cost_efficiency, requirements, provider
        )
        
        return ProviderRecommendation(
            provider=provider,
            rank=0,  # Will be set during ranking
            estimated_cost=estimated_cost,
            performance_score=performance_score,
            cost_efficiency=cost_efficiency,
            configuration=optimal_config,
            benefits=benefits,
            warnings=warnings,
            suitability_score=suitability_score
        )
    
    def _find_optimal_configuration(self, provider: str, requirements: UserRequirements) -> List[Dict[str, Any]]:
        """Find optimal instance configuration for requirements"""
        config = []
        
        # Compute instances
        compute_config = self._select_compute_instance(provider, requirements)
        config.extend(compute_config)
        
        # Storage configuration
        storage_config = self._select_storage_configuration(provider, requirements)
        config.extend(storage_config)
        
        # Load balancer if needed
        if requirements.traffic['daily'] > 10000:
            lb_config = self._select_load_balancer(provider, requirements)
            config.extend(lb_config)
        
        # Database if needed
        if requirements.system_specs.get('database', False):
            db_config = self._select_database_configuration(provider, requirements)
            config.extend(db_config)
        
        return config
    
    def _select_compute_instance(self, provider: str, requirements: UserRequirements) -> List[Dict[str, Any]]:
        """Select optimal compute instances"""
        cpu_needed = requirements.system_specs['cpu']
        memory_needed = requirements.system_specs['memory']
        
        provider_compute = self.pricing_data[provider]['compute']
        
        # Find instances that meet requirements
        suitable_instances = []
        for instance_type, specs in provider_compute.items():
            if specs['vcpu'] >= cpu_needed and specs['memory'] >= memory_needed:
                price_per_month = specs['price_per_hour'] * 24 * 30
                efficiency = (specs['vcpu'] + specs['memory']) / price_per_month
                suitable_instances.append({
                    'instance_type': instance_type,
                    'specs': specs,
                    'monthly_cost': price_per_month,
                    'efficiency': efficiency
                })
        
        # Sort by efficiency based on priority
        if requirements.budget['priority'] == 'cost-optimized':
            suitable_instances.sort(key=lambda x: x['monthly_cost'])
        else:
            suitable_instances.sort(key=lambda x: x['efficiency'], reverse=True)
        
        # Select best instance
        if suitable_instances:
            best_instance = suitable_instances[0]
            return [{
                'service': 'Compute Instance',
                'specs': f"{best_instance['instance_type']} - {best_instance['specs']['vcpu']} vCPU, {best_instance['specs']['memory']}GB RAM",
                'cost': round(best_instance['monthly_cost'], 2)
            }]
        
        return []
    
    def _select_storage_configuration(self, provider: str, requirements: UserRequirements) -> List[Dict[str, Any]]:
        """Select optimal storage configuration"""
        storage_needed = requirements.system_specs['storage']
        storage_type = requirements.system_specs.get('storageType', 'ssd')
        
        provider_storage = self.pricing_data[provider]['storage']
        
        # Map storage types
        storage_mapping = {
            'aws': {'hdd': 'gp2', 'ssd': 'gp3', 'nvme': 'io2'},
            'azure': {'hdd': 'standard_hdd', 'ssd': 'standard_ssd', 'nvme': 'premium_ssd'},
            'gcp': {'hdd': 'standard_persistent', 'ssd': 'ssd_persistent', 'nvme': 'ssd_persistent'}
        }
        
        selected_storage = storage_mapping[provider].get(storage_type, list(provider_storage.keys())[0])
        monthly_cost = provider_storage[selected_storage]['price_per_gb_month'] * storage_needed
        
        return [{
            'service': 'Storage',
            'specs': f"{storage_needed}GB {storage_type.upper()}",
            'cost': round(monthly_cost, 2)
        }]
    
    def _select_load_balancer(self, provider: str, requirements: UserRequirements) -> List[Dict[str, Any]]:
        """Select load balancer configuration"""
        # Estimated load balancer costs
        lb_costs = {
            'aws': 22.5,  # Application Load Balancer
            'azure': 18.0,  # Azure Load Balancer
            'gcp': 18.0   # Google Cloud Load Balancer
        }
        
        return [{
            'service': 'Load Balancer',
            'specs': 'Application Load Balancer with SSL termination',
            'cost': lb_costs.get(provider, 20.0)
        }]
    
    def _select_database_configuration(self, provider: str, requirements: UserRequirements) -> List[Dict[str, Any]]:
        """Select database configuration if needed"""
        # Basic managed database pricing estimates
        db_costs = {
            'aws': 25.0,  # RDS db.t3.micro
            'azure': 30.0,  # Azure SQL Database Basic
            'gcp': 35.0   # Cloud SQL db-f1-micro
        }
        
        return [{
            'service': 'Managed Database',
            'specs': 'Managed database service with automated backups',
            'cost': db_costs.get(provider, 30.0)
        }]
    
    def _calculate_total_cost(self, provider: str, config: List[Dict[str, Any]], requirements: UserRequirements) -> float:
        """Calculate total monthly cost"""
        total_cost = sum(item['cost'] for item in config)
        
        # Add data transfer costs
        monthly_requests = requirements.traffic['daily'] * 30
        data_transfer_gb = monthly_requests * 0.01  # Estimate 10KB per request
        
        network_pricing = self.pricing_data[provider]['network']
        data_transfer_cost = data_transfer_gb * network_pricing['data_transfer_out']
        
        return round(total_cost + data_transfer_cost, 2)
    
    def _calculate_performance_score(self, provider: str, config: List[Dict[str, Any]], requirements: UserRequirements) -> float:
        """Calculate performance score based on configuration"""
        base_score = 80.0
        
        # Provider-specific performance adjustments
        provider_performance = {
            'aws': {'latency': 95, 'availability': 99.99, 'global_reach': 95},
            'azure': {'latency': 90, 'availability': 99.95, 'global_reach': 90},
            'gcp': {'latency': 92, 'availability': 99.95, 'global_reach': 85}
        }
        
        provider_metrics = provider_performance.get(provider, {'latency': 85, 'availability': 99.9, 'global_reach': 80})
        
        # Adjust based on requirements
        if requirements.budget['priority'] == 'performance':
            performance_score = min(100, base_score + 10)
        elif requirements.budget['priority'] == 'reliability':
            performance_score = provider_metrics['availability']
        else:
            performance_score = (provider_metrics['latency'] + provider_metrics['availability'] + provider_metrics['global_reach']) / 3
        
        return round(performance_score, 1)
    
    def _calculate_cost_efficiency(self, provider: str, cost: float, performance: float) -> float:
        """Calculate cost efficiency score"""
        # Higher performance per dollar = higher efficiency
        efficiency = (performance / cost) * 10
        return min(100, round(efficiency, 1))
    
    def _analyze_benefits(self, provider: str, requirements: UserRequirements) -> List[str]:
        """Analyze benefits of each provider"""
        benefits = {
            'aws': [
                'Largest cloud provider with extensive services',
                'Excellent documentation and community support',
                'Advanced security and compliance features',
                'Mature ecosystem with many third-party integrations'
            ],
            'azure': [
                'Excellent integration with Microsoft products',
                'Strong enterprise features and support',
                'Competitive pricing for Windows workloads',
                'Good hybrid cloud capabilities'
            ],
            'gcp': [
                'Leading in machine learning and AI services',
                'Competitive pricing with sustained use discounts',
                'Excellent network performance',
                'Strong container and Kubernetes support'
            ]
        }
        
        provider_benefits = benefits.get(provider, [])
        
        # Add requirement-specific benefits
        if requirements.budget['priority'] == 'cost-optimized' and provider == 'gcp':
            provider_benefits.append('Best sustained use discounts')
        
        if requirements.system_specs.get('ai_workloads') and provider == 'gcp':
            provider_benefits.append('Superior AI/ML capabilities')
        
        return provider_benefits[:4]  # Limit to top 4 benefits
    
    def _analyze_warnings(self, provider: str, requirements: UserRequirements) -> List[str]:
        """Analyze potential warnings for each provider"""
        warnings = []
        
        # Compliance warnings
        compliance_reqs = requirements.compliance.get('requirements', [])
        for req in compliance_reqs:
            if req not in self.compliance_mapping.get(req, []):
                warnings.append(f'Limited {req} compliance support')
        
        # Budget warnings
        if requirements.budget['monthly'] < 500 and provider == 'aws':
            warnings.append('AWS pricing can be complex for small budgets')
        
        # Regional warnings
        regions = requirements.traffic.get('regions', [])
        if 'ap-' in str(regions) and provider == 'azure':
            warnings.append('Limited presence in some Asia-Pacific regions')
        
        return warnings
    
    def _calculate_suitability_score(self, performance: float, cost_efficiency: float, requirements: UserRequirements, provider: str) -> float:
        """Calculate overall suitability score"""
        weights = {
            'cost-optimized': {'performance': 0.3, 'cost': 0.7},
            'performance': {'performance': 0.8, 'cost': 0.2},
            'balanced': {'performance': 0.5, 'cost': 0.5},
            'reliability': {'performance': 0.6, 'cost': 0.4}
        }
        
        priority = requirements.budget.get('priority', 'balanced')
        weight = weights.get(priority, weights['balanced'])
        
        suitability = (performance * weight['performance']) + (cost_efficiency * weight['cost'])
        
        return round(suitability, 1)
    
    def _rank_recommendations(self, recommendations: Dict[str, ProviderRecommendation], requirements: UserRequirements) -> Dict[str, Any]:
        """Rank recommendations by suitability score"""
        # Sort by suitability score
        sorted_providers = sorted(
            recommendations.items(),
            key=lambda x: x[1].suitability_score,
            reverse=True
        )
        
        # Assign ranks and convert to dict format
        ranked = {}
        for rank, (provider, recommendation) in enumerate(sorted_providers, 1):
            recommendation.rank = rank
            ranked[provider] = {
                'rank': rank,
                'estimatedCost': recommendation.estimated_cost,
                'performanceScore': recommendation.performance_score,
                'costEfficiency': recommendation.cost_efficiency,
                'configuration': recommendation.configuration,
                'benefits': recommendation.benefits,
                'warnings': recommendation.warnings,
                'suitabilityScore': recommendation.suitability_score
            }
        
        return ranked
    
    def _generate_summary(self, recommendations: Dict[str, Any], requirements: UserRequirements) -> str:
        """Generate analysis summary"""
        best_provider = min(recommendations.items(), key=lambda x: x[1]['rank'])[0]
        best_cost = recommendations[best_provider]['estimatedCost']
        
        summary = f"Based on your requirements for {requirements.traffic['daily']:,} daily requests "
        summary += f"with a ${requirements.budget['monthly']:,} budget, "
        summary += f"{best_provider.upper()} is the recommended provider at ${best_cost}/month. "
        
        if requirements.budget['priority'] == 'cost-optimized':
            summary += "This recommendation prioritizes cost optimization while meeting performance requirements."
        elif requirements.budget['priority'] == 'performance':
            summary += "This recommendation prioritizes maximum performance and reliability."
        else:
            summary += "This recommendation provides the best balance of cost and performance."
        
        return summary
    
    def _calculate_overall_confidence(self, recommendations: Dict[str, Any]) -> float:
        """Calculate overall confidence in recommendations"""
        scores = [rec['suitabilityScore'] for rec in recommendations.values()]
        avg_score = sum(scores) / len(scores)
        score_variance = np.var(scores)
        
        # Higher confidence when there's a clear winner
        confidence = min(100, avg_score * (1 + (score_variance / 100)))
        return round(confidence, 1)