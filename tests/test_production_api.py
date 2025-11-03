"""
FISO Production API Tests
Comprehensive test suite for all API endpoints and functionality
"""

import pytest
import asyncio
import json
from fastapi.testclient import TestClient
from datetime import datetime, timedelta
import sys
import os

# Add parent directory to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from production_api_server import app
from database.models import create_tables, init_sample_data

# Test client
client = TestClient(app)

class TestOperationsEndpoints:
    """Test operations intelligence endpoints"""
    
    def setup_method(self):
        """Setup for each test"""
        self.sample_requirements = {
            "expectedTraffic": {
                "daily": 10000,
                "peak": 50000,
                "regions": ["us-east-1"],
                "growth": 20
            },
            "budget": {
                "monthly": 1000,
                "priority": "cost-optimized",
                "currency": "USD"
            },
            "systemSpecs": {
                "cpu": 4,
                "memory": 16,
                "storage": 100,
                "storageType": "ssd",
                "bandwidth": 1000
            },
            "notifications": {
                "budgetAlerts": True,
                "performanceAlerts": True,
                "securityAlerts": True,
                "emailFrequency": "daily",
                "thresholds": {
                    "cost": 80,
                    "performance": 95,
                    "uptime": 99.9
                }
            },
            "compliance": {
                "requirements": ["SOC 2"],
                "dataResidency": "us",
                "encryption": True,
                "backup": "daily"
            }
        }
    
    def test_operations_recommendations_success(self):
        """Test successful operations recommendations"""
        response = client.post("/api/operations/recommend", json=self.sample_requirements)
        
        assert response.status_code == 200
        data = response.json()
        
        # Check response structure
        assert "providers" in data
        assert "summary" in data
        assert "analysis_timestamp" in data
        assert "confidence_score" in data
        
        # Check providers
        providers = data["providers"]
        assert "aws" in providers
        assert "azure" in providers
        assert "gcp" in providers
        
        # Check provider data structure
        for provider_name, provider_data in providers.items():
            assert "rank" in provider_data
            assert "estimatedCost" in provider_data
            assert "performanceScore" in provider_data
            assert "costEfficiency" in provider_data
            assert "configuration" in provider_data
            assert "benefits" in provider_data
            assert "suitabilityScore" in provider_data
            
            # Validate data types
            assert isinstance(provider_data["rank"], int)
            assert isinstance(provider_data["estimatedCost"], (int, float))
            assert isinstance(provider_data["performanceScore"], (int, float))
            assert isinstance(provider_data["configuration"], list)
            assert isinstance(provider_data["benefits"], list)
    
    def test_operations_recommendations_validation(self):
        """Test input validation for operations recommendations"""
        # Test missing required fields
        invalid_requirements = {
            "budget": {
                "monthly": 1000
            }
        }
        
        response = client.post("/api/operations/recommend", json=invalid_requirements)
        assert response.status_code == 422  # Validation error
    
    def test_operations_recommendations_different_priorities(self):
        """Test recommendations with different priorities"""
        priorities = ["cost-optimized", "performance", "balanced", "reliability"]
        
        for priority in priorities:
            requirements = self.sample_requirements.copy()
            requirements["budget"]["priority"] = priority
            
            response = client.post("/api/operations/recommend", json=requirements)
            assert response.status_code == 200
            
            data = response.json()
            assert "providers" in data
            
            # Cost-optimized should generally favor lower costs
            if priority == "cost-optimized":
                costs = [provider["estimatedCost"] for provider in data["providers"].values()]
                # Should have reasonable cost range
                assert min(costs) < max(costs)
    
    def test_operations_recommendations_different_budgets(self):
        """Test recommendations with different budget ranges"""
        budgets = [500, 1000, 2000, 5000]
        
        for budget in budgets:
            requirements = self.sample_requirements.copy()
            requirements["budget"]["monthly"] = budget
            
            response = client.post("/api/operations/recommend", json=requirements)
            assert response.status_code == 200
            
            data = response.json()
            providers = data["providers"]
            
            # Estimated costs should be related to budget
            for provider_data in providers.values():
                estimated_cost = provider_data["estimatedCost"]
                # Cost should not exceed budget by more than 20%
                assert estimated_cost <= budget * 1.2

class TestHealthAndStatus:
    """Test health check and status endpoints"""
    
    def test_health_check(self):
        """Test health check endpoint"""
        response = client.get("/health")
        
        assert response.status_code == 200
        data = response.json()
        
        assert "status" in data
        assert data["status"] == "healthy"
        assert "timestamp" in data

class TestCostEndpoints:
    """Test cost analysis endpoints"""
    
    def test_cost_summary(self):
        """Test cost summary endpoint"""
        response = client.get("/cost/summary")
        
        assert response.status_code == 200
        data = response.json()
        
        # Check basic structure
        assert "total_cost" in data
        assert "providers" in data
        assert "recommendations" in data
    
    def test_cost_predictions(self):
        """Test cost predictions endpoint"""
        response = client.get("/cost/predictions")
        
        assert response.status_code == 200
        data = response.json()
        
        assert "predictions" in data
        assert isinstance(data["predictions"], list)

class TestPerformanceAndMonitoring:
    """Test performance monitoring endpoints"""
    
    def test_performance_metrics(self):
        """Test performance metrics endpoint"""
        response = client.get("/performance/metrics")
        
        assert response.status_code == 200
        data = response.json()
        
        assert "metrics" in data
        assert isinstance(data["metrics"], dict)

class TestIntegrationScenarios:
    """Test complete integration scenarios"""
    
    def test_complete_user_journey(self):
        """Test complete user journey from requirements to recommendations"""
        # Step 1: Get initial cost summary
        response = client.get("/cost/summary")
        assert response.status_code == 200
        
        # Step 2: Submit operations requirements
        requirements = {
            "expectedTraffic": {
                "daily": 25000,
                "peak": 100000,
                "regions": ["us-east-1", "eu-west-1"],
                "growth": 50
            },
            "budget": {
                "monthly": 2500,
                "priority": "balanced",
                "currency": "USD"
            },
            "systemSpecs": {
                "cpu": 8,
                "memory": 32,
                "storage": 500,
                "storageType": "ssd",
                "bandwidth": 2000
            },
            "notifications": {
                "budgetAlerts": True,
                "performanceAlerts": True,
                "securityAlerts": True,
                "emailFrequency": "daily",
                "thresholds": {
                    "cost": 85,
                    "performance": 90,
                    "uptime": 99.95
                }
            },
            "compliance": {
                "requirements": ["SOC 2", "ISO 27001"],
                "dataResidency": "us",
                "encryption": True,
                "backup": "daily"
            }
        }
        
        response = client.post("/api/operations/recommend", json=requirements)
        assert response.status_code == 200
        
        recommendations = response.json()
        
        # Step 3: Validate recommendations make sense
        assert "providers" in recommendations
        providers = recommendations["providers"]
        
        # Should have all three providers
        assert len(providers) == 3
        
        # Ranks should be 1, 2, 3
        ranks = sorted([provider["rank"] for provider in providers.values()])
        assert ranks == [1, 2, 3]
        
        # All costs should be reasonable for the budget
        for provider_data in providers.values():
            cost = provider_data["estimatedCost"]
            assert cost > 0
            assert cost <= requirements["budget"]["monthly"] * 1.3  # Allow 30% overage
        
        # Step 4: Check performance metrics
        response = client.get("/performance/metrics")
        assert response.status_code == 200

class TestErrorHandling:
    """Test error handling and edge cases"""
    
    def test_malformed_json(self):
        """Test handling of malformed JSON"""
        response = client.post(
            "/api/operations/recommend",
            data="invalid json",
            headers={"Content-Type": "application/json"}
        )
        assert response.status_code == 422
    
    def test_extreme_values(self):
        """Test handling of extreme values"""
        extreme_requirements = {
            "expectedTraffic": {
                "daily": 999999999,  # Extremely high traffic
                "peak": 999999999,
                "regions": ["us-east-1"],
                "growth": 1000  # 1000% growth
            },
            "budget": {
                "monthly": 1,  # Extremely low budget
                "priority": "cost-optimized",
                "currency": "USD"
            },
            "systemSpecs": {
                "cpu": 1000,  # Extremely high CPU
                "memory": 1000,
                "storage": 999999,
                "storageType": "ssd",
                "bandwidth": 999999
            },
            "notifications": {
                "budgetAlerts": True,
                "performanceAlerts": True,
                "securityAlerts": True,
                "emailFrequency": "daily",
                "thresholds": {
                    "cost": 80,
                    "performance": 95,
                    "uptime": 99.9
                }
            }
        }
        
        response = client.post("/api/operations/recommend", json=extreme_requirements)
        # Should handle gracefully, either with recommendations or proper error
        assert response.status_code in [200, 400, 422]

# Performance benchmarks
class TestPerformanceBenchmarks:
    """Test API performance benchmarks"""
    
    def test_operations_recommendation_performance(self):
        """Test that operations recommendations complete within acceptable time"""
        import time
        
        requirements = {
            "expectedTraffic": {"daily": 10000, "peak": 50000, "regions": ["us-east-1"], "growth": 20},
            "budget": {"monthly": 1000, "priority": "balanced", "currency": "USD"},
            "systemSpecs": {"cpu": 4, "memory": 16, "storage": 100, "storageType": "ssd", "bandwidth": 1000},
            "notifications": {"budgetAlerts": True, "performanceAlerts": True, "securityAlerts": True, "emailFrequency": "daily", "thresholds": {"cost": 80, "performance": 95, "uptime": 99.9}}
        }
        
        start_time = time.time()
        response = client.post("/api/operations/recommend", json=requirements)
        end_time = time.time()
        
        assert response.status_code == 200
        
        # Should complete within 5 seconds
        response_time = end_time - start_time
        assert response_time < 5.0, f"Response took {response_time} seconds, should be under 5 seconds"

# Run tests
if __name__ == "__main__":
    # Setup database for testing
    create_tables()
    init_sample_data()
    
    # Run tests
    pytest.main([__file__, "-v", "--tb=short"])