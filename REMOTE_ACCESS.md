# Remote Access Guide - Access FISO from Anywhere

## 🌍 Access FISO from Outside Your Local Network

Since you want to access FISO from a different location (not same WiFi), you have several options:

---

## ⚡ Option 1: Cloudflare Tunnel (Easiest & Secure) ✅ RECOMMENDED

**Free, no port forwarding needed, automatic HTTPS**

### Step 1: Install Cloudflare Tunnel

```powershell
# Download cloudflared for Windows
# https://github.com/cloudflare/cloudflared/releases

# Or using winget
winget install --id Cloudflare.cloudflared
```

### Step 2: Authenticate

```powershell
cloudflared tunnel login
# This opens browser to authenticate with Cloudflare
```

### Step 3: Create Tunnel

```powershell
# Create a tunnel named 'fiso'
cloudflared tunnel create fiso

# Note the Tunnel ID from output
```

### Step 4: Configure Tunnel

Create `config.yml` in `C:\Users\<YourName>\.cloudflared\`:

```yaml
tunnel: <YOUR-TUNNEL-ID>
credentials-file: C:\Users\<YourName>\.cloudflared\<TUNNEL-ID>.json

ingress:
  # Route your domain to frontend
  - hostname: fiso.yourdomain.com
    service: http://localhost:3000

  # Route API subdomain to backend
  - hostname: api.fiso.yourdomain.com
    service: http://localhost:8000

  # Catch-all rule (required)
  - service: http_status:404
```

### Step 5: Route DNS

```powershell
# Route your domain through tunnel
cloudflared tunnel route dns fiso fiso.yourdomain.com
cloudflared tunnel route dns fiso api.fiso.yourdomain.com
```

### Step 6: Start Tunnel

```powershell
# Run tunnel
cloudflared tunnel run fiso

# Or as a service (runs in background)
cloudflared service install
```

### Step 7: Access from Anywhere

- **Frontend**: `https://fiso.yourdomain.com`
- **Backend API**: `https://api.fiso.yourdomain.com`

**Benefits:**
✅ Free forever  
✅ Automatic HTTPS/SSL  
✅ No port forwarding needed  
✅ DDoS protection  
✅ Works behind firewalls  
✅ Global CDN

---

## 🚀 Option 2: ngrok (Quick Testing)

**Great for temporary testing/demos**

### Step 1: Install ngrok

```powershell
# Download from https://ngrok.com/download
# Or using winget
winget install --id ngrok.ngrok
```

### Step 2: Sign up and authenticate

```powershell
ngrok authtoken <YOUR-AUTH-TOKEN>
```

### Step 3: Expose ports

```powershell
# Terminal 1: Expose frontend
ngrok http 3000

# Terminal 2: Expose backend
ngrok http 8000
```

### Step 4: Access

ngrok will give you URLs like:

- Frontend: `https://abc123.ngrok.io`
- Backend: `https://def456.ngrok.io`

**Note:** Free tier gives you random URLs that change each time.

---

## 🏢 Option 3: Deploy to Cloud Platform

### A. Railway.app (Easiest Cloud Deploy)

**Free tier includes:**

- 500 hours/month
- Automatic HTTPS
- PostgreSQL database
- Redis cache

**Steps:**

1. Sign up at https://railway.app
2. Connect GitHub repo
3. Railway auto-detects Dockerfile
4. Add environment variables
5. Deploy!

**Access:** Railway provides a public URL automatically

### B. Render.com

**Free tier includes:**

- 750 hours/month
- Automatic HTTPS
- PostgreSQL database

**Steps:**

1. Sign up at https://render.com
2. Create new "Web Service"
3. Connect GitHub repo
4. Select Dockerfile
5. Add environment variables
6. Deploy

### C. Fly.io

**Free tier includes:**

- 3 shared VMs
- 160GB bandwidth/month
- Automatic HTTPS

**Deploy:**

```powershell
# Install flyctl
iwr https://fly.io/install.ps1 -useb | iex

# Login
fly auth login

# Initialize
fly launch

# Deploy
fly deploy
```

---

## 🖥️ Option 4: Your Own VPS (Full Control)

### Use DigitalOcean, Linode, Vultr, or AWS EC2

**Steps:**

### 1. Create VPS

- Sign up and create a droplet/instance
- Choose Ubuntu 22.04
- Minimum: 2GB RAM, 2 CPU cores
- Note your server's public IP address

### 2. Connect via SSH

```powershell
ssh root@your-server-ip
```

### 3. Install Docker

```bash
# Update system
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
apt install docker-compose -y
```

### 4. Transfer Files

```powershell
# From your local machine
scp -r D:\Projects\Python\FISO-main root@your-server-ip:/root/
```

### 5. Deploy on Server

```bash
cd /root/FISO-main

# Create .env file
cp .env.example .env
nano .env  # Edit with your settings

# Start services
docker-compose up -d --build

# Check status
docker-compose ps
```

### 6. Configure Domain (Optional)

```bash
# Point your domain's A record to your server IP
# Then install nginx for reverse proxy

apt install nginx certbot python3-certbot-nginx -y

# Get SSL certificate
certbot --nginx -d your-domain.com
```

**Access:** `https://your-domain.com` or `http://your-server-ip:3000`

---

## 🔒 Option 5: Port Forwarding (For Static IP)

If you have a static public IP from your ISP:

### Step 1: Configure Router

1. Log into your router (usually `192.168.1.1`)
2. Find "Port Forwarding" or "Virtual Server"
3. Add rules:
   - External Port `80` → Internal IP `:3000` (Frontend)
   - External Port `8000` → Internal IP `:8000` (Backend)

### Step 2: Update DNS

Point your domain's A record to your public IP

### Step 3: Security

```powershell
# Enable Windows Firewall
# Only allow specific IPs if possible
New-NetFirewallRule -DisplayName "FISO Public" -Direction Inbound -LocalPort 3000,8000 -Protocol TCP -Action Allow
```

⚠️ **Warning:** This exposes your home network. Use HTTPS and authentication!

---

## 📊 Comparison Table

| Method                | Cost      | Setup Time | Security   | Reliability |
| --------------------- | --------- | ---------- | ---------- | ----------- |
| **Cloudflare Tunnel** | Free      | 10 min     | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐  |
| **ngrok**             | Free/Paid | 5 min      | ⭐⭐⭐⭐   | ⭐⭐⭐      |
| **Railway.app**       | Free/Paid | 15 min     | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐  |
| **Render.com**        | Free/Paid | 15 min     | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐  |
| **Own VPS**           | $5-20/mo  | 30 min     | ⭐⭐⭐⭐   | ⭐⭐⭐⭐    |
| **Port Forwarding**   | Free      | 20 min     | ⭐⭐       | ⭐⭐⭐      |

---

## 🎯 My Recommendation

### For Quick Testing/Demo:

**Use ngrok** - 5 minutes setup, works immediately

### For Permanent Free Access:

**Use Cloudflare Tunnel** - Free forever, secure, professional

### For Production Deployment:

**Use Railway.app or Render.com** - Managed hosting, auto-scaling, databases included

### For Maximum Control:

**Use VPS (DigitalOcean)** - Full control, custom configurations

---

## 🚀 Quick Start with Cloudflare Tunnel

```powershell
# 1. Install cloudflared
winget install Cloudflare.cloudflared

# 2. Login
cloudflared tunnel login

# 3. Create tunnel
cloudflared tunnel create fiso

# 4. Start your Docker services
cd D:\Projects\Python\FISO-main
docker-compose up -d --build

# 5. Run tunnel (replace TUNNEL-ID with actual ID)
cloudflared tunnel --url http://localhost:3000 run fiso
```

**That's it!** Cloudflare gives you a public URL instantly.

---

## ⚙️ Update Frontend for Remote Access

When using Cloudflare/ngrok, update `.env`:

```env
# Update these to match your public URLs
REACT_APP_API_URL=https://api.fiso.yourdomain.com
REACT_APP_WS_URL=wss://api.fiso.yourdomain.com
```

Then rebuild:

```powershell
docker-compose up -d --build
```

---

**Choose your method and let me know if you need help setting it up!**
