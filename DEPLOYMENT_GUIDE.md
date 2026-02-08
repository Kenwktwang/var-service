# VaR Calculator - Deployment Guide (Cost-Optimized)

## Quick Comparison: Cheapest Options

| Deployment | Monthly Cost | Best For | Difficulty |
|------------|--------------|----------|------------|
| **Local (Docker)** | FREE | Development, personal use | Easy |
| **Render Free Tier** | FREE | Small production, testing | Easy |
| **Railway Free Tier** | FREE + usage | Production with scale | Easy |
| **Fly.io Free Tier** | FREE + usage | Global edge deployment | Medium |
| **Oracle Cloud Free** | FREE (always) | Production, full control | Hard |
| **Vercel + Render** | FREE | Best performance | Medium |

---

## 1. LOCAL DEPLOYMENT (100% FREE)

### Option A: Docker Compose (Recommended)

**Requirements:**
- Docker Desktop (free)
- 4GB RAM minimum
- 10GB disk space

**Steps:**

```bash
cd /mnt/okcomputer/output/var-service

# Start everything
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Access:
# Frontend: http://localhost
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

**Pros:**
- Completely free
- Full control
- Easy to start/stop
- Data stays local

**Cons:**
- Computer must stay on
- No internet access when computer off
- Single user only

---

### Option B: Direct Installation (No Docker)

**Terminal 1 - Backend:**
```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

**Access:**
- Frontend: http://localhost:5173
- Backend: http://localhost:8000

---

## 2. CLOUD DEPLOYMENT - FREE TIERS

### Option A: Render.com (Recommended - Easiest)

**Cost:** FREE (with limitations)
- Web Service: Free tier always available
- Limitations: Spins down after 15 min inactivity, 512MB RAM

**Step-by-Step:**

1. **Push to GitHub:**
```bash
# Create new repository on GitHub
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/var-calculator.git
git push -u origin main
```

2. **Deploy Backend:**
   - Go to [render.com](https://render.com)
   - Sign up (free)
   - Click "New +" → "Web Service"
   - Connect your GitHub repo
   - Configure:
     ```
     Name: var-calculator-backend
     Root Directory: backend
     Runtime: Python 3
     Build Command: pip install -r requirements.txt
     Start Command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
     ```
   - Click "Create Web Service"

3. **Deploy Frontend:**
   - Click "New +" → "Static Site"
   - Connect same repo
   - Configure:
     ```
     Name: var-calculator-frontend
     Root Directory: frontend
     Build Command: npm install && npm run build
     Publish Directory: build
     ```
   - Add Environment Variable:
     ```
     VITE_API_URL=https://var-calculator-backend.onrender.com
     ```
   - Click "Create Static Site"

4. **Update Backend CORS:**
   - In Render dashboard, go to backend service
   - Environment → Add Variable:
     ```
     CORS_ORIGINS=https://var-calculator-frontend.onrender.com
     ```
   - Manual Deploy → Deploy Latest Commit

**Total Cost: $0/month**

**Pros:**
- Completely free tier
- Automatic HTTPS
- Easy GitHub integration
- No credit card required

**Cons:**
- 15 min inactivity spin-down (cold start ~30s)
- 512MB RAM limit
- Build time limits on free tier

---

### Option B: Railway.app (Best Free Tier)

**Cost:** FREE $5 credit/month + pay-as-you-go
- $5 free credit every month
- No sleep/hibernation
- Generous limits

**Step-by-Step:**

1. **Install Railway CLI:**
```bash
npm install -g @railway/cli
```

2. **Login & Deploy:**
```bash
cd /mnt/okcomputer/output/var-service

# Login
railway login

# Initialize project
railway init

# Deploy backend
railway add --dockerfile backend/Dockerfile

# Deploy frontend
railway add --dockerfile frontend/Dockerfile

# Set environment variables
railway variables set CORS_ORIGINS="https://your-frontend.up.railway.app"
```

**Or use the deploy script:**
```bash
./scripts/deploy.sh -p railway
```

**Total Cost: $0/month** (within $5 credit)

**Pros:**
- $5 free credit monthly (never expires)
- No sleep mode
- Easy CLI deployment
- Good performance

**Cons:**
- Requires credit card (for verification)
- Costs after $5 credit

---

### Option C: Fly.io (Best Performance)

**Cost:** FREE - $5/month credit
- 3 shared-cpu-1x VMs free
- 3GB persistent volumes free
- No sleep mode

**Step-by-Step:**

1. **Install Fly CLI:**
```bash
curl -L https://fly.io/install.sh | sh
```

2. **Deploy:**
```bash
cd /mnt/okcomputer/output/var-service

# Login
flyctl auth login

# Create app
flyctl apps create var-calculator

# Deploy using script
./scripts/deploy.sh -p fly
```

**Or manual deploy:**
```bash
# Backend
cd backend
flyctl launch --name var-backend --dockerfile Dockerfile

# Frontend
cd ../frontend
flyctl launch --name var-frontend --dockerfile Dockerfile
```

**Total Cost: $0/month** (within free allowance)

**Pros:**
- No sleep mode
- Edge deployment (fast globally)
- Generous free tier
- Good for production

**Cons:**
- Requires credit card
- Slightly complex initial setup

---

### Option D: Oracle Cloud Free Tier (Most Powerful)

**Cost:** FREE FOREVER (seriously!)
- 2 AMD-based Compute VMs (always free)
- 4 ARM-based Ampere A1 cores (always free)
- 24GB RAM (always free)
- 200GB block storage

**Step-by-Step:**

1. **Sign up:** [cloud.oracle.com](https://cloud.oracle.com) (requires credit card for verification)

2. **Create VM:**
   - Compute → Instances → Create Instance
   - Image: Ubuntu 22.04
   - Shape: VM.Standard.A1.Flex (ARM)
   - OCPUs: 4, Memory: 24GB
   - Boot Volume: 200GB

3. **SSH into VM:**
```bash
ssh ubuntu@YOUR_VM_IP
```

4. **Install Docker:**
```bash
sudo apt update
sudo apt install docker.io docker-compose -y
sudo usermod -aG docker $USER
newgrp docker
```

5. **Deploy:**
```bash
git clone https://github.com/YOUR_USERNAME/var-calculator.git
cd var-calculator
docker-compose up -d
```

6. **Open Firewall:**
   - Networking → Virtual Cloud Networks
   - Security Lists → Add Ingress Rule
   - Source CIDR: 0.0.0.0/0, Destination Port: 80,8000

**Total Cost: $0/month FOREVER**

**Pros:**
- Most powerful free tier
- Never expires
- Full control
- Production-ready

**Cons:**
- Complex setup
- Requires credit card
- Oracle's interface is clunky

---

### Option E: Vercel + Render (Best Performance - Hybrid)

**Cost:** FREE
- Vercel: Free for frontend (CDN, serverless)
- Render: Free for backend

**Why this combo?**
- Vercel = Fastest frontend (global CDN)
- Render = Reliable backend

**Step-by-Step:**

1. **Deploy Backend to Render:**
   - Follow Option A steps for backend only
   - Note the URL: `https://var-backend.onrender.com`

2. **Deploy Frontend to Vercel:**
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd frontend
vercel --prod

# Set environment variable
vercel env add VITE_API_URL
# Enter: https://var-backend.onrender.com
```

3. **Update Render CORS:**
   - Add your Vercel URL to CORS_ORIGINS

**Total Cost: $0/month**

**Pros:**
- Best frontend performance
- Scalable
- Professional setup

**Cons:**
- Two platforms to manage
- CORS configuration needed

---

## 3. COST COMPARISON (If You Exceed Free Tiers)

| Platform | Small (1K users) | Medium (10K users) | Large (100K users) |
|----------|------------------|-------------------|-------------------|
| **Render** | $0 | $7-19/mo | $85-225/mo |
| **Railway** | $0-5 | $20-50/mo | $100-300/mo |
| **Fly.io** | $0-2 | $10-30/mo | $80-200/mo |
| **DigitalOcean** | $6/mo | $24/mo | $96/mo |
| **AWS** | $15-30/mo | $50-150/mo | $300-800/mo |
| **Google Cloud** | $15-25/mo | $40-120/mo | $250-600/mo |

---

## 4. MY RECOMMENDATIONS

### For Personal Use / Development:
**→ Local Docker** (FREE)
```bash
docker-compose up -d
```

### For Small Production (Free):
**→ Railway.app** (FREE $5 credit)
- No sleep mode
- Good performance
- Easy deployment

### For Best Free Performance:
**→ Oracle Cloud Free Tier** (FREE FOREVER)
- 24GB RAM, 4 cores
- Never expires
- Full control

### For Easiest Setup:
**→ Render.com** (FREE)
- GitHub integration
- Automatic HTTPS
- Zero config

### For Professional Use:
**→ Vercel + Render** (FREE)
- CDN-powered frontend
- Reliable backend
- Best of both worlds

---

## 5. STEP-BY-STEP: CHEAPEST PRODUCTION DEPLOYMENT

### Recommended: Railway.app (Best Balance)

```bash
# 1. Push to GitHub
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/var-calculator.git
git push -u origin main

# 2. Install Railway CLI
npm install -g @railway/cli

# 3. Login
railway login

# 4. Initialize project
cd /mnt/okcomputer/output/var-service
railway init

# 5. Deploy backend
cd backend
railway up --detach

# 6. Get backend URL
railway domain
# → https://var-backend.up.railway.app

# 7. Deploy frontend
cd ../frontend
railway up --detach

# 8. Set environment variables
railway variables set VITE_API_URL="https://var-backend.up.railway.app"

cd ../backend
railway variables set CORS_ORIGINS="https://var-frontend.up.railway.app"

# 9. Done!
# Frontend: https://var-frontend.up.railway.app
# Backend: https://var-backend.up.railway.app
```

**Total Time: 10 minutes**
**Total Cost: $0/month**

---

## 6. TROUBLESHOOTING

### Issue: CORS Errors
```bash
# Solution: Update backend CORS_ORIGINS
railway variables set CORS_ORIGINS="https://your-frontend-url.com"
```

### Issue: Out of Memory
```bash
# Solution: Upgrade to paid plan or optimize
# Render: Upgrade to Starter ($7/mo)
# Railway: Pay-as-you-go after $5 credit
```

### Issue: Slow Cold Start (Render)
```bash
# Solution: Use Railway or Fly.io (no sleep)
# Or set up ping to keep alive
curl -s "https://your-backend.com/health" > /dev/null
```

---

## 7. PRODUCTION CHECKLIST

Before going live:

- [ ] Set strong CORS origins (not `*`)
- [ ] Enable HTTPS (automatic on all platforms)
- [ ] Set up monitoring (optional)
- [ ] Configure rate limiting (built-in)
- [ ] Test with sample portfolio
- [ ] Download a PDF report to verify
- [ ] Check all API endpoints

---

## Summary

| Use Case | Recommended | Cost | Time |
|----------|-------------|------|------|
| Local dev | Docker Compose | FREE | 5 min |
| Free production | Railway | FREE | 10 min |
| Best performance | Vercel + Render | FREE | 15 min |
| Most powerful | Oracle Cloud | FREE FOREVER | 30 min |
| Easiest setup | Render | FREE | 10 min |

**My top pick for you: Railway.app**
- No sleep mode (unlike Render)
- $5 free credit every month
- Easy deployment
- Good performance
- No cold starts
