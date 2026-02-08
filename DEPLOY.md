# VaR Calculator - Deployment Guide

Complete deployment guide for the VaR (Value at Risk) Calculator web service.

## Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Local Development](#local-development)
- [Docker Deployment](#docker-deployment)
- [Cloud Deployment](#cloud-deployment)
  - [Render.com](#rendercom)
  - [Railway.app](#railwayapp)
  - [Fly.io](#flyio)
  - [Vercel + Render](#vercel--render)
- [Environment Variables](#environment-variables)
- [Troubleshooting](#troubleshooting)

---

## Overview

The VaR Calculator is a full-stack web application with:

- **Backend**: FastAPI (Python) - VaR calculation API
- **Frontend**: React (TypeScript) - Dashboard UI
- **Data**: yfinance for stock data (HK stocks, US stocks, Gold/Silver)

### Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Frontend      │────▶│     Nginx       │────▶│    Backend      │
│   (React)       │     │   (Proxy)       │     │   (FastAPI)     │
│   Port: 80      │     │   Port: 80      │     │   Port: 8000    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                               │                         │
                               │                         ▼
                               │                  ┌─────────────────┐
                               │                  │   yfinance      │
                               │                  │   (Stock Data)  │
                               │                  └─────────────────┘
                               ▼
                        ┌─────────────────┐
                        │  Static Files   │
                        │  (React Build)  │
                        └─────────────────┘
```

---

## Prerequisites

### Required Tools

| Tool | Version | Purpose |
|------|---------|---------|
| Docker | 20.10+ | Containerization |
| Docker Compose | 2.0+ | Multi-container orchestration |
| Python | 3.11+ | Backend development |
| Node.js | 18+ | Frontend development |
| Git | 2.30+ | Version control |

### Optional Tools (for cloud deployment)

| Platform | CLI Tool | Install Command |
|----------|----------|-----------------|
| Render | render | `npm install -g @render/cli` |
| Railway | railway | `npm install -g @railway/cli` |
| Fly.io | flyctl | `curl -L https://fly.io/install.sh \| sh` |
| Vercel | vercel | `npm install -g vercel` |

---

## Local Development

### Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd var-service

# Start development environment
./scripts/dev-start.sh
```

### Manual Setup

#### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start development server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at: http://localhost:8000

#### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at: http://localhost:5173

### Development Scripts

| Script | Description |
|--------|-------------|
| `./scripts/dev-start.sh` | Start both backend and frontend |
| `./scripts/dev-start.sh -m backend` | Start only backend |
| `./scripts/dev-start.sh -m frontend` | Start only frontend |
| `./scripts/dev-start.sh -m docker` | Start with Docker Compose |

---

## Docker Deployment

### Quick Deploy

```bash
# Build and deploy with Docker Compose
./scripts/deploy.sh -p docker
```

### Manual Docker Deployment

```bash
# Build images
./scripts/build.sh -v 1.0.0

# Or build manually
docker-compose build

# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Accessing Services

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost | React Dashboard |
| Backend API | http://localhost:8000 | FastAPI |
| API Docs | http://localhost:8000/docs | Swagger UI |
| Health Check | http://localhost:8000/health | Backend health |

### Docker Compose Configuration

The `docker-compose.yml` includes:

- **Backend service**: FastAPI with health checks
- **Frontend service**: Nginx serving React build
- **Redis** (optional): For caching
- **Shared network**: Internal communication
- **Resource limits**: CPU and memory constraints

---

## Cloud Deployment

### Render.com

#### Using Blueprint (Recommended)

1. Fork/push code to GitHub
2. Connect repository to Render
3. Create `render.yaml` blueprint:

```yaml
# deploy/render.yaml
services:
  - type: web
    name: var-calculator-backend
    runtime: docker
    rootDir: backend
    dockerfilePath: ./Dockerfile
    envVars:
      - key: CORS_ORIGINS
        value: https://your-frontend.onrender.com
```

4. Deploy using the deploy script:

```bash
./scripts/deploy.sh -p render
```

#### Manual Setup

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Create **Web Service** for backend:
   - Runtime: Docker
   - Root Directory: `backend`
   - Dockerfile Path: `./Dockerfile`
3. Create **Web Service** for frontend:
   - Runtime: Docker
   - Root Directory: `frontend`
   - Dockerfile Path: `./Dockerfile`
   - Environment Variable: `VITE_API_URL=<backend-url>`

### Railway.app

#### Using Configuration File

```bash
# Login to Railway
railway login

# Link project
railway link

# Deploy
./scripts/deploy.sh -p railway
```

#### Manual Setup

1. Go to [Railway Dashboard](https://railway.app/dashboard)
2. Create new project
3. Deploy from GitHub repo
4. Configure environment variables in Railway dashboard

### Fly.io

#### Setup

```bash
# Install Fly CLI
curl -L https://fly.io/install.sh | sh

# Login
flyctl auth login

# Create app (first time only)
flyctl apps create var-calculator

# Deploy
./scripts/deploy.sh -p fly
```

#### Configuration

The `deploy/fly.toml` includes:

- Auto-scaling configuration
- Health checks
- Resource allocation
- Environment variables

### Vercel + Render

This setup deploys:
- **Frontend**: Vercel (serverless, CDN-optimized)
- **Backend**: Render (persistent, API hosting)

#### Deploy Frontend to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd frontend
vercel --prod
```

#### Deploy Backend to Render

1. Create Web Service on Render
2. Set environment variable:
   ```
   CORS_ORIGINS=https://your-vercel-app.vercel.app
   ```
3. Deploy

#### Update Frontend API URL

```bash
# In Vercel dashboard, set environment variable:
VITE_API_URL=https://your-render-backend.onrender.com
```

---

## Environment Variables

### Backend Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `ENVIRONMENT` | No | `production` | Environment mode |
| `LOG_LEVEL` | No | `info` | Logging level |
| `CORS_ORIGINS` | Yes | - | Allowed CORS origins |
| `CACHE_TTL` | No | `300` | Cache TTL in seconds |
| `RATE_LIMIT_REQUESTS` | No | `100` | Rate limit per window |
| `RATE_LIMIT_WINDOW` | No | `60` | Rate limit window (seconds) |
| `REDIS_URL` | No | - | Redis connection URL |

### Frontend Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `VITE_API_URL` | Yes | - | Backend API URL |
| `VITE_APP_VERSION` | No | `1.0.0` | App version |
| `NODE_ENV` | No | `production` | Node environment |

### Setting Environment Variables

#### Local Development

Create `.env` files:

```bash
# backend/.env
ENVIRONMENT=development
LOG_LEVEL=debug
CORS_ORIGINS=http://localhost:5173

# frontend/.env
VITE_API_URL=http://localhost:8000
```

#### Docker Compose

```yaml
environment:
  - ENVIRONMENT=production
  - CORS_ORIGINS=https://your-domain.com
```

#### Cloud Platforms

- **Render**: Dashboard → Environment → Add Variable
- **Railway**: Dashboard → Variables → New Variable
- **Fly.io**: `flyctl secrets set KEY=value`
- **Vercel**: Dashboard → Settings → Environment Variables

---

## Troubleshooting

### Common Issues

#### 1. CORS Errors

**Problem**: Frontend cannot connect to backend

**Solution**: Update `CORS_ORIGINS` to include frontend URL:

```bash
# Backend environment variable
CORS_ORIGINS=https://your-frontend.com,https://your-frontend.vercel.app
```

#### 2. Docker Build Fails

**Problem**: Build process fails

**Solution**:
```bash
# Clear Docker cache
docker system prune -a

# Rebuild without cache
docker-compose build --no-cache
```

#### 3. Port Already in Use

**Problem**: Port 8000 or 80 is already in use

**Solution**:
```bash
# Find and kill process
lsof -ti:8000 | xargs kill -9

# Or use different ports
docker-compose -p 8080:8000 up
```

#### 4. Health Check Fails

**Problem**: Container keeps restarting

**Solution**:
```bash
# Check logs
docker-compose logs backend

# Verify health endpoint
curl http://localhost:8000/health
```

#### 5. Frontend Build Issues

**Problem**: Frontend build fails or shows blank page

**Solution**:
```bash
# Clear node_modules and rebuild
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Debug Mode

Enable debug logging:

```bash
# Backend
LOG_LEVEL=debug uvicorn main:app --reload

# Docker
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up
```

### Getting Help

1. Check application logs: `docker-compose logs -f`
2. Verify health endpoints: `curl http://localhost:8000/health`
3. Review environment variables
4. Check cloud platform deployment logs

---

## Production Checklist

Before deploying to production:

- [ ] Set strong CORS origins (not `*`)
- [ ] Configure rate limiting
- [ ] Enable HTTPS/TLS
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy
- [ ] Review resource limits
- [ ] Test health check endpoints
- [ ] Set up alerts for failures

---

## Additional Resources

- [FastAPI Deployment](https://fastapi.tiangolo.com/deployment/)
- [Docker Documentation](https://docs.docker.com/)
- [Render Documentation](https://render.com/docs)
- [Railway Documentation](https://docs.railway.app/)
- [Fly.io Documentation](https://fly.io/docs/)
- [Vercel Documentation](https://vercel.com/docs)
