# VaR Calculator - Troubleshooting Guide

## Common Issues and Solutions

---

## Issue: "failed to solve: failed to read dockerfile: open Dockerfile: no such file or directory"

### Cause 1: Wrong Directory

**You're not in the var-service directory.**

**Fix:**
```bash
# Navigate to the correct directory
cd /mnt/okcomputer/output/var-service

# Verify you're in the right place
ls -la docker-compose.yml

# Should show: docker-compose.yml exists

# Now run docker-compose
docker-compose up -d
```

---

### Cause 2: Missing Dockerfile

**The Dockerfile wasn't created properly.**

**Check if Dockerfiles exist:**
```bash
ls -la backend/Dockerfile
ls -la frontend/Dockerfile
```

**If missing, create them:**

Create `backend/Dockerfile`:
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Create `frontend/Dockerfile`:
```dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

---

### Cause 3: Docker Version Issues

**Your Docker version might be too old.**

**Check version:**
```bash
docker --version
docker-compose --version
```

**Required:**
- Docker 20.10+
- Docker Compose 2.0+

**Update Docker:**
- Mac: Update Docker Desktop from https://docker.com
- Linux: `sudo apt update && sudo apt install docker-ce docker-ce-cli containerd.io`

---

### Cause 4: Use Simple Docker Compose

**Try the simplified version:**

```bash
cd /mnt/okcomputer/output/var-service

# Use the simple version
docker-compose -f docker-compose.simple.yml up -d
```

---

## Quick Fix Commands

### Step 1: Check Your Location
```bash
pwd
# Should show: .../var-service

ls -la
# Should show: docker-compose.yml, backend/, frontend/
```

### Step 2: Verify Dockerfiles Exist
```bash
ls -la backend/Dockerfile frontend/Dockerfile
```

### Step 3: If Missing, Recreate Them
```bash
# Run the diagnostic script
./check-and-fix.sh
```

### Step 4: Try Simple Version
```bash
docker-compose -f docker-compose.simple.yml up -d
```

---

## Other Common Issues

### "docker-compose: command not found"

**Fix:**
```bash
# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Or on Mac, just update Docker Desktop
```

### "Cannot connect to Docker daemon"

**Fix:**
```bash
# Start Docker
# Mac: Open Docker Desktop app
# Linux:
sudo systemctl start docker
sudo usermod -aG docker $USER
# Then logout and login again
```

### "Port already in use"

**Fix:**
```bash
# Find what's using port 8000
lsof -ti:8000 | xargs kill -9

# Or change ports in docker-compose.yml
# Change "8000:8000" to "8080:8000"
```

### "CORS errors" in browser

**Fix:**
```bash
# Edit backend/.env
CORS_ORIGINS=http://localhost,http://localhost:80,http://localhost:5173,http://127.0.0.1:80

# Restart
docker-compose restart backend
```

---

## Nuclear Option: Start Fresh

If nothing works, start over:

```bash
# Stop everything
docker-compose down

# Remove all containers and images
docker system prune -a -f

# Go to correct directory
cd /mnt/okcomputer/output/var-service

# Verify files exist
ls -la docker-compose.yml backend/Dockerfile frontend/Dockerfile

# Try simple version
docker-compose -f docker-compose.simple.yml up -d --build
```

---

## Still Stuck?

### Option 1: Skip Docker - Run Directly

**Backend:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend (new terminal):**
```bash
cd frontend
npm install
npm run dev
```

**Access:** http://localhost:5173

---

### Option 2: Deploy to Cloud (No Docker Needed!)

**Railway (Recommended):**
```bash
./deploy-to-railway.sh
```

**Render (Easiest):**
1. Push to GitHub
2. Go to https://render.com
3. Connect repo
4. Click Deploy

---

## Need More Help?

1. Run diagnostic: `./check-and-fix.sh`
2. Check logs: `docker-compose logs`
3. Read: `DEPLOYMENT_GUIDE.md`
4. Try cloud deployment (no Docker needed!)
