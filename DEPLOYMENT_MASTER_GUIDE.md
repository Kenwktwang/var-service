# 🚀 VaR Calculator - Master Deployment Guide

## You Have 2 Options (Both FREE)

---

## ⚡ OPTION 1: Railway.app (RECOMMENDED)

**Best for:** Production use, always-on, professional deployment  
**Cost:** $0/month  
**Time:** 15 minutes  
**Why:** No sleep mode, $5 free credit, reliable

### Quick Start

```bash
cd /mnt/okcomputer/output/var-service
./deploy-to-railway.sh
```

### What You Get
- ✅ Always-on (no sleep)
- ✅ Custom domain support
- ✅ Automatic HTTPS
- ✅ $5 free credit monthly
- ✅ Professional URLs

### Prerequisites
1. GitHub account (free)
2. Node.js installed
3. 15 minutes

### Step-by-Step

1. **Install Node.js**
   - https://nodejs.org (download LTS)
   - Or: `brew install node`

2. **Run the deployment script**
   ```bash
   ./deploy-to-railway.sh
   ```
   This automated script will:
   - Install Railway CLI
   - Login to Railway
   - Deploy backend
   - Deploy frontend
   - Configure environment variables
   - Verify deployment

3. **Done!** You'll get:
   - Frontend: `https://your-app.up.railway.app`
   - Backend: `https://your-api.up.railway.app`

### Files for This Option
- `deploy-to-railway.sh` - Automated deployment script
- `CLOUD_DEPLOYMENT_GUIDE.md` - Detailed step-by-step guide
- `railway-deployment-flow.png` - Visual deployment flow

---

## ⚡ OPTION 2: Render.com (EASIEST)

**Best for:** Quick testing, easiest setup  
**Cost:** $0/month  
**Time:** 10 minutes  
**Trade-off:** Sleeps after 15 min inactivity (30s cold start)

### Quick Start

1. Push to GitHub
2. Go to https://render.com
3. Connect your repo
4. Click Deploy

### What You Get
- ✅ Super easy setup
- ✅ Automatic HTTPS
- ✅ GitHub integration
- ⚠️ Sleeps after 15 min (30s cold start)

### Step-by-Step

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/var-calculator.git
   git push -u origin main
   ```

2. **Deploy Backend**
   - Go to https://render.com
   - Sign up with GitHub
   - New + → Web Service
   - Connect repo
   - Configure:
     ```
     Name: var-backend
     Root Directory: backend
     Runtime: Python 3
     Build Command: pip install -r requirements.txt
     Start Command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
     ```

3. **Deploy Frontend**
   - New + → Static Site
   - Configure:
     ```
     Name: var-frontend
     Root Directory: frontend
     Build Command: npm install && npm run build
     Publish Directory: build
     Environment: VITE_API_URL=<backend-url>
     ```

4. **Configure CORS**
   - Add `CORS_ORIGINS=<frontend-url>` to backend

### Files for This Option
- `DEPLOY_NOW.md` - Quick deployment guide
- `cloud-options-comparison.png` - Platform comparison

---

## 📊 Comparison

| Feature | Railway | Render |
|---------|---------|--------|
| **Cost** | $0 | $0 |
| **Always On** | ✅ Yes | ❌ Sleeps 15min |
| **Setup** | Script (easy) | Web UI (easiest) |
| **Performance** | Good | Good |
| **Best For** | Production | Testing |
| **Custom Domain** | ✅ Yes | ✅ Yes |
| **HTTPS** | ✅ Auto | ✅ Auto |

---

## 🎯 My Recommendation

### Use Railway if:
- You need it always available
- You're showing to clients/boss
- You want the best free option
- You don't want cold starts

### Use Render if:
- You want the absolute easiest setup
- You're just testing
- You don't mind occasional cold starts

---

## 📚 All Deployment Files

### Quick Start
- `DEPLOY_NOW.md` - Start here for immediate deployment
- `deploy-to-railway.sh` - Automated Railway deployment
- `deploy-wizard.sh` - Interactive deployment wizard

### Detailed Guides
- `CLOUD_DEPLOYMENT_GUIDE.md` - Complete Railway guide
- `DEPLOYMENT_GUIDE.md` - All deployment options
- `DEPLOYMENT_SUMMARY.md` - Overview and comparison

### Reference
- `QUICKSTART.md` - Quick command reference
- `START_HERE.md` - Beginner's guide
- `PROJECT_OVERVIEW.md` - Full project documentation

### Visual Aids
- `deployment-architecture.png` - Architecture diagram
- `cloud-options-comparison.png` - Platform comparison
- `railway-deployment-flow.png` - Deployment flow

---

## 🆘 Troubleshooting

### "command not found: railway"
```bash
npm install -g @railway/cli
```

### "command not found: npm"
Install Node.js: https://nodejs.org

### CORS errors
- Check `CORS_ORIGINS` is set to your frontend URL
- Check `VITE_API_URL` is set to your backend URL

### "Cannot connect to backend"
- Wait 1-2 minutes for services to start
- Check that environment variables are set
- Verify URLs are correct

---

## ✅ Success Checklist

After deployment:
- [ ] Frontend loads without errors
- [ ] Can add stocks to portfolio
- [ ] VaR calculation works
- [ ] Charts display correctly
- [ ] PDF/Excel downloads work

---

## 🎉 You're Ready!

### For Railway (Recommended):
```bash
cd /mnt/okcomputer/output/var-service
./deploy-to-railway.sh
```

### For Render (Easiest):
1. Push to GitHub
2. Go to https://render.com
3. Connect repo
4. Click Deploy

---

**Questions? Check the detailed guides above!**

**Your VaR Calculator will be live in ~15 minutes! 🚀**
