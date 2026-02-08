# VaR Calculator - Quick Start Guide

## 🚀 Fastest Way to Get Running

### Option 1: Local (5 minutes, FREE)

```bash
cd /mnt/okcomputer/output/var-service

# Start everything
docker-compose up -d

# Open http://localhost in your browser
```

**Done!** You now have a working VaR Calculator.

---

### Option 2: Cloud - Railway (10 minutes, FREE)

**Best for:** Production use, no sleep mode, $5 free credit monthly

```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login
railway login

# 3. Deploy
cd /mnt/okcomputer/output/var-service
./scripts/deploy.sh -p railway
```

**Or use the wizard:**
```bash
./deploy-wizard.sh
# Choose option 2
```

---

### Option 3: Cloud - Render (10 minutes, FREE)

**Best for:** Easiest setup, but has 15-min sleep

1. Push code to GitHub
2. Go to [render.com](https://render.com)
3. Connect your repo
4. Deploy (see DEPLOYMENT_GUIDE.md for details)

---

## 📊 Cost Comparison at a Glance

| Platform | Cost | Sleep? | Difficulty | Best For |
|----------|------|--------|------------|----------|
| **Local Docker** | FREE | N/A | ⭐ Easy | Development |
| **Railway** | FREE | No | ⭐ Easy | Production |
| **Render** | FREE | Yes (15min) | ⭐⭐ Easiest | Quick test |
| **Fly.io** | FREE | No | ⭐⭐ Medium | Performance |
| **Oracle** | FREE FOREVER | No | ⭐⭐⭐ Hard | Power user |

---

## 🎯 My Recommendation

### For You Right Now:

1. **Try it locally first:**
   ```bash
   docker-compose up -d
   ```
   Test it out, make sure it works for your needs.

2. **For free production:**
   ```bash
   ./deploy-wizard.sh
   # Choose option 2 (Railway)
   ```
   This gives you a real URL, no sleep mode, completely free.

---

## 📁 What's in This Package?

```
var-service/
├── backend/           # FastAPI Python backend
├── frontend/          # React TypeScript frontend
├── docker-compose.yml # One-command deployment
├── deploy-wizard.sh   # Interactive deployment helper
├── DEPLOYMENT_GUIDE.md # Detailed deployment docs
└── PROJECT_OVERVIEW.md # Full project documentation
```

---

## 🔧 Common Commands

### Local Development

```bash
# Start
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down

# Rebuild after code changes
docker-compose up -d --build
```

### Cloud Deployment

```bash
# Using the wizard (easiest)
./deploy-wizard.sh

# Or direct scripts
./scripts/deploy.sh -p railway
./scripts/deploy.sh -p render
./scripts/deploy.sh -p fly
```

---

## 🆘 Need Help?

| Issue | Solution |
|-------|----------|
| Docker not working | Install Docker Desktop from docker.com |
| Port already in use | Change ports in `docker-compose.yml` |
| CORS errors | Update `CORS_ORIGINS` env variable |
| Build fails | Clear cache: `docker system prune -a` |

---

## 🎉 What You Get

After deployment, you'll have:

- **Web Dashboard:** Input portfolio, view VaR results
- **3 VaR Methods:** Historical, Parametric, Monte Carlo
- **Interactive Charts:** Risk contribution, price history
- **PDF Reports:** Professional risk reports
- **API Access:** RESTful API for integrations

**Example API call:**
```bash
curl -X POST http://localhost:8000/api/v1/var/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "tickers": ["0005.HK", "GOLD", "QQQ"],
    "weights": [0.4, 0.3, 0.3],
    "portfolio_value": 1000000,
    "confidence_levels": [0.95, 0.99]
  }'
```

---

## 💰 Total Cost Summary

| Deployment | Monthly Cost | Annual Cost |
|------------|--------------|-------------|
| Local Docker | **$0** | **$0** |
| Railway | **$0** (within free tier) | **$0** |
| Render | **$0** (free tier) | **$0** |
| Fly.io | **$0** (within free tier) | **$0** |
| Oracle Cloud | **$0 FOREVER** | **$0 FOREVER** |

**All options are completely free for personal/small use!**

---

## 🏁 Next Steps

1. **Try local:** `docker-compose up -d`
2. **Test the UI:** http://localhost
3. **Deploy to cloud:** `./deploy-wizard.sh`
4. **Share your URL** with colleagues

---

**Ready to start? Run:**
```bash
cd /mnt/okcomputer/output/var-service
docker-compose up -d
```

Then open http://localhost in your browser! 🚀
