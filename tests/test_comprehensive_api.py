import pytest
import asyncio
import json
from datetime import datetime, timedelta
from fastapi.testclient import TestClient
from unittest.mock import Mock, patch, AsyncMock
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import redis

# Import our application
from production_api_server import app

# Test configuration
TEST_DATABASE_URL = "sqlite:///./test_fiso.db"
TEST_REDIS_URL = "redis://localhost:6379/1"

@pytest.fixture
def client():
    """Test client fixture"""
    return TestClient(app)

@pytest.fixture
def mock_db():
    """Mock database session"""
    engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    return TestingSessionLocal()

@pytest.fixture
def mock_redis():
    """Mock Redis client"""
    return Mock(spec=redis.Redis)

@pytest.fixture
def sample_user_data():
    """Sample user data for testing"""
    return {
        "email": "test@example.com",
        "password": "testpassword123",
        "first_name": "Test",
        "last_name": "User",
        "role": "cost_analyst"
    }

@pytest.fixture
def sample_login_data():
    """Sample login data"""
    return {
        "email": "test@example.com",
        "password": "testpassword123"
    }

@pytest.fixture
def auth_headers():
    """Mock authentication headers"""
    return {"Authorization": "Bearer mock_token"}

class TestHealthEndpoints:
    """Test health check endpoints"""

    def test_basic_health_check(self, client):
        """Test basic health endpoint"""
        response = client.get("/health")
        assert response.status_code == 200
        
        data = response.json()
        assert "status" in data
        assert "timestamp" in data

    def test_system_info(self, client):
        """Test system information endpoint"""
        response = client.get("/api/system/info")
        assert response.status_code == 200
        
        data = response.json()
        assert "version" in data
        assert "environment" in data

class TestRealDataIntegration:
    """Test real cloud data integration"""

    @patch('src.services.real_cloud_data_service.RealCloudDataIntegrator')
    def test_comprehensive_pricing_endpoint(self, mock_integrator, client):
        """Test comprehensive pricing data endpoint"""
        # Mock the service response
        mock_instance = Mock()
        mock_instance.get_comprehensive_pricing.return_value = {
            "timestamp": datetime.now().isoformat(),
            "data": {
                "aws": [{"service": "EC2", "price": 0.10}],
                "azure": [{"service": "VM", "price": 0.12}],
                "gcp": [{"service": "Compute", "price": 0.09}]
            }
        }
        mock_integrator.return_value = mock_instance

        response = client.get("/api/real-data/comprehensive-pricing")
        
        assert response.status_code == 200
        data = response.json()
        assert "timestamp" in data
        assert "data" in data
        assert "aws" in data["data"]
        assert "azure" in data["data"]
        assert "gcp" in data["data"]

    @patch('src.services.real_cloud_data_service.RealCloudDataIntegrator')
    def test_market_analysis_endpoint(self, mock_integrator, client):
        """Test market analysis endpoint"""
        mock_instance = Mock()
        mock_instance.generate_market_analysis.return_value = {
            "analysis": {
                "cost_comparison": {"aws": 100, "azure": 95, "gcp": 85},
                "recommendations": ["Consider GCP for compute workloads"],
                "market_trends": {"direction": "stable", "forecast": "slight_decrease"}
            }
        }
        mock_integrator.return_value = mock_instance

        request_data = {
            "timeRange": "30d",
            "provider": "all",
            "requirements": {"budget": 5000, "usage_pattern": "variable"}
        }

        response = client.post("/api/real-data/market-analysis", json=request_data)
        
        assert response.status_code == 200
        data = response.json()
        assert "analysis" in data
        assert "cost_comparison" in data["analysis"]

class TestMLPipeline:
    """Test ML pipeline endpoints"""

    @patch('src.services.ml_pipeline_service.ProductionMLPipeline')
    def test_cost_prediction(self, mock_pipeline, client):
        """Test cost prediction endpoint"""
        mock_instance = Mock()
        mock_instance.predict_costs.return_value = {
            "prediction": {
                "provider": "AWS",
                "predicted_cost": 125.50,
                "confidence_interval": [120.0, 131.0],
                "model_version": "v1.0.0"
            }
        }
        mock_pipeline.return_value = mock_instance

        request_data = {
            "provider": "AWS",
            "service": "Compute",
            "cpu_usage": 45,
            "memory_usage": 60,
            "storage_usage": 100
        }

        response = client.post("/api/ml/predict-costs", json=request_data)
        
        assert response.status_code == 200
        data = response.json()
        assert "prediction" in data
        assert data["prediction"]["provider"] == "AWS"
        assert isinstance(data["prediction"]["predicted_cost"], float)

    @patch('src.services.ml_pipeline_service.ProductionMLPipeline')
    def test_anomaly_detection(self, mock_pipeline, client):
        """Test anomaly detection endpoint"""
        mock_instance = Mock()
        mock_instance.detect_anomalies.return_value = {
            "anomalies": [
                {
                    "timestamp": datetime.now().isoformat(),
                    "metric_name": "cost",
                    "actual_value": 150.0,
                    "expected_value": 100.0,
                    "anomaly_score": 0.95,
                    "is_anomaly": True,
                    "severity": "high"
                }
            ]
        }
        mock_pipeline.return_value = mock_instance

        request_data = [
            {"timestamp": datetime.now().isoformat(), "cost": 150, "provider": "AWS"}
        ]

        response = client.post("/api/ml/detect-anomalies", json=request_data)
        
        assert response.status_code == 200
        data = response.json()
        assert "anomalies" in data
        assert len(data["anomalies"]) > 0
        assert data["anomalies"][0]["is_anomaly"] is True

    @patch('src.services.ml_pipeline_service.ProductionMLPipeline')
    def test_optimization_recommendations(self, mock_pipeline, client):
        """Test optimization recommendations endpoint"""
        mock_instance = Mock()
        mock_instance.generate_optimization_recommendations.return_value = {
            "recommendations": [
                {
                    "title": "Right-size EC2 instances",
                    "description": "Your CPU utilization is low",
                    "category": "compute",
                    "priority": "High",
                    "potential_savings": 200.50,
                    "implementation_effort": "Medium",
                    "confidence": 0.85
                }
            ]
        }
        mock_pipeline.return_value = mock_instance

        request_data = {
            "cpu_usage": 25,
            "memory_usage": 40,
            "cost": 500,
            "provider": "AWS"
        }

        response = client.post("/api/ml/optimization-recommendations", json=request_data)
        
        assert response.status_code == 200
        data = response.json()
        assert "recommendations" in data
        assert len(data["recommendations"]) > 0
        assert "potential_savings" in data["recommendations"][0]

class TestNLPChatbot:
    """Test NLP chatbot endpoints"""

    @patch('src.services.nlp_chatbot_service.AdvancedNLPChatbot')
    def test_chat_message(self, mock_chatbot, client):
        """Test chatbot message endpoint"""
        mock_instance = AsyncMock()
        mock_instance.process_message.return_value = {
            "message": "Based on your data, I recommend switching to GCP for compute workloads.",
            "intent": "cost_optimization",
            "entities": {"provider": "GCP", "service": "compute"},
            "confidence": 0.92,
            "suggestions": ["Tell me more about GCP pricing", "Show me cost comparison"],
            "data": {"estimated_savings": 15.5}
        }
        mock_chatbot.return_value = mock_instance

        request_data = {
            "message": "How can I reduce my cloud costs?",
            "user_id": "test_user_123",
            "context": {"current_provider": "AWS", "monthly_cost": 1000}
        }

        response = client.post("/api/chatbot/message", json=request_data)
        
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert "message" in data["response"]
        assert "intent" in data["response"]

    @patch('src.services.nlp_chatbot_service.AdvancedNLPChatbot')
    def test_conversation_history(self, mock_chatbot, client):
        """Test conversation history endpoint"""
        mock_instance = AsyncMock()
        mock_instance.get_conversation_history.return_value = [
            {
                "timestamp": datetime.now().isoformat(),
                "role": "user",
                "message": "How can I reduce costs?",
                "intent": "cost_optimization"
            },
            {
                "timestamp": datetime.now().isoformat(),
                "role": "assistant",
                "message": "Here are some cost optimization recommendations...",
                "confidence": 0.95
            }
        ]
        mock_chatbot.return_value = mock_instance

        response = client.get("/api/chatbot/conversation-history/test_user_123?limit=10")
        
        assert response.status_code == 200
        data = response.json()
        assert "history" in data
        assert len(data["history"]) > 0

if __name__ == "__main__":
    # Run tests with coverage
    pytest.main([
        "test_comprehensive_api.py",
        "-v",
        "--cov=production_api_server",
        "--cov=src",
        "--cov-report=html",
        "--cov-report=term-missing"
    ])