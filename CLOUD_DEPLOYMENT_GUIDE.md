# VaR Calculator - Cloud Deployment Guide

## 🎯 Recommended Platform: Railway.app

**Why Railway?**
- ✅ **No sleep mode** (always on, unlike Render)
- ✅ **$5 free credit monthly** (never expires)
- ✅ **Easy deployment** (CLI-based)
- ✅ **Good performance** (512MB RAM, shared CPU)
- ✅ **Custom domain support**
- ✅ **Automatic HTTPS**

**Cost:** $0/month (within free tier)

---

## 📋 Prerequisites

1. **GitHub account** (free) - to host your code
2. **Railway account** (free) - to deploy
3. **Terminal/Command line** access

---

## 🚀 Step-by-Step Deployment

### Step 1: Push Code to GitHub (5 minutes)

**If you don't have a GitHub repo yet:**

```bash
# 1. Go to your project folder
cd /mnt/okcomputer/output/var-service

# 2. Initialize git repository
git init

# 3. Add all files
git add .

# 4. Commit
git commit -m "Initial VaR Calculator deployment"

# 5. Create GitHub repository
# Go to https://github.com/new
# Name it: var-calculator
# Don't initialize with README (we already have one)

# 6. Connect and push
git remote add origin https://github.com/YOUR_USERNAME/var-calculator.git
git branch -M main
git push -u origin main
```

**Replace `YOUR_USERNAME` with your actual GitHub username.**

---

### Step 2: Sign Up for Railway (2 minutes)

1. Go to https://railway.app
2. Click "Start a New Project"
3. Sign up with your GitHub account
4. Verify your email

---

### Step 3: Install Railway CLI (2 minutes)

**On Mac:**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Verify installation
railway --version
```

**If you don't have Node.js:**
```bash
# Install Node.js first (includes npm)
# Go to https://nodejs.org and download LTS version
# Or use Homebrew: brew install node
```

---

### Step 4: Deploy Backend (5 minutes)

```bash
# Go to your project
cd /mnt/okcomputer/output/var-service

# Login to Railway
railway login
# This will open a browser window to authenticate

# Initialize Railway project
railway init
# Choose: "Empty Project"
# Name it: var-calculator

# Deploy backend
cd backend
railway up --detach

# Get the backend URL
railway domain
# Example output: https://var-calculator-backend.up.railway.app
# SAVE THIS URL! You'll need it for the frontend
```

**What this does:**
- Builds the backend Docker image
- Deploys to Railway's cloud
- Gives you a public URL
- Automatically enables HTTPS

---

### Step 5: Deploy Frontend (5 minutes)

```bash
# Go to frontend folder
cd ../frontend

# Deploy frontend
railway up --detach

# Get the frontend URL
railway domain
# Example: https://var-calculator-frontend.up.railway.app
```

---

### Step 6: Connect Frontend to Backend (3 minutes)

You need to tell the frontend where to find the backend:

```bash
# Still in frontend folder
# Set environment variable
railway variables set VITE_API_URL="https://YOUR_BACKEND_URL"

# Replace YOUR_BACKEND_URL with the URL from Step 4
# Example:
railway variables set VITE_API_URL="https://var-calculator-backend.up.railway.app"
```

**Redeploy frontend to apply changes:**
```bash
railway up --detach
```

---

### Step 7: Configure CORS (3 minutes)

Tell the backend to accept requests from your frontend:

```bash
# Go to backend folder
cd ../backend

# Set CORS environment variable
railway variables set CORS_ORIGINS="https://YOUR_FRONTEND_URL"

# Replace YOUR_FRONTEND_URL with the URL from Step 5
# Example:
railway variables set CORS_ORIGINS="https://var-calculator-frontend.up.railway.app"
```

**Redeploy backend to apply changes:**
```bash
railway up --detach
```

---

### Step 8: Verify Deployment (2 minutes)

```bash
# Check both services are running
railway status

# Test health endpoint
curl https://YOUR_BACKEND_URL/health
# Should return: {"status":"healthy"}
```

**Open your frontend URL in browser:**
- Example: https://var-calculator-frontend.up.railway.app

---

## ✅ Success Checklist

- [ ] Backend deployed and running
- [ ] Frontend deployed and running
- [ ] Frontend can talk to backend (no CORS errors)
- [ ] VaR calculation works
- [ ] Charts display correctly
- [ ] PDF/Excel downloads work

---

## 🔧 Common Issues & Fixes

### Issue 1: "railway: command not found"

**Fix:**
```bash
# Reinstall Railway CLI
npm install -g @railway/cli

# If that fails, try with sudo
sudo npm install -g @railway/cli
```

### Issue 2: "Cannot find module" errors

**Fix:**
```bash
# Make sure you're in the right folder
cd /mnt/okcomputer/output/var-service/backend  # for backend
cd /mnt/okcomputer/output/var-service/frontend # for frontend

# Check files exist
ls -la
```

### Issue 3: CORS errors in browser

**Fix:**
```bash
# Check CORS is set correctly
cd backend
railway variables

# Should show CORS_ORIGINS=https://your-frontend-url

# If not, set it again
railway variables set CORS_ORIGINS="https://your-frontend-url"
railway up --detach
```

### Issue 4: Frontend shows "Cannot connect to backend"

**Fix:**
```bash
# Check frontend environment variable
cd frontend
railway variables

# Should show VITE_API_URL=https://your-backend-url

# If not, set it again
railway variables set VITE_API_URL="https://your-backend-url"
railway up --detach
```

### Issue 5: Build fails

**Fix:**
```bash
# Check logs
railway logs

# Common issues:
# - Missing requirements.txt in backend
# - Missing package.json in frontend
# - Syntax errors in code

# Fix and redeploy
railway up --detach
```

---

## 📊 Managing Your Deployment

### View Logs
```bash
# Backend logs
cd backend
railway logs

# Frontend logs
cd frontend
railway logs

# Follow logs in real-time
railway logs --follow
```

### Restart Services
```bash
# Redeploy (restarts with latest code)
railway up --detach

# Or use dashboard
# Go to https://railway.app → your project → click "Redeploy"
```

### Update Environment Variables
```bash
# Set new variable
railway variables set KEY="value"

# List all variables
railway variables

# Remove variable
railway variables unset KEY
```

### Check Usage
```bash
# View resource usage
railway usage
```

---

## 🌐 Custom Domain (Optional)

Want your own domain instead of railway.app?

1. **Buy a domain** (e.g., from Namecheap, Google Domains)
2. **In Railway dashboard:**
   - Go to your frontend service
   - Settings → Domains
   - Click "Custom Domain"
   - Enter your domain
3. **Configure DNS:**
   - Add CNAME record pointing to Railway
   - Wait for propagation (5-60 minutes)

---

## 💰 Understanding Costs

### Free Tier Includes:
- $5 credit every month
- 512MB RAM per service
- Shared CPU
- 100GB outbound data
- Unlimited inbound

### When You Might Pay:
- If you use more than $5/month
- Multiple services running 24/7
- High traffic (1000+ users/day)

### Typical Costs:
- Small app (< 1000 users): **$0/month**
- Medium app (10K users): **$5-20/month**
- Large app (100K+ users): **$50+/month**

**For personal/small team use: Expect $0**

---

## 🔄 Updating Your App

When you make code changes:

```bash
# 1. Commit changes
git add .
git commit -m "Your changes"
git push

# 2. Redeploy
cd backend
railway up --detach

cd ../frontend
railway up --detach
```

**Or enable auto-deploy:**
- Railway dashboard → Project → Settings
- Enable "Auto Deploy" 
- Pushes to GitHub automatically redeploy

---

## 🗑️ Deleting Your Deployment

If you want to remove everything:

```bash
# Delete backend
cd backend
railway down

# Delete frontend
cd ../frontend
railway down

# Or delete entire project from Railway dashboard
```

---

## 🎉 You're Done!

Your VaR Calculator is now live on the internet!

**What you have:**
- ✅ Public HTTPS URL
- ✅ Always-on (no sleep)
- ✅ Automatic SSL
- ✅ Global CDN (fast worldwide)
- ✅ $0 cost (within free tier)

**Share your URL with colleagues, friends, or clients!**

---

## 📞 Need Help?

1. **Railway Documentation:** https://docs.railway.app
2. **Railway Discord:** https://discord.gg/railway
3. **Check logs:** `railway logs`
4. **Verify variables:** `railway variables`

---

## 🚀 Alternative: Render.com (Easier but Sleeps)

If Railway seems complex, **Render.com** is simpler but has 15-minute sleep:

1. Push code to GitHub
2. Go to https://render.com
3. Connect GitHub repo
4. Click "Deploy"
5. Done!

**Trade-off:** Free tier sleeps after 15 min inactivity (30s cold start)

**Railway vs Render:**
- Railway: Always on, CLI-based, $5 credit
- Render: Sleeps, web UI, super easy

---

**Ready to deploy? Start with Step 1 above! 🚀**
