# Deploy FISO - Simple Steps

## Quick Deploy (Windows)

### Option 1: Use PowerShell Script

```powershell
cd D:\Projects\Python\FISO-main
.\deploy.ps1
```

### Option 2: Manual Commands

```powershell
# 1. Navigate to project
cd D:\Projects\Python\FISO-main

# 2. Copy environment file
Copy-Item .env.example .env

# 3. Start Docker services
docker-compose up -d --build

# 4. Wait 30 seconds for services to start
Start-Sleep -Seconds 30

# 5. Check status
docker-compose ps

# 6. Open in browser
Start-Process http://localhost:3000
```

---

## Access URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/api/health

---

## Access from Other Devices (Same Network)

### Step 1: Find Your IP Address

```powershell
ipconfig
# Look for "IPv4 Address" (e.g., 192.168.1.100)
```

### Step 2: Allow Firewall Access

```powershell
# Run as Administrator
New-NetFirewallRule -DisplayName "FISO" -Direction Inbound -LocalPort 3000,8000 -Protocol TCP -Action Allow
```

### Step 3: Access from Other Devices

Replace `192.168.1.100` with YOUR IP address:

- **Frontend**: http://192.168.1.100:3000
- **Backend**: http://192.168.1.100:8000

---

## Useful Commands

```powershell
# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop all services
docker-compose down

# Restart services
docker-compose restart

# Rebuild after code changes
docker-compose up -d --build

# Complete cleanup (removes data)
docker-compose down -v

# Check service status
docker-compose ps

# Access backend container shell
docker-compose exec backend bash

# Access PostgreSQL
docker-compose exec postgres psql -U fiso_user -d fiso_db
```

---

## Troubleshooting

### Docker not found

```powershell
# Install Docker Desktop
# https://www.docker.com/products/docker-desktop
```

### Port already in use

```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill process (replace PID with actual number)
taskkill /PID <PID> /F
```

### Services won't start

```powershell
# View detailed logs
docker-compose logs

# Restart Docker Desktop
# Then try again
docker-compose up -d --build
```

### Backend returns 500 error

```powershell
# Check backend logs
docker-compose logs backend

# Restart backend
docker-compose restart backend
```

### Database connection error

```powershell
# Check if PostgreSQL is running
docker-compose ps postgres

# Restart database
docker-compose restart postgres

# Wait 10 seconds
Start-Sleep -Seconds 10

# Restart backend
docker-compose restart backend
```

---

## Configuration

Edit `.env` file to add your cloud provider credentials:

```env
# AWS Credentials
AWS_ACCESS_KEY_ID=your-key-here
AWS_SECRET_ACCESS_KEY=your-secret-here

# Azure Credentials
AZURE_CLIENT_ID=your-client-id
AZURE_CLIENT_SECRET=your-secret
AZURE_TENANT_ID=your-tenant-id

# GCP Credentials
GCP_PROJECT_ID=your-project-id
```

After editing, restart services:

```powershell
docker-compose restart
```

---

## That's it!

Your FISO platform is now running. Access it at **http://localhost:3000**
