#!/usr/bin/env python3
"""
Simple test server to identify startup issues
"""

from fastapi import FastAPI
import uvicorn
from datetime import datetime

# Create a minimal FastAPI app
app = FastAPI(title="FISO Test Server", version="1.0.0")

@app.get("/")
async def root():
    return {"message": "Test server running", "timestamp": datetime.now()}

@app.get("/health")
async def health():
    return {"status": "healthy", "timestamp": datetime.now()}

# Test endpoints that frontend expects
@app.get("/metrics/system")
async def get_system_metrics():
    return {
        "cpu_usage": 45.2,
        "memory_usage": 67.8,
        "disk_usage": 32.1,
        "network_io": 125.5,
        "timestamp": datetime.now().isoformat()
    }

@app.get("/pricing/real-time")
async def get_real_time_pricing():
    return {
        "aws": {"compute": 0.0464, "storage": 0.10, "network": 0.09},
        "azure": {"compute": 0.0496, "storage": 0.0208, "network": 0.087},
        "gcp": {"compute": 0.0475, "storage": 0.020, "network": 0.12},
        "last_updated": datetime.now().isoformat()
    }

@app.get("/providers/comparison")
async def get_providers_comparison():
    return {
        "providers": [
            {"name": "AWS", "score": 85, "cost_rating": 3, "performance_rating": 5},
            {"name": "Azure", "score": 82, "cost_rating": 4, "performance_rating": 4},
            {"name": "GCP", "score": 79, "cost_rating": 5, "performance_rating": 4}
        ],
        "updated": datetime.now().isoformat()
    }

@app.get("/ai/predictions")
async def get_ai_predictions():
    return {
        "cost_forecast": [
            {"month": "Nov 2025", "aws": 450, "azure": 420, "gcp": 380},
            {"month": "Dec 2025", "aws": 460, "azure": 435, "gcp": 395},
            {"month": "Jan 2026", "aws": 475, "azure": 445, "gcp": 405}
        ],
        "recommendations": ["Consider GCP for cost savings", "AWS for high availability"],
        "confidence": 78.5,
        "generated": datetime.now().isoformat()
    }

@app.get("/ai/insights")
async def get_ai_insights():
    return {
        "insights": [
            {"type": "cost_optimization", "message": "Switch to GCP to save 15% monthly", "impact": "high"},
            {"type": "performance", "message": "Consider upgrading memory for better performance", "impact": "medium"},
            {"type": "security", "message": "Enable multi-factor authentication", "impact": "high"}
        ],
        "summary": "3 optimization opportunities identified",
        "generated": datetime.now().isoformat()
    }

if __name__ == "__main__":
    print("Starting FISO Test Server...")
    print("Server will be available at: http://localhost:8000")
    
    uvicorn.run(
        "test_server:app",
        host="0.0.0.0",
        port=8000,
        reload=False
    )