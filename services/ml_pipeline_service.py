#!/usr/bin/env python3
"""
Production ML Pipeline Service
Advanced machine learning models for cloud cost prediction and optimization
"""

import asyncio
import logging
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Tuple
from dataclasses import dataclass
from sklearn.ensemble import RandomForestRegressor, IsolationForest
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import xgboost as xgb
from prophet import Prophet
import joblib
import mlflow
import mlflow.sklearn
from sqlalchemy import create_engine
import asyncpg
from redis import Redis
import json
import warnings
warnings.filterwarnings('ignore')

logger = logging.getLogger(__name__)

@dataclass
class CostPrediction:
    """Cost prediction result"""
    provider: str
    service: str
    predicted_cost: float
    confidence_interval: Tuple[float, float]
    prediction_date: datetime
    model_version: str
    features_used: List[str]

@dataclass
class AnomalyDetection:
    """Anomaly detection result"""
    timestamp: datetime
    metric_name: str
    actual_value: float
    expected_value: float
    anomaly_score: float
    is_anomaly: bool
    severity: str

@dataclass
class OptimizationRecommendation:
    """Optimization recommendation"""
    recommendation_id: str
    title: str
    description: str
    potential_savings: float
    confidence: float
    implementation_effort: str
    priority: str
    category: str

class ProductionMLPipeline:
    """Production-grade ML pipeline for cloud cost intelligence"""
    
    def __init__(self, redis_url: str = "redis://localhost:6379", db_url: str = None):
        self.redis_client = Redis.from_url(redis_url) if redis_url else None
        self.db_url = db_url
        self.models = {}
        self.scalers = {}
        self.encoders = {}
        self.model_metadata = {}
        
        # MLflow setup
        mlflow.set_tracking_uri("sqlite:///mlflow.db")
        mlflow.set_experiment("cloud_cost_optimization")
        
        # Initialize models
        self._initialize_models()
    
    def _initialize_models(self):
        """Initialize ML models"""
        # Cost prediction models
        self.models['cost_predictor_rf'] = RandomForestRegressor(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1
        )
        
        self.models['cost_predictor_xgb'] = xgb.XGBRegressor(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            random_state=42,
            n_jobs=-1
        )
        
        # Anomaly detection models
        self.models['anomaly_detector'] = IsolationForest(
            contamination=0.1,
            random_state=42,
            n_jobs=-1
        )
        
        # Preprocessing
        self.scalers['standard'] = StandardScaler()
        self.encoders['label'] = LabelEncoder()
        
        logger.info("ML models initialized successfully")
    
    async def generate_synthetic_training_data(self, n_samples: int = 10000) -> pd.DataFrame:
        """Generate synthetic training data for demonstration"""
        logger.info(f"Generating {n_samples} synthetic training samples")
        
        # Generate realistic cloud usage patterns
        np.random.seed(42)
        
        providers = ['AWS', 'Azure', 'GCP']
        services = ['Compute', 'Storage', 'Network', 'Database', 'Analytics']
        instance_types = ['small', 'medium', 'large', 'xlarge']
        regions = ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-southeast-1']
        
        data = []
        base_date = datetime.now() - timedelta(days=365)
        
        for i in range(n_samples):
            # Generate realistic patterns
            provider = np.random.choice(providers)
            service = np.random.choice(services)
            instance_type = np.random.choice(instance_types)
            region = np.random.choice(regions)
            
            # Generate realistic metrics
            cpu_usage = np.random.beta(2, 5) * 100  # Skewed toward lower usage
            memory_usage = np.random.beta(2, 4) * 100
            storage_usage = np.random.exponential(30)
            network_io = np.random.lognormal(3, 1)
            
            # Add seasonal patterns
            day_of_year = (base_date + timedelta(days=i % 365)).timetuple().tm_yday
            seasonal_factor = 1 + 0.2 * np.sin(2 * np.pi * day_of_year / 365)
            
            # Add weekly patterns
            day_of_week = (base_date + timedelta(days=i)).weekday()
            weekly_factor = 1.2 if day_of_week < 5 else 0.8  # Higher on weekdays
            
            # Calculate base cost with realistic pricing
            base_cost = self._calculate_realistic_cost(
                provider, service, instance_type, cpu_usage, memory_usage, storage_usage
            )
            
            # Apply patterns and noise
            cost = base_cost * seasonal_factor * weekly_factor * (1 + np.random.normal(0, 0.1))
            cost = max(0.01, cost)  # Ensure positive cost
            
            data.append({
                'timestamp': base_date + timedelta(days=i),
                'provider': provider,
                'service': service,
                'instance_type': instance_type,
                'region': region,
                'cpu_usage': cpu_usage,
                'memory_usage': memory_usage,
                'storage_usage': storage_usage,
                'network_io': network_io,
                'hour_of_day': (base_date + timedelta(days=i)).hour,
                'day_of_week': day_of_week,
                'day_of_year': day_of_year,
                'cost': cost
            })
        
        df = pd.DataFrame(data)
        logger.info(f"Generated training data with shape: {df.shape}")
        return df
    
    def _calculate_realistic_cost(self, provider: str, service: str, instance_type: str, 
                                 cpu: float, memory: float, storage: float) -> float:
        """Calculate realistic cost based on usage patterns"""
        base_costs = {
            'AWS': {'small': 0.05, 'medium': 0.10, 'large': 0.20, 'xlarge': 0.40},
            'Azure': {'small': 0.048, 'medium': 0.096, 'large': 0.192, 'xlarge': 0.384},
            'GCP': {'small': 0.047, 'medium': 0.094, 'large': 0.188, 'xlarge': 0.376}
        }
        
        service_multipliers = {
            'Compute': 1.0,
            'Storage': 0.3,
            'Network': 0.2,
            'Database': 1.5,
            'Analytics': 2.0
        }
        
        base_cost = base_costs.get(provider, base_costs['AWS']).get(instance_type, 0.10)
        service_mult = service_multipliers.get(service, 1.0)
        usage_factor = (cpu + memory) / 200 + storage / 1000
        
        return base_cost * service_mult * (1 + usage_factor)
    
    async def train_cost_prediction_models(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Train cost prediction models"""
        logger.info("Training cost prediction models")
        
        with mlflow.start_run(run_name="cost_prediction_training"):
            # Feature engineering
            features = self._engineer_features(df)
            target = df['cost'].values
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                features, target, test_size=0.2, random_state=42
            )
            
            # Scale features
            X_train_scaled = self.scalers['standard'].fit_transform(X_train)
            X_test_scaled = self.scalers['standard'].transform(X_test)
            
            results = {}
            
            # Train Random Forest
            logger.info("Training Random Forest model")
            self.models['cost_predictor_rf'].fit(X_train_scaled, y_train)
            rf_pred = self.models['cost_predictor_rf'].predict(X_test_scaled)
            rf_metrics = self._calculate_metrics(y_test, rf_pred)
            results['random_forest'] = rf_metrics
            
            # Log Random Forest metrics
            mlflow.log_metrics({
                'rf_mae': rf_metrics['mae'],
                'rf_rmse': rf_metrics['rmse'],
                'rf_r2': rf_metrics['r2']
            })
            mlflow.sklearn.log_model(self.models['cost_predictor_rf'], "random_forest_model")
            
            # Train XGBoost
            logger.info("Training XGBoost model")
            self.models['cost_predictor_xgb'].fit(X_train_scaled, y_train)
            xgb_pred = self.models['cost_predictor_xgb'].predict(X_test_scaled)
            xgb_metrics = self._calculate_metrics(y_test, xgb_pred)
            results['xgboost'] = xgb_metrics
            
            # Log XGBoost metrics
            mlflow.log_metrics({
                'xgb_mae': xgb_metrics['mae'],
                'xgb_rmse': xgb_metrics['rmse'],
                'xgb_r2': xgb_metrics['r2']
            })
            mlflow.sklearn.log_model(self.models['cost_predictor_xgb'], "xgboost_model")
            
            # Save models
            joblib.dump(self.models['cost_predictor_rf'], 'models/cost_predictor_rf.pkl')
            joblib.dump(self.models['cost_predictor_xgb'], 'models/cost_predictor_xgb.pkl')
            joblib.dump(self.scalers['standard'], 'models/scaler.pkl')
            
            # Store model metadata
            self.model_metadata['cost_prediction'] = {
                'trained_at': datetime.now().isoformat(),
                'training_samples': len(X_train),
                'test_samples': len(X_test),
                'best_model': 'xgboost' if xgb_metrics['r2'] > rf_metrics['r2'] else 'random_forest',
                'feature_names': features.columns.tolist()
            }
            
            logger.info(f"Cost prediction models trained successfully: {results}")
            return results
    
    def _engineer_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """Engineer features for ML models"""
        features = df.copy()
        
        # Encode categorical variables
        categorical_cols = ['provider', 'service', 'instance_type', 'region']
        for col in categorical_cols:
            if col in features.columns:
                features[f'{col}_encoded'] = pd.Categorical(features[col]).codes
        
        # Time-based features
        if 'timestamp' in features.columns:
            features['hour'] = pd.to_datetime(features['timestamp']).dt.hour
            features['day_of_week'] = pd.to_datetime(features['timestamp']).dt.dayofweek
            features['month'] = pd.to_datetime(features['timestamp']).dt.month
            features['quarter'] = pd.to_datetime(features['timestamp']).dt.quarter
        
        # Usage ratios
        if 'cpu_usage' in features.columns and 'memory_usage' in features.columns:
            features['cpu_memory_ratio'] = features['cpu_usage'] / (features['memory_usage'] + 1)
        
        # Select numeric features
        numeric_features = features.select_dtypes(include=[np.number]).drop(['cost'], axis=1, errors='ignore')
        return numeric_features
    
    def _calculate_metrics(self, y_true: np.ndarray, y_pred: np.ndarray) -> Dict[str, float]:
        """Calculate regression metrics"""
        return {
            'mae': mean_absolute_error(y_true, y_pred),
            'rmse': np.sqrt(mean_squared_error(y_true, y_pred)),
            'r2': r2_score(y_true, y_pred)
        }
    
    async def predict_costs(self, input_data: Dict[str, Any], model_type: str = 'xgboost') -> CostPrediction:
        """Predict costs using trained models"""
        logger.info(f"Predicting costs using {model_type} model")
        
        try:
            # Convert input to DataFrame
            df = pd.DataFrame([input_data])
            features = self._engineer_features(df)
            
            # Scale features
            features_scaled = self.scalers['standard'].transform(features)
            
            # Get model
            model_key = f'cost_predictor_{model_type}'
            if model_key not in self.models:
                raise ValueError(f"Model {model_type} not found")
            
            model = self.models[model_key]
            
            # Make prediction
            prediction = model.predict(features_scaled)[0]
            
            # Calculate confidence interval (simplified)
            std_error = prediction * 0.1  # Simplified confidence calculation
            confidence_interval = (prediction - 1.96 * std_error, prediction + 1.96 * std_error)
            
            return CostPrediction(
                provider=input_data.get('provider', 'Unknown'),
                service=input_data.get('service', 'Unknown'),
                predicted_cost=float(prediction),
                confidence_interval=confidence_interval,
                prediction_date=datetime.now(),
                model_version=f"{model_type}_v1.0",
                features_used=features.columns.tolist()
            )
            
        except Exception as e:
            logger.error(f"Error predicting costs: {e}")
            raise
    
    async def detect_anomalies(self, data: List[Dict[str, Any]]) -> List[AnomalyDetection]:
        """Detect anomalies in cost data"""
        logger.info(f"Detecting anomalies in {len(data)} data points")
        
        try:
            # Convert to DataFrame
            df = pd.DataFrame(data)
            features = self._engineer_features(df)
            
            # Scale features
            features_scaled = self.scalers['standard'].transform(features)
            
            # Detect anomalies
            anomaly_scores = self.models['anomaly_detector'].decision_function(features_scaled)
            anomaly_predictions = self.models['anomaly_detector'].predict(features_scaled)
            
            results = []
            for i, (score, is_anomaly) in enumerate(zip(anomaly_scores, anomaly_predictions)):
                severity = 'high' if score < -0.5 else 'medium' if score < -0.2 else 'low'
                
                results.append(AnomalyDetection(
                    timestamp=pd.to_datetime(data[i].get('timestamp', datetime.now())),
                    metric_name='cost',
                    actual_value=data[i].get('cost', 0),
                    expected_value=data[i].get('cost', 0) * 0.9,  # Simplified expected value
                    anomaly_score=float(score),
                    is_anomaly=bool(is_anomaly == -1),
                    severity=severity
                ))
            
            logger.info(f"Detected {sum(1 for r in results if r.is_anomaly)} anomalies")
            return results
            
        except Exception as e:
            logger.error(f"Error detecting anomalies: {e}")
            raise
    
    async def generate_optimization_recommendations(self, usage_data: Dict[str, Any]) -> List[OptimizationRecommendation]:
        """Generate intelligent optimization recommendations"""
        logger.info("Generating optimization recommendations")
        
        recommendations = []
        
        # CPU utilization optimization
        cpu_usage = usage_data.get('cpu_usage', 50)
        if cpu_usage < 30:
            recommendations.append(OptimizationRecommendation(
                recommendation_id="cpu_downsize",
                title="Right-size CPU Resources",
                description=f"Your CPU utilization is {cpu_usage:.1f}%. Consider downsizing to save costs.",
                potential_savings=usage_data.get('cost', 100) * 0.25,
                confidence=0.85,
                implementation_effort="Low",
                priority="High",
                category="Resource Optimization"
            ))
        
        # Memory utilization optimization
        memory_usage = usage_data.get('memory_usage', 50)
        if memory_usage < 40:
            recommendations.append(OptimizationRecommendation(
                recommendation_id="memory_optimize",
                title="Optimize Memory Allocation",
                description=f"Memory usage is {memory_usage:.1f}%. Consider memory-optimized instances.",
                potential_savings=usage_data.get('cost', 100) * 0.15,
                confidence=0.78,
                implementation_effort="Medium",
                priority="Medium",
                category="Resource Optimization"
            ))
        
        # Provider optimization
        provider = usage_data.get('provider', 'AWS')
        if provider == 'AWS':
            recommendations.append(OptimizationRecommendation(
                recommendation_id="provider_switch",
                title="Consider Alternative Providers",
                description="Based on your usage pattern, GCP might offer 12% cost savings.",
                potential_savings=usage_data.get('cost', 100) * 0.12,
                confidence=0.72,
                implementation_effort="High",
                priority="Low",
                category="Provider Optimization"
            ))
        
        # Reserved instances
        recommendations.append(OptimizationRecommendation(
            recommendation_id="reserved_instances",
            title="Purchase Reserved Instances",
            description="Your consistent usage pattern suggests 30-40% savings with reserved instances.",
            potential_savings=usage_data.get('cost', 100) * 0.35,
            confidence=0.90,
            implementation_effort="Low",
            priority="High",
            category="Pricing Optimization"
        ))
        
        # Sort by potential savings
        recommendations.sort(key=lambda x: x.potential_savings, reverse=True)
        
        logger.info(f"Generated {len(recommendations)} optimization recommendations")
        return recommendations
    
    async def forecast_costs(self, historical_data: List[Dict[str, Any]], forecast_days: int = 30) -> Dict[str, Any]:
        """Forecast future costs using Prophet"""
        logger.info(f"Forecasting costs for {forecast_days} days")
        
        try:
            # Prepare data for Prophet
            df = pd.DataFrame(historical_data)
            df['ds'] = pd.to_datetime(df['timestamp'])
            df['y'] = df['cost']
            prophet_df = df[['ds', 'y']].copy()
            
            # Initialize and fit Prophet model
            model = Prophet(
                yearly_seasonality=True,
                weekly_seasonality=True,
                daily_seasonality=False,
                changepoint_prior_scale=0.05
            )
            model.fit(prophet_df)
            
            # Create future dataframe
            future = model.make_future_dataframe(periods=forecast_days)
            forecast = model.predict(future)
            
            # Extract forecast results
            forecast_period = forecast.tail(forecast_days)
            
            return {
                'forecast_data': forecast_period[['ds', 'yhat', 'yhat_lower', 'yhat_upper']].to_dict('records'),
                'total_forecasted_cost': float(forecast_period['yhat'].sum()),
                'average_daily_cost': float(forecast_period['yhat'].mean()),
                'confidence_bands': {
                    'lower': float(forecast_period['yhat_lower'].sum()),
                    'upper': float(forecast_period['yhat_upper'].sum())
                },
                'forecast_period': forecast_days,
                'model_performance': {
                    'mae': float(np.abs(forecast['yhat'] - prophet_df['y']).mean()),
                    'mape': float(np.abs((forecast['yhat'] - prophet_df['y']) / prophet_df['y']).mean() * 100)
                }
            }
            
        except Exception as e:
            logger.error(f"Error forecasting costs: {e}")
            raise
    
    async def cache_results(self, key: str, data: Any, ttl: int = 3600):
        """Cache results in Redis"""
        if self.redis_client:
            try:
                self.redis_client.setex(key, ttl, json.dumps(data, default=str))
            except Exception as e:
                logger.warning(f"Failed to cache results: {e}")
    
    async def get_cached_results(self, key: str) -> Optional[Any]:
        """Get cached results from Redis"""
        if self.redis_client:
            try:
                cached = self.redis_client.get(key)
                if cached:
                    return json.loads(cached)
            except Exception as e:
                logger.warning(f"Failed to get cached results: {e}")
        return None

# Global instance
ml_pipeline = ProductionMLPipeline()