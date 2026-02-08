# VaR Calculator - Deployment Package

Production-ready Docker and deployment configurations for the VaR (Value at Risk) Calculator web service.

## What's Included

```
var-service/
├── backend/
│   ├── Dockerfile          # Multi-stage Python/FastAPI build
│   ├── .dockerignore       # Docker build exclusions
│   └── .env.example        # Backend environment template
├── frontend/
│   ├── Dockerfile          # Multi-stage React/Nginx build
│   ├── .dockerignore       # Docker build exclusions
│   └── .env.example        # Frontend environment template
├── nginx/
│   └── nginx.conf          # Production Nginx configuration
├── deploy/
│   ├── render.yaml         # Render.com deployment
│   ├── railway.yaml        # Railway.app deployment
│   ├── fly.toml            # Fly.io deployment
│   └── README.md           # Cloud deployment guide
├── scripts/
│   ├── build.sh            # Docker build script
│   ├── deploy.sh           # Cloud deployment script
│   └── dev-start.sh        # Local development script
├── docker-compose.yml      # Production orchestration
├── docker-compose.override.yml  # Development overrides
├── DEPLOY.md               # Complete deployment guide
└── README.md               # This file
```

## Quick Start

### Local Development

```bash
# Start both backend and frontend
./scripts/dev-start.sh

# Or start with Docker
./scripts/dev-start.sh -m docker
```

### Docker Deployment

```bash
# Build and deploy
./scripts/deploy.sh -p docker

# Or manually
docker-compose up -d
```

### Cloud Deployment

```bash
# Deploy to Render
./scripts/deploy.sh -p render

# Deploy to Railway
./scripts/deploy.sh -p railway

# Deploy to Fly.io
./scripts/deploy.sh -p fly
```

## Documentation

- **[DEPLOY.md](DEPLOY.md)** - Complete deployment guide with troubleshooting
- **[deploy/README.md](deploy/README.md)** - Cloud platform-specific notes

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Docker Network                        │
│  ┌──────────────┐         ┌──────────────┐                  │
│  │   Frontend   │◄───────►│    Nginx     │                  │
│  │   (React)    │  :80    │   (Proxy)    │                  │
│  └──────────────┘         └──────┬───────┘                  │
│                                  │                          │
│                         ┌────────▼───────┐                  │
│                         │    Backend     │                  │
│                         │   (FastAPI)    │                  │
│                         │    :8000       │                  │
│                         └────────┬───────┘                  │
│                                  │                          │
│                         ┌────────▼───────┐                  │
│                         │   yfinance     │                  │
│                         │  (Stock Data)  │                  │
│                         └────────────────┘                  │
└─────────────────────────────────────────────────────────────┘
```

## Environment Setup

1. Copy environment templates:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

2. Edit `.env` files with your configuration

3. See [DEPLOY.md](DEPLOY.md#environment-variables) for variable descriptions

## Requirements

- Docker 20.10+
- Docker Compose 2.0+
- Python 3.11+ (for local development)
- Node.js 18+ (for local development)

## License

MIT License - See LICENSE file for details
