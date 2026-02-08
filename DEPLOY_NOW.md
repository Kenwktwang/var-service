# 🚀 Deploy Your VaR Calculator NOW

## Choose Your Path (Both are FREE)

---

## Path 1: Railway.app (RECOMMENDED - No Sleep)

**Best for:** Production use, always-on, professional deployment

**Time:** 15 minutes

### Step 1: Prerequisites (2 minutes)

1. **Install Node.js** (if not already installed)
   - Go to https://nodejs.org
   - Download LTS version
   - Install it

2. **Verify installation:**
   ```bash
   node --version
   npm --version
   ```

### Step 2: Run Automated Deployment Script (13 minutes)

```bash
cd /mnt/okcomputer/output/var-service
./deploy-to-railway.sh
```

**This script will:**
- ✅ Check/install Railway CLI
- ✅ Initialize git (if needed)
- ✅ Login to Railway
- ✅ Deploy backend
- ✅ Deploy frontend
- ✅ Configure environment variables
- ✅ Verify deployment

**What you'll get:**
- Frontend URL: `https://something.up.railway.app`
- Backend URL: `https://something-else.up.railway.app`
- Both always-on (no sleep)
- Automatic HTTPS
- **Cost: $0**

---

## Path 2: Render.com (EASIEST - But Sleeps)

**Best for:** Quick testing, easiest setup

**Time:** 10 minutes

### Step 1: Push to GitHub (5 minutes)

```bash
cd /mnt/okcomputer/output/var-service

# Initialize git
git init
git add .
git commit -m "Initial commit"

# Create GitHub repo (go to https://github.com/new)
# Name: var-calculator
# Don't initialize with README

# Push to GitHub
git remote add origin https://github.com/YOUR_USERNAME/var-calculator.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy to Render (5 minutes)

1. Go to https://render.com
2. Sign up with GitHub
3. Click "New +" → "Web Service"
4. Connect your `var-calculator` repo
5. Configure:
   ```
   Name: var-backend
   Root Directory: backend
   Runtime: Python 3
   Build Command: pip install -r requirements.txt
   Start Command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
6. Click "Create Web Service"
7. Wait for deployment (2-3 minutes)
8. Note the URL: `https://var-backend.onrender.com`

9. Click "New +" → "Static Site"
10. Configure:
    ```
    Name: var-frontend
    Root Directory: frontend
    Build Command: npm install && npm run build
    Publish Directory: build
    ```
11. Add Environment Variable:
    ```
    VITE_API_URL=https://var-backend.onrender.com
    ```
12. Click "Create Static Site"

13. Update backend CORS:
    - Go to backend service on Render
    - Environment → Add Variable
    - `CORS_ORIGINS=https://var-frontend.onrender.com`
    - Manual Deploy → Deploy Latest Commit

**What you'll get:**
- Frontend URL: `https://var-frontend.onrender.com`
- Backend URL: `https://var-backend.onrender.com`
- **BUT:** Sleeps after 15 min inactivity (30s cold start)
- **Cost: $0**

---

## 📊 Quick Comparison

| Feature | Railway | Render |
|---------|---------|--------|
| **Cost** | $0 | $0 |
| **Always On** | ✅ YES | ❌ Sleeps 15min |
| **Setup** | Script (easy) | Web UI (easiest) |
| **Performance** | Good | Good |
| **Best For** | Production | Testing |
| **Deploy Command** | `./deploy-to-railway.sh` | Web click |

---

## 🎯 My Strong Recommendation

### Use Railway if:
- You want it always-on (no sleep)
- You're showing it to clients/boss
- You need reliable access
- You don't want 30s cold starts

### Use Render if:
- You just want to test quickly
- You don't mind occasional cold starts
- You want the absolute easiest setup

---

## 🆘 Troubleshooting

### "command not found: railway"
```bash
npm install -g @railway/cli
```

### "command not found: npm"
Install Node.js: https://nodejs.org

### "git not found"
Install Git: https://git-scm.com

### CORS errors
- Check that `CORS_ORIGINS` is set correctly in backend
- Should match your frontend URL exactly

### "Cannot connect to backend"
- Check that `VITE_API_URL` is set in frontend
- Should match your backend URL exactly

---

## ✅ Success Checklist

After deployment, verify:

- [ ] Frontend loads (no errors)
- [ ] Can add stocks to portfolio
- [ ] Can calculate VaR
- [ ] Charts display
- [ ] PDF downloads work

---

## 🎉 You're Done!

**Your VaR Calculator is now live on the internet!**

Share the URL with:
- Colleagues
- Clients
- Friends
- Your boss

**All for $0/month!**

---

## 📚 Detailed Guides

- **Full deployment guide:** `CLOUD_DEPLOYMENT_GUIDE.md`
- **Troubleshooting:** `DEPLOYMENT_GUIDE.md`
- **All options:** `DEPLOYMENT_SUMMARY.md`

---

## 🚀 Ready? Let's Go!

**For Railway (Recommended):**
```bash
cd /mnt/okcomputer/output/var-service
./deploy-to-railway.sh
```

**For Render (Easiest):**
1. Push to GitHub
2. Go to https://render.com
3. Connect repo
4. Click Deploy

---

**Questions? Check the detailed guides above!**
