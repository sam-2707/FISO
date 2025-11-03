# FISO - Quick Start

## 🚀 Deploy in 3 Steps

### Step 1: Choose Your Deployment Method

#### Option A: Docker Compose (Recommended - Full Stack)

```powershell
# Windows PowerShell
.\deploy.ps1
```

```bash
# Linux/Mac
chmod +x deploy.sh
./deploy.sh
```

#### Option B: Manual Docker Compose

```bash
# 1. Create environment file
cp .env.example .env

# 2. Start services
docker-compose up -d --build

# 3. Check status
docker-compose ps
```

#### Option C: Vercel (Frontend Only)

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Deploy
cd frontend
vercel --prod
```

### Step 2: Access Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/api/health

### Step 3: Configure (Optional)

Edit `.env` file with your cloud provider credentials:

- AWS keys for AWS cost data
- Azure credentials for Azure cost data
- GCP credentials for GCP billing data

---

## 📚 Full Documentation

- **Deployment Guide**: See [DEPLOYMENT.md](DEPLOYMENT.md)
- **Production Guide**: See [PRODUCTION_DEPLOYMENT_GUIDE.md](PRODUCTION_DEPLOYMENT_GUIDE.md)
- **Performance Report**: See [docs/FISO_Performance_Report.pdf](docs/FISO_Performance_Report.pdf)

---

## 🛠️ Quick Commands

```bash
# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Restart services
docker-compose restart

# Rebuild after code changes
docker-compose up -d --build

# Full cleanup (removes data)
docker-compose down -v
```

---

## ✅ Deployment Checklist

- [ ] Docker Desktop installed and running
- [ ] Ports 3000, 8000, 5432, 6379 available
- [ ] `.env` file configured
- [ ] Services started: `docker-compose up -d`
- [ ] Health check passing: http://localhost:8000/api/health
- [ ] Frontend accessible: http://localhost:3000

---

## 🐛 Troubleshooting

**Backend won't start:**

```bash
docker-compose logs backend
# Wait 30s for database to initialize
docker-compose restart backend
```

**Port already in use:**

```bash
# Find process using port 3000 or 8000
netstat -ano | findstr :3000
# Kill the process or change ports in docker-compose.yml
```

**Database connection error:**

```bash
# Check if PostgreSQL is running
docker-compose ps postgres
# Restart database
docker-compose restart postgres
```

---

## 📞 Support

- Issues? Check [DEPLOYMENT.md](DEPLOYMENT.md) for detailed troubleshooting
- View logs: `docker-compose logs -f`
- Check health: `curl http://localhost:8000/api/health`

---

**That's it! Your FISO platform is now running.** 🎉
