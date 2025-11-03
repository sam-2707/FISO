"""
FISO Database Configuration and Models
Production-ready database setup with SQLAlchemy
"""

from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, JSON, Boolean, Text, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

# Database URL from environment
DATABASE_URL = os.getenv('DATABASE_URL', 'sqlite:///fiso_production.db')

# Create engine
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=300,
    echo=os.getenv('ENVIRONMENT') != 'production'
)

# Session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base model
Base = declarative_base()

class User(Base):
    """User model for authentication and personalization"""
    __tablename__ = "users"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=True)
    company = Column(String(255), nullable=True)
    is_active = Column(Boolean, default=True)
    is_premium = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    operations_requests = relationship("OperationsRequest", back_populates="user")
    cost_analyses = relationship("CostAnalysis", back_populates="user")

class CloudProvider(Base):
    """Cloud provider information and capabilities"""
    __tablename__ = "cloud_providers"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False)  # aws, azure, gcp
    display_name = Column(String(100), nullable=False)
    is_active = Column(Boolean, default=True)
    api_endpoint = Column(String(500), nullable=True)
    pricing_last_updated = Column(DateTime, nullable=True)
    
    # Capabilities
    regions = Column(JSON, nullable=True)
    services = Column(JSON, nullable=True)
    compliance_certifications = Column(JSON, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class InstanceType(Base):
    """Cloud instance types and specifications"""
    __tablename__ = "instance_types"
    
    id = Column(Integer, primary_key=True, index=True)
    provider_id = Column(Integer, ForeignKey("cloud_providers.id"), nullable=False)
    instance_name = Column(String(100), nullable=False)  # t3.micro, Standard_B1s, etc.
    
    # Specifications
    vcpu = Column(Integer, nullable=False)
    memory_gb = Column(Float, nullable=False)
    storage_gb = Column(Integer, nullable=True)
    network_performance = Column(String(50), nullable=True)
    
    # Pricing
    price_per_hour = Column(Float, nullable=False)
    price_per_month = Column(Float, nullable=False)
    currency = Column(String(3), default='USD')
    region = Column(String(50), nullable=False)
    
    # Metadata
    category = Column(String(50), nullable=True)  # general, compute-optimized, memory-optimized
    is_active = Column(Boolean, default=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    provider = relationship("CloudProvider")

class OperationsRequest(Base):
    """User operations requirements and requests"""
    __tablename__ = "operations_requests"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    
    # Request data
    requirements = Column(JSON, nullable=False)
    recommendations = Column(JSON, nullable=True)
    
    # Metadata
    request_ip = Column(String(45), nullable=True)
    user_agent = Column(Text, nullable=True)
    session_id = Column(String(255), nullable=True)
    
    # Status
    status = Column(String(50), default='pending')  # pending, completed, failed
    processing_time_ms = Column(Integer, nullable=True)
    confidence_score = Column(Float, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="operations_requests")

class CostAnalysis(Base):
    """Historical cost analysis and predictions"""
    __tablename__ = "cost_analyses"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    
    # Analysis data
    provider = Column(String(50), nullable=False)
    service_type = Column(String(100), nullable=False)
    
    # Cost data
    actual_cost = Column(Float, nullable=True)
    predicted_cost = Column(Float, nullable=False)
    savings_potential = Column(Float, nullable=True)
    
    # Time period
    analysis_date = Column(DateTime, nullable=False)
    prediction_period_days = Column(Integer, default=30)
    
    # Metadata
    confidence_score = Column(Float, nullable=True)
    analysis_version = Column(String(50), nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="cost_analyses")

class PerformanceMetric(Base):
    """System performance metrics and monitoring"""
    __tablename__ = "performance_metrics"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Metric identification
    provider = Column(String(50), nullable=False)
    service = Column(String(100), nullable=False)
    region = Column(String(50), nullable=False)
    instance_type = Column(String(100), nullable=True)
    
    # Performance data
    metric_name = Column(String(100), nullable=False)  # latency, throughput, uptime
    metric_value = Column(Float, nullable=False)
    metric_unit = Column(String(20), nullable=False)  # ms, requests/sec, %
    
    # Context
    measurement_timestamp = Column(DateTime, nullable=False)
    source = Column(String(100), nullable=True)  # api, monitoring, user_report
    
    created_at = Column(DateTime, default=datetime.utcnow)

class NotificationSetting(Base):
    """User notification preferences"""
    __tablename__ = "notification_settings"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    
    # Notification types
    budget_alerts = Column(Boolean, default=True)
    performance_alerts = Column(Boolean, default=True)
    security_alerts = Column(Boolean, default=True)
    
    # Thresholds
    budget_threshold_percent = Column(Float, default=80.0)
    performance_threshold_percent = Column(Float, default=95.0)
    uptime_threshold_percent = Column(Float, default=99.9)
    
    # Delivery preferences
    email_frequency = Column(String(20), default='daily')  # immediate, daily, weekly
    webhook_url = Column(String(500), nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class ApiUsage(Base):
    """API usage tracking and rate limiting"""
    __tablename__ = "api_usage"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    
    # Request details
    endpoint = Column(String(255), nullable=False)
    method = Column(String(10), nullable=False)
    status_code = Column(Integer, nullable=False)
    
    # Performance
    response_time_ms = Column(Integer, nullable=True)
    request_size_bytes = Column(Integer, nullable=True)
    response_size_bytes = Column(Integer, nullable=True)
    
    # Context
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(Text, nullable=True)
    
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

# Database utility functions
def get_db():
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_tables():
    """Create all tables"""
    Base.metadata.create_all(bind=engine)

def init_sample_data():
    """Initialize sample data for development"""
    db = SessionLocal()
    
    try:
        # Add cloud providers
        providers = [
            CloudProvider(
                name='aws',
                display_name='Amazon Web Services',
                regions=['us-east-1', 'us-west-2', 'eu-west-1'],
                services=['EC2', 'RDS', 'S3', 'Lambda'],
                compliance_certifications=['SOC 2', 'ISO 27001', 'PCI DSS', 'HIPAA']
            ),
            CloudProvider(
                name='azure',
                display_name='Microsoft Azure',
                regions=['eastus', 'westus2', 'westeurope'],
                services=['Virtual Machines', 'SQL Database', 'Storage', 'Functions'],
                compliance_certifications=['SOC 2', 'ISO 27001', 'PCI DSS', 'HIPAA']
            ),
            CloudProvider(
                name='gcp',
                display_name='Google Cloud Platform',
                regions=['us-central1', 'us-west1', 'europe-west1'],
                services=['Compute Engine', 'Cloud SQL', 'Cloud Storage', 'Cloud Functions'],
                compliance_certifications=['SOC 2', 'ISO 27001', 'PCI DSS']
            )
        ]
        
        for provider in providers:
            existing = db.query(CloudProvider).filter(CloudProvider.name == provider.name).first()
            if not existing:
                db.add(provider)
        
        db.commit()
        
    except Exception as e:
        print(f"Error initializing sample data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("Creating database tables...")
    create_tables()
    print("Initializing sample data...")
    init_sample_data()
    print("Database setup complete!")