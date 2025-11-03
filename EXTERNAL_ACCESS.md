# Accessing FISO from Another System

## ✅ Yes, you can access FISO from other devices on your network!

When you deploy with Docker, the services bind to `0.0.0.0` which means they're accessible from any network interface.

---

## 🌐 How to Access from Another Computer

### Step 1: Find Your Server's IP Address

**On Windows (where Docker is running):**

```powershell
# Get your local IP address
ipconfig

# Look for "IPv4 Address" under your active network adapter
# Example: 192.168.1.100
```

**On Linux/Mac:**

```bash
# Get your local IP address
ip addr show
# or
ifconfig

# Look for your local network IP (usually starts with 192.168.x.x or 10.x.x.x)
```

### Step 2: Update Environment Variables

Edit `.env` file to allow external access:

```env
# Add your server's IP to CORS origins
CORS_ORIGINS=http://localhost:3000,http://192.168.1.100:3000,http://192.168.1.100:8000

# Update frontend environment
REACT_APP_API_URL=http://192.168.1.100:8000
REACT_APP_WS_URL=ws://192.168.1.100:8000
```

Replace `192.168.1.100` with YOUR actual server IP address.

### Step 3: Restart Services

```powershell
# Rebuild with new configuration
docker-compose down
docker-compose up -d --build
```

### Step 4: Configure Windows Firewall

**Allow incoming connections on ports 3000 and 8000:**

```powershell
# Run as Administrator
New-NetFirewallRule -DisplayName "FISO Frontend" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
New-NetFirewallRule -DisplayName "FISO Backend" -Direction Inbound -LocalPort 8000 -Protocol TCP -Action Allow
```

**Or manually:**

1. Open Windows Defender Firewall
2. Click "Advanced settings"
3. Click "Inbound Rules" → "New Rule"
4. Select "Port" → TCP → Specific local ports: 3000,8000
5. Allow the connection
6. Apply to all profiles
7. Name it "FISO Platform"

### Step 5: Access from Other Devices

**From another computer/phone/tablet on the same network:**

- **Frontend**: `http://192.168.1.100:3000`
- **Backend API**: `http://192.168.1.100:8000`
- **API Docs**: `http://192.168.1.100:8000/docs`

Replace `192.168.1.100` with your server's actual IP.

---

## 🔒 For Production/Internet Access

If you want to access FISO from **outside your local network** (internet):

### Option 1: Use a Reverse Proxy (Recommended)

Install **nginx** or **Caddy** as a reverse proxy with HTTPS:

```yaml
# docker-compose.yml - Add nginx service
nginx:
  image: nginx:alpine
  container_name: fiso-nginx
  ports:
    - "80:80"
    - "443:443"
  volumes:
    - ./nginx/nginx.conf:/etc/nginx/nginx.conf
    - ./nginx/ssl:/etc/nginx/ssl
  depends_on:
    - frontend
    - backend
  networks:
    - fiso-network
```

### Option 2: Use Cloudflare Tunnel (Easiest)

```bash
# Install cloudflared
# https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/

# Authenticate
cloudflared tunnel login

# Create tunnel
cloudflared tunnel create fiso

# Route your domain
cloudflared tunnel route dns fiso fiso.yourdomain.com

# Run tunnel
cloudflared tunnel run fiso
```

### Option 3: Port Forwarding (Simple but Less Secure)

1. Log into your router admin panel (usually `192.168.1.1` or `192.168.0.1`)
2. Find "Port Forwarding" or "Virtual Server" settings
3. Forward external ports to your server:
   - External Port 80 → Internal IP:3000
   - External Port 8000 → Internal IP:8000
4. Access via your public IP or domain

⚠️ **Security Warning**: This exposes your services to the internet. Use HTTPS and strong authentication!

---

## 🔐 Security Best Practices for External Access

### 1. Enable HTTPS/SSL

Use Let's Encrypt for free SSL certificates:

```bash
# Install certbot
sudo apt-get install certbot

# Get certificate
sudo certbot certonly --standalone -d your-domain.com
```

### 2. Add Authentication

Enable JWT authentication in the backend and require login for all endpoints.

### 3. Use Strong Passwords

Change all default passwords in `.env`:

```env
POSTGRES_PASSWORD=use-a-very-strong-password-here
REDIS_PASSWORD=use-another-strong-password-here
JWT_SECRET_KEY=use-a-256-bit-secret-key-here
```

### 4. Enable Rate Limiting

Add rate limiting to prevent abuse (already configured in FastAPI backend).

### 5. Update CORS Origins

Only allow specific domains:

```env
CORS_ORIGINS=https://your-domain.com
```

---

## 📱 Access from Mobile Device (Same Network)

1. Make sure your phone/tablet is on the same WiFi network
2. Find your server's IP (e.g., `192.168.1.100`)
3. Open browser on mobile device
4. Navigate to: `http://192.168.1.100:3000`

---

## 🧪 Quick Test

**From the server (localhost):**

```powershell
# Test backend
Invoke-WebRequest http://localhost:8000/api/health

# Test frontend
Invoke-WebRequest http://localhost:3000
```

**From another computer:**

```bash
# Test backend (replace with your server IP)
curl http://192.168.1.100:8000/api/health

# Test frontend
curl http://192.168.1.100:3000
```

---

## ⚡ Quick Setup for Local Network Access

**1. Create `.env.local` with your IP:**

```powershell
# Find your IP
$ip = (Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "Wi-Fi").IPAddress
Write-Host "Your IP: $ip"

# Update .env
(Get-Content .env) -replace 'localhost', $ip | Set-Content .env
```

**2. Configure firewall:**

```powershell
New-NetFirewallRule -DisplayName "FISO" -Direction Inbound -LocalPort 3000,8000 -Protocol TCP -Action Allow
```

**3. Restart services:**

```powershell
docker-compose down
docker-compose up -d --build
```

**4. Share URL with others:**

```
Frontend: http://YOUR-IP:3000
Backend:  http://YOUR-IP:8000
```

---

## 🐛 Troubleshooting External Access

### Can't connect from another device

1. **Check firewall:**

   ```powershell
   Get-NetFirewallRule -DisplayName "FISO*"
   ```

2. **Verify services are listening on 0.0.0.0:**

   ```powershell
   docker-compose ps
   netstat -an | findstr ":3000"
   netstat -an | findstr ":8000"
   ```

3. **Test from server first:**

   ```powershell
   curl http://localhost:3000
   curl http://localhost:8000/api/health
   ```

4. **Check CORS settings** in `.env`:

   ```env
   CORS_ORIGINS=http://192.168.1.100:3000
   ```

5. **Restart services:**
   ```powershell
   docker-compose restart
   ```

---

## ✅ Summary

**Yes, Docker deployment allows external access!**

**For local network access:**

1. Find your server's IP address
2. Configure firewall to allow ports 3000 and 8000
3. Access from any device: `http://YOUR-IP:3000`

**For internet access:**

1. Use a reverse proxy with HTTPS
2. Configure port forwarding or use Cloudflare Tunnel
3. Enable authentication and security features

**Default ports:**

- Frontend: `3000`
- Backend: `8000`
- PostgreSQL: `5432` (internal only)
- Redis: `6379` (internal only)
