# Requirements Cleanup - Removed Heavy Dependencies

## ❌ Removed Packages (Not Essential for Basic Deployment)

### Heavy ML Frameworks (CUDA/GPU dependencies)

- **torch==2.1.1** - PyTorch (2GB+, requires CUDA for GPU support)
- **transformers==4.36.2** - Hugging Face transformers (500MB+, needs PyTorch)
- **spacy==3.7.2** - spaCy NLP (300MB+ with models)

### Heavy ML Libraries

- **lightgbm==4.1.0** - Can use XGBoost instead
- **catboost==1.2.2** - Can use XGBoost instead
- **matplotlib==3.8.2** - Heavy plotting library (use Plotly instead)
- **seaborn==0.13.0** - Built on matplotlib
- **scipy==1.11.4** - Large scientific computing library

### Development/Testing Tools (not needed in production)

- **pytest==7.4.3**
- **pytest-asyncio==0.21.1**
- **pytest-cov==4.1.0**
- **pytest-mock==3.12.0**
- **black==23.11.0**
- **flake8==6.1.0**
- **mypy==1.7.1**
- **isort==5.12.0**
- **locust==2.17.0** - Load testing tool

### Advanced ML Operations

- **mlflow==2.8.1** - ML experiment tracking
- **mlflow[extras]==2.8.1** - Extra MLflow features

### Enterprise Features (optional)

- **ldap3==2.9.1** - LDAP authentication (add back if needed)
- **python3-saml==1.16.0** - SAML SSO (add back if needed)

### Duplicate Dependencies

- **asyncio-throttle==1.0.2** - Can be handled with asyncio primitives
- **typer==0.9.0** - CLI framework (not needed for API server)
- Duplicate **numpy** and **pandas** entries

---

## ✅ Kept Essential Packages

### Core Web Framework

- FastAPI, Uvicorn, Pydantic

### Database

- SQLAlchemy, Alembic, PostgreSQL drivers

### Caching

- Redis

### Security

- JWT, password hashing, cryptography

### Cloud SDKs

- AWS (boto3), Azure, GCP billing APIs

### Lightweight ML

- scikit-learn, XGBoost, Prophet (for time series)
- numpy, pandas (data processing)

### NLP (API-based)

- OpenAI API client (no local models)
- NLTK, TextBlob (lightweight)

### Monitoring

- Prometheus, Sentry, Structured logging

---

## 📊 Size Comparison

| Requirements File               | Approximate Size | Build Time |
| ------------------------------- | ---------------- | ---------- |
| **requirements-enterprise.txt** | ~5-6 GB          | 15-20 min  |
| **requirements-minimal.txt**    | ~1-2 GB          | 5-8 min    |

**Savings:** ~70% reduction in image size and build time!

---

## 🔄 How to Switch

### Use Minimal (Default - Recommended)

```dockerfile
# Dockerfile already updated
COPY requirements-minimal.txt .
RUN pip install --no-cache-dir -r requirements-minimal.txt
```

### Use Full Enterprise (if needed)

```dockerfile
# Change in Dockerfile
COPY requirements-enterprise.txt .
RUN pip install --no-cache-dir -r requirements-enterprise.txt
```

---

## 💡 When to Use Which?

### Use Minimal When:

- ✅ Getting started / testing
- ✅ Using cloud APIs (OpenAI for NLP)
- ✅ Don't need local ML model training
- ✅ Want fast builds and smaller images
- ✅ Production deployment with external ML services

### Use Enterprise When:

- ❌ Need local transformer models (BERT, GPT, etc.)
- ❌ Training ML models in-container
- ❌ Need advanced visualization (matplotlib/seaborn)
- ❌ Require LDAP/SAML authentication
- ❌ Running ML experiments with MLflow

---

## 🚀 Benefits of Minimal Setup

1. **Faster builds** - 5-8 minutes vs 15-20 minutes
2. **Smaller images** - 1-2 GB vs 5-6 GB
3. **Less memory usage** - Lighter runtime footprint
4. **No CUDA issues** - Removed PyTorch dependency
5. **Faster deployments** - Quicker Docker image pulls
6. **Lower costs** - Less storage, bandwidth, compute

---

**The minimal requirements include everything needed for FISO's core functionality:**

- Real-time cost monitoring
- Anomaly detection (XGBoost)
- Time series forecasting (Prophet)
- Cloud provider integrations
- Cost optimization recommendations
- WebSocket real-time updates
- API endpoints and documentation

**You can always add packages back later if needed!**
