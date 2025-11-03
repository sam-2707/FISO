# FISO Enterprise Production Deployment Guide

## 🚀 Production Deployment Checklist

### Prerequisites

- Python 3.9+
- Node.js 16+
- PostgreSQL 13+
- Redis 6+
- Docker & Docker Compose (recommended)

### Environment Variables

Create `.env` file with the following variables:

```bash
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/fiso_enterprise
REDIS_URL=redis://localhost:6379/0

# Security
JWT_SECRET_KEY=your-super-secret-jwt-key-256-bits-minimum
JWT_ALGORITHM=HS256

# Cloud Provider APIs
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_DEFAULT_REGION=us-east-1

AZURE_CLIENT_ID=your-azure-client-id
AZURE_CLIENT_SECRET=your-azure-client-secret
AZURE_TENANT_ID=your-azure-tenant-id
AZURE_SUBSCRIPTION_ID=your-azure-subscription-id

GOOGLE_APPLICATION_CREDENTIALS=path/to/gcp-service-account.json
GCP_PROJECT_ID=your-gcp-project-id

# AI/ML Services
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-4
HUGGINGFACE_API_TOKEN=your-huggingface-token

# MLflow Configuration
MLFLOW_TRACKING_URI=http://localhost:5000
MLFLOW_S3_ENDPOINT_URL=http://localhost:9000  # MinIO for artifact storage

# Application Settings
LOG_LEVEL=INFO
CORS_ORIGINS=http://localhost:3000,https://your-domain.com
TRUSTED_HOSTS=localhost,your-domain.com
```

## 🏗️ Production Architecture

### System Components

1. **FastAPI Backend** - Main API server with enterprise features
2. **React Frontend** - Advanced analytics dashboard
3. **PostgreSQL** - Primary database with multi-tenant support
4. **Redis** - Session management and caching
5. **MLflow** - ML model tracking and versioning
6. **MinIO** - S3-compatible object storage for ML artifacts

### Deployment Options

#### Option 1: Docker Compose (Recommended)

```yaml
version: "3.8"

services:
  # PostgreSQL Database
  postgres:
    image: postgres:13
    environment:
      POSTGRES_DB: fiso_enterprise
      POSTGRES_USER: fiso_user
      POSTGRES_PASSWORD: secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U fiso_user"]
      interval: 30s
      timeout: 10s
      retries: 5

  # Redis Cache
  redis:
    image: redis:6-alpine
    ports:
      - "6379:6379"
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data

  # MinIO Object Storage
  minio:
    image: minio/minio
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin123
    command: server /data --console-address ":9001"
    volumes:
      - minio_data:/data
    ports:
      - "9000:9000"
      - "9001:9001"

  # MLflow Tracking Server
  mlflow:
    image: python:3.9-slim
    command: >
      bash -c "pip install mlflow boto3 && 
               mlflow server --host 0.0.0.0 --port 5000 
               --backend-store-uri postgresql://fiso_user:secure_password@postgres:5432/fiso_enterprise
               --default-artifact-root s3://mlflow/artifacts 
               --serve-artifacts"
    environment:
      AWS_ACCESS_KEY_ID: minioadmin
      AWS_SECRET_ACCESS_KEY: minioadmin123
      MLFLOW_S3_ENDPOINT_URL: http://minio:9000
    ports:
      - "5000:5000"
    depends_on:
      - postgres
      - minio

  # FISO Backend API
  fiso-api:
    build:
      context: .
      dockerfile: Dockerfile.api
    environment:
      DATABASE_URL: postgresql://fiso_user:secure_password@postgres:5432/fiso_enterprise
      REDIS_URL: redis://redis:6379/0
      MLFLOW_TRACKING_URI: http://mlflow:5000
    ports:
      - "8000:8000"
    depends_on:
      - postgres
      - redis
      - mlflow
    volumes:
      - ./logs:/app/logs
      - ./credentials:/app/credentials

  # FISO Frontend
  fiso-frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      REACT_APP_API_URL: http://localhost:8000
    depends_on:
      - fiso-api

volumes:
  postgres_data:
  redis_data:
  minio_data:
```

#### Option 2: Kubernetes Deployment

```yaml
# k8s-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: fiso-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: fiso-api
  template:
    metadata:
      labels:
        app: fiso-api
    spec:
      containers:
        - name: fiso-api
          image: your-registry/fiso-api:latest
          ports:
            - containerPort: 8000
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: fiso-secrets
                  key: database_url
            - name: REDIS_URL
              valueFrom:
                secretKeyRef:
                  name: fiso-secrets
                  key: redis_url
          resources:
            requests:
              memory: "512Mi"
              cpu: "250m"
            limits:
              memory: "1Gi"
              cpu: "500m"
          livenessProbe:
            httpGet:
              path: /health
              port: 8000
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /health
              port: 8000
            initialDelaySeconds: 5
            periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: fiso-api-service
spec:
  selector:
    app: fiso-api
  ports:
    - protocol: TCP
      port: 80
      targetPort: 8000
  type: LoadBalancer
```

## 🛠️ Installation Steps

### 1. Backend Setup

```bash
# Clone repository
git clone https://github.com/your-org/fiso-enterprise.git
cd fiso-enterprise

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Initialize database
python -c "from src.services.enterprise_features_service import init_db; init_db()"

# Run database migrations
alembic upgrade head

# Start the API server
uvicorn production_api_server:app --host 0.0.0.0 --port 8000 --workers 4
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run build
npm start
```

### 3. ML Pipeline Setup

```bash
# Start MLflow tracking server
mlflow server --host 0.0.0.0 --port 5000 \
  --backend-store-uri postgresql://user:pass@localhost/fiso_enterprise \
  --default-artifact-root s3://mlflow/artifacts

# Initialize ML models
python -c "
from src.services.ml_pipeline_service import ProductionMLPipeline
pipeline = ProductionMLPipeline()
pipeline.initialize_models()
"
```

## 🔒 Security Configuration

### 1. SSL/TLS Setup

```nginx
# nginx.conf
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 2. Firewall Configuration

```bash
# UFW firewall setup
sudo ufw enable
sudo ufw allow 22/tcp      # SSH
sudo ufw allow 80/tcp      # HTTP
sudo ufw allow 443/tcp     # HTTPS
sudo ufw deny 8000/tcp     # Block direct API access
sudo ufw deny 5432/tcp     # Block direct DB access
```

### 3. Database Security

```sql
-- Create limited access user
CREATE USER fiso_app WITH PASSWORD 'secure_password';
GRANT CONNECT ON DATABASE fiso_enterprise TO fiso_app;
GRANT USAGE ON SCHEMA public TO fiso_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO fiso_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO fiso_app;

-- Enable row-level security for multi-tenancy
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY tenant_isolation ON users
    FOR ALL TO fiso_app
    USING (tenant_id = current_setting('app.current_tenant_id'));
```

## 📊 Monitoring & Observability

### 1. Application Monitoring

```python
# monitoring.py
import logging
import time
from prometheus_client import Counter, Histogram, start_http_server

# Metrics
REQUEST_COUNT = Counter('http_requests_total', 'Total HTTP requests', ['method', 'endpoint'])
REQUEST_DURATION = Histogram('http_request_duration_seconds', 'HTTP request duration')

# Start metrics server
start_http_server(8001)
```

### 2. Health Check Endpoints

```python
@app.get("/health")
async def health_check():
    """Comprehensive health check"""
    checks = {
        "api": "healthy",
        "database": await check_database(),
        "redis": await check_redis(),
        "ml_models": await check_ml_models(),
        "external_apis": await check_external_apis()
    }

    all_healthy = all(status == "healthy" for status in checks.values())
    status_code = 200 if all_healthy else 503

    return JSONResponse(
        content={"status": "healthy" if all_healthy else "degraded", "checks": checks},
        status_code=status_code
    )
```

### 3. Log Aggregation

```yaml
# docker-compose.logging.yml
version: "3.8"
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:7.15.0
    environment:
      - discovery.type=single-node
      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data

  kibana:
    image: docker.elastic.co/kibana/kibana:7.15.0
    environment:
      ELASTICSEARCH_HOSTS: http://elasticsearch:9200
    ports:
      - "5601:5601"
    depends_on:
      - elasticsearch

  logstash:
    image: docker.elastic.co/logstash/logstash:7.15.0
    volumes:
      - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf
    depends_on:
      - elasticsearch

volumes:
  elasticsearch_data:
```

## 🧪 Testing Strategy

### 1. Automated Testing

```bash
# Run all tests
pytest tests/ -v --cov=src --cov-report=html

# Load testing
locust -f tests/load_test.py --host=http://localhost:8000

# Security testing
bandit -r src/
safety check
```

### 2. Integration Tests

```python
# tests/test_integration.py
import pytest
from fastapi.testclient import TestClient
from production_api_server import app

client = TestClient(app)

def test_enterprise_auth_flow():
    # Test complete authentication flow
    response = client.post("/api/enterprise/auth/login", json={
        "email": "admin@default.com",
        "password": "admin123"
    })
    assert response.status_code == 200
    token = response.json()["access_token"]

    # Test authenticated request
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/api/enterprise/current-user", headers=headers)
    assert response.status_code == 200
```

## 📈 Performance Optimization

### 1. Database Optimization

```sql
-- Create indexes for performance
CREATE INDEX CONCURRENTLY idx_audit_logs_tenant_timestamp
    ON audit_logs(tenant_id, timestamp DESC);
CREATE INDEX CONCURRENTLY idx_users_tenant_email
    ON users(tenant_id, email);
CREATE INDEX CONCURRENTLY idx_users_role
    ON users(role) WHERE is_active = true;

-- Connection pooling
ALTER SYSTEM SET max_connections = 200;
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
```

### 2. Application Caching

```python
# Enhanced Redis caching
import redis.asyncio as redis
from functools import wraps

redis_client = redis.Redis.from_url("redis://localhost:6379")

def cache_result(expiry=3600):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            cache_key = f"{func.__name__}:{hash(str(args) + str(kwargs))}"

            # Try to get from cache
            cached = await redis_client.get(cache_key)
            if cached:
                return json.loads(cached)

            # Calculate and cache result
            result = await func(*args, **kwargs)
            await redis_client.setex(cache_key, expiry, json.dumps(result))
            return result
        return wrapper
    return decorator
```

## 🚨 Disaster Recovery

### 1. Backup Strategy

```bash
#!/bin/bash
# backup.sh

# Database backup
pg_dump -h localhost -U fiso_user fiso_enterprise | gzip > "backups/db_$(date +%Y%m%d_%H%M%S).sql.gz"

# Redis backup
redis-cli --rdb backups/redis_$(date +%Y%m%d_%H%M%S).rdb

# ML models backup
aws s3 sync s3://mlflow/artifacts s3://fiso-backups/mlflow-$(date +%Y%m%d)/
```

### 2. Recovery Procedures

```bash
#!/bin/bash
# restore.sh

# Restore database
gunzip -c backups/db_20240101_120000.sql.gz | psql -h localhost -U fiso_user fiso_enterprise

# Restore Redis
redis-cli --rdb-load backups/redis_20240101_120000.rdb

# Restore ML models
aws s3 sync s3://fiso-backups/mlflow-20240101/ s3://mlflow/artifacts
```

## 🔄 CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: "3.9"
      - name: Install dependencies
        run: pip install -r requirements.txt
      - name: Run tests
        run: pytest tests/ -v
      - name: Security scan
        run: bandit -r src/

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - name: Deploy to production
        run: |
          docker build -t fiso-api:latest .
          docker tag fiso-api:latest your-registry/fiso-api:latest
          docker push your-registry/fiso-api:latest
          kubectl set image deployment/fiso-api fiso-api=your-registry/fiso-api:latest
```

## 📋 Production Checklist

- [ ] Environment variables configured
- [ ] Database initialized and migrated
- [ ] SSL certificates installed
- [ ] Firewall configured
- [ ] Monitoring setup
- [ ] Backup strategy implemented
- [ ] Load balancer configured
- [ ] DNS configured
- [ ] Security scans passed
- [ ] Performance testing completed
- [ ] Disaster recovery tested
- [ ] Documentation updated
- [ ] Team training completed

## 🆘 Troubleshooting

### Common Issues

1. **Database Connection Issues**

   ```bash
   # Check connection
   psql -h localhost -U fiso_user -d fiso_enterprise -c "SELECT version();"
   ```

2. **Redis Connection Issues**

   ```bash
   # Test Redis connection
   redis-cli ping
   ```

3. **ML Model Loading Issues**

   ```bash
   # Check MLflow connectivity
   curl http://localhost:5000/api/2.0/mlflow/experiments/list
   ```

4. **API Performance Issues**
   ```bash
   # Check API metrics
   curl http://localhost:8001/metrics
   ```

### Log Locations

- Application logs: `/app/logs/fiso_production.log`
- Database logs: `/var/log/postgresql/postgresql-13-main.log`
- Nginx logs: `/var/log/nginx/access.log`, `/var/log/nginx/error.log`

## 📞 Support

For production support:

- Email: support@fiso.com
- Slack: #fiso-production
- On-call: +1-555-FISO-OPS

---

**Last Updated:** January 2024  
**Version:** 3.0.0  
**Maintained by:** FISO DevOps Team
