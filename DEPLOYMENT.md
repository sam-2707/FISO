# FISO Deployment Guide

## 🚀 Quick Start Deployment Options

### Option 1: Docker Compose (Recommended for Full Stack)

**Best for:** Complete deployment with backend, frontend, database, and Redis.

#### Prerequisites

- Docker Desktop installed
- Docker Compose installed
- 4GB+ RAM available

#### Steps

1. **Clone and navigate to project**

   ```bash
   cd D:\Projects\Python\FISO-main
   ```

2. **Create environment file**

   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Build and start services**

   ```bash
   docker-compose up -d --build
   ```

4. **Access the application**

   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

5. **View logs**

   ```bash
   docker-compose logs -f
   ```

6. **Stop services**

   ```bash
   docker-compose down
   ```

7. **Complete cleanup (including data)**
   ```bash
   docker-compose down -v
   ```

#### Service Ports

- Frontend: `3000`
- Backend API: `8000`
- PostgreSQL: `5432`
- Redis: `6379`

---

### Option 2: Vercel (Frontend Only)

**Best for:** Deploying just the React frontend with a separate backend API.

#### Prerequisites

- Vercel account (free tier available)
- Vercel CLI installed: `npm install -g vercel`

#### Steps

1. **Configure frontend for production**

   ```bash
   cd frontend
   ```

2. **Create vercel.json**
   Already created in the project root.

3. **Set environment variables**
   Create `.env.production` in frontend:

   ```
   REACT_APP_API_URL=https://your-backend-api.com
   REACT_APP_WS_URL=wss://your-backend-api.com
   ```

4. **Deploy to Vercel**

   ```bash
   cd ..
   vercel --prod
   ```

5. **Configure environment variables in Vercel Dashboard**
   - Go to Project Settings > Environment Variables
   - Add `REACT_APP_API_URL` and `REACT_APP_WS_URL`

#### Backend Deployment Options for Vercel Frontend

- Deploy backend on Heroku, Railway, or Render
- Use AWS Lambda / Google Cloud Functions
- Self-host on VPS with reverse proxy

---

### Option 3: Cloud Platform Deployment

#### A. AWS (EC2 + RDS + ElastiCache)

1. **Launch EC2 instance**

   - Instance type: t3.medium or larger
   - OS: Ubuntu 22.04 LTS

2. **Install Docker**

   ```bash
   sudo apt update
   sudo apt install docker.io docker-compose -y
   sudo usermod -aG docker $USER
   ```

3. **Clone project and deploy**

   ```bash
   git clone <your-repo-url>
   cd FISO-main
   cp .env.example .env
   # Edit .env with production values
   docker-compose up -d --build
   ```

4. **Configure security groups**
   - Allow port 3000 (Frontend)
   - Allow port 8000 (Backend API)
   - Allow port 443 (HTTPS with reverse proxy)

#### B. DigitalOcean / Linode / Vultr

Same as AWS steps above. Use their Docker droplet for faster setup.

#### C. Railway.app (Easiest Cloud Deployment)

1. Sign up at https://railway.app
2. Create new project from GitHub repo
3. Railway auto-detects Dockerfile and deploys
4. Add environment variables in Railway dashboard
5. Get production URL automatically

---

### Option 4: Kubernetes (Production Scale)

Use the existing k8s configurations:

```bash
cd k8s
kubectl apply -f namespace.yaml
kubectl apply -f postgres-deployment.yaml
kubectl apply -f redis-deployment.yaml
kubectl apply -f backend-deployment.yaml
kubectl apply -f frontend-deployment.yaml
kubectl apply -f ingress.yaml
```

---

## 🔧 Configuration Guide

### Environment Variables

| Variable            | Required | Description                   | Example                                |
| ------------------- | -------- | ----------------------------- | -------------------------------------- |
| `DATABASE_URL`      | Yes      | PostgreSQL connection string  | `postgresql://user:pass@host:5432/db`  |
| `REDIS_URL`         | Yes      | Redis connection string       | `redis://:password@host:6379/0`        |
| `JWT_SECRET_KEY`    | Yes      | JWT signing key (256-bit min) | `your-super-secret-key`                |
| `AWS_ACCESS_KEY_ID` | No       | AWS credentials for cost data | `AKIAIOSFODNN7EXAMPLE`                 |
| `AZURE_CLIENT_ID`   | No       | Azure credentials             | `12345678-1234-1234-1234-123456789012` |
| `GCP_PROJECT_ID`    | No       | GCP project ID                | `my-project-123456`                    |
| `REACT_APP_API_URL` | Yes      | Backend API URL               | `http://localhost:8000`                |

### Security Checklist

- [ ] Change default passwords in `.env`
- [ ] Generate strong JWT secret key
- [ ] Enable HTTPS with SSL certificate (Let's Encrypt)
- [ ] Configure firewall rules
- [ ] Enable database backups
- [ ] Set up monitoring and alerts
- [ ] Configure CORS origins for production domains
- [ ] Enable rate limiting on API endpoints

---

## 📊 Monitoring & Health Checks

### Health Check Endpoints

- Backend: `http://localhost:8000/api/health`
- Database: Check PostgreSQL connection
- Redis: Check Redis connection
- Frontend: Check if serving content

### Logs

**Docker Compose:**

```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

**Individual containers:**

```bash
docker logs -f fiso-backend
docker logs -f fiso-postgres
docker logs -f fiso-redis
```

---

## 🔄 Updates & Maintenance

### Update Application

```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose down
docker-compose up -d --build
```

### Database Backups

```bash
# Backup
docker exec fiso-postgres pg_dump -U fiso_user fiso_db > backup.sql

# Restore
docker exec -i fiso-postgres psql -U fiso_user fiso_db < backup.sql
```

### View Resource Usage

```bash
docker stats
```

---

## 🐛 Troubleshooting

### Backend won't start

```bash
# Check logs
docker-compose logs backend

# Common issues:
# - Database not ready: Wait 30s and retry
# - Port 8000 in use: Change port in docker-compose.yml
# - Missing env vars: Check .env file
```

### Frontend can't connect to backend

```bash
# Check network
docker network inspect fiso-main_fiso-network

# Check backend health
curl http://localhost:8000/api/health

# Update REACT_APP_API_URL in .env
```

### Database connection issues

```bash
# Test PostgreSQL connection
docker exec -it fiso-postgres psql -U fiso_user -d fiso_db

# Check if database is running
docker-compose ps postgres
```

---

## 📞 Support

- **Documentation**: See `PRODUCTION_DEPLOYMENT_GUIDE.md`
- **Issues**: Check logs and health endpoints
- **Performance**: Monitor with `docker stats`

---

## 🎯 Quick Commands Reference

```bash
# Start everything
docker-compose up -d

# Stop everything
docker-compose down

# Rebuild after code changes
docker-compose up -d --build

# View logs
docker-compose logs -f

# Check status
docker-compose ps

# Remove volumes (fresh start)
docker-compose down -v

# Scale services
docker-compose up -d --scale backend=3
```

---

## ✅ Post-Deployment Checklist

- [ ] All services running (`docker-compose ps`)
- [ ] Frontend accessible at http://localhost:3000
- [ ] Backend API accessible at http://localhost:8000
- [ ] API docs available at http://localhost:8000/docs
- [ ] Health check passing: http://localhost:8000/api/health
- [ ] Database connected successfully
- [ ] Redis cache working
- [ ] WebSocket connections working
- [ ] Logs show no critical errors
- [ ] SSL certificate configured (production)
- [ ] Domain name configured (production)
- [ ] Monitoring set up
- [ ] Backups configured

---

**Ready to deploy!** Choose your preferred option and follow the steps above.
