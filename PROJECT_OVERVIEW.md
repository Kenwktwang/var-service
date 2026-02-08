# VaR Calculator Web Service - Complete Project Overview

## What Was Built

A full-stack web-based **Value at Risk (VaR) Calculator** that allows you to analyze portfolio risk through an interactive dashboard. This transforms your existing CLI-based Python tool into a modern web application.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         VaR Calculator Web Service                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────────────┐        ┌─────────────────────────────────────┐ │
│  │   React Frontend    │◄──────►│         FastAPI Backend             │ │
│  │   (TypeScript)      │  HTTP  │         (Python)                    │ │
│  │                     │        │                                     │ │
│  │ • Portfolio Input   │        │ • VaR Calculation Engine            │ │
│  │ • Interactive Charts│        │ • Stock Data Fetcher (yfinance)     │ │
│  │ • Results Dashboard │        │ • PDF/Excel Report Generator        │ │
│  │ • Report Downloads  │        │ • RESTful API                       │ │
│  └─────────────────────┘        └─────────────────────────────────────┘ │
│                                                                          │
│  Technologies: React 18 + FastAPI + yfinance + Recharts + Docker        │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Key Features

### 1. Portfolio Management
- Add stocks by ticker symbol (HK: `0005.HK`, US: `AAPL`, Commodities: `GOLD`)
- Set weights or dollar values for each position
- 4 preset portfolios for quick testing
- Real-time validation

### 2. VaR Calculation Methods
| Method | Description |
|--------|-------------|
| **Historical VaR** | Non-parametric method using historical returns |
| **Parametric VaR** | Variance-covariance method assuming normal distribution |
| **Monte Carlo VaR** | Simulation-based method with 10,000 scenarios |
| **CVaR (ES)** | Conditional VaR / Expected Shortfall for tail risk |

### 3. Risk Analytics
- Portfolio statistics (Sharpe Ratio, Volatility)
- Risk contribution by asset
- Confidence levels: 95% and 99%
- Visual charts for easy interpretation

### 4. Report Generation
- PDF reports with professional formatting
- Excel exports with multiple sheets
- CSV data export

---

## Project Structure

```
var-service/
├── backend/                          # FastAPI Backend
│   ├── app/
│   │   ├── main.py                   # FastAPI entry point
│   │   ├── config.py                 # Configuration
│   │   ├── models/
│   │   │   ├── schemas.py            # Pydantic models
│   │   │   └── portfolio.py          # Portfolio models
│   │   ├── services/
│   │   │   ├── data_fetcher.py       # Stock data fetching
│   │   │   ├── var_engine.py         # VaR calculations
│   │   │   └── report_generator.py   # PDF/Excel generation
│   │   └── routers/
│   │       └── var.py                # API endpoints
│   ├── requirements.txt              # Python dependencies
│   ├── Dockerfile                    # Backend container
│   └── README.md                     # Backend docs
│
├── frontend/                         # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── PortfolioInput.tsx    # Stock input UI
│   │   │   ├── VaRResults.tsx        # Results display
│   │   │   ├── RiskContributionChart.tsx
│   │   │   ├── VaRComparisonChart.tsx
│   │   │   ├── StockPriceChart.tsx
│   │   │   ├── MetricsCard.tsx
│   │   │   └── ReportDownload.tsx
│   │   ├── pages/
│   │   │   └── Dashboard.tsx         # Main dashboard
│   │   ├── services/
│   │   │   └── api.ts                # API client
│   │   ├── types/
│   │   │   └── index.ts              # TypeScript types
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── package.json                  # Node dependencies
│   ├── Dockerfile                    # Frontend container
│   └── README.md                     # Frontend docs
│
├── nginx/
│   └── nginx.conf                    # Production Nginx config
│
├── deploy/                           # Cloud deployment configs
│   ├── render.yaml                   # Render.com
│   ├── railway.yaml                  # Railway.app
│   ├── fly.toml                      # Fly.io
│   └── README.md
│
├── scripts/                          # Deployment scripts
│   ├── build.sh                      # Docker build
│   ├── deploy.sh                     # Cloud deploy
│   └── dev-start.sh                  # Local development
│
├── docker-compose.yml                # Production orchestration
├── docker-compose.override.yml       # Development overrides
├── DEPLOY.md                         # Complete deployment guide
├── README.md                         # Quick start guide
└── PROJECT_OVERVIEW.md               # This file
```

---

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/var/calculate` | POST | Calculate VaR for portfolio |
| `/api/v1/var/stocks/search` | GET | Search stocks by query |
| `/api/v1/var/stocks/price/{ticker}` | GET | Get current stock price |
| `/api/v1/var/stocks/info/{ticker}` | GET | Get stock information |
| `/api/v1/var/reports/pdf` | POST | Generate PDF report |
| `/api/v1/var/reports/excel` | POST | Generate Excel report |
| `/api/v1/var/reports/csv` | POST | Generate CSV report |
| `/api/v1/var/health` | GET | Health check |
| `/api/v1/var/methods` | GET | Get VaR methods info |

---

## Quick Start Guide

### Option 1: Docker (Recommended for Production)

```bash
cd /mnt/okcomputer/output/var-service

# Start with Docker Compose
docker-compose up -d

# Access the application
# Frontend: http://localhost
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Option 2: Local Development

```bash
# Terminal 1 - Backend
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev

# Access:
# Frontend: http://localhost:5173
# Backend: http://localhost:8000
```

### Option 3: Using Scripts

```bash
# Development mode
./scripts/dev-start.sh

# Docker deployment
./scripts/deploy.sh -p docker

# Cloud deployment
./scripts/deploy.sh -p render    # or railway, fly
```

---

## Supported Markets

| Market | Examples | Format |
|--------|----------|--------|
| **Hong Kong Stocks** | HSBC, Tencent, Alibaba | `0005.HK`, `0700.HK`, `9988.HK` |
| **US Stocks** | Apple, Microsoft, QQQ | `AAPL`, `MSFT`, `QQQ` |
| **Commodities** | Gold, Silver | `GOLD`, `SILVER` |

---

## Deployment Options

### 1. Docker (Self-Hosted)
- **Best for**: Full control, on-premise deployment
- **Cost**: Free (your own server)
- **Complexity**: Medium

### 2. Render.com
- **Best for**: Easy deployment, free tier available
- **Cost**: Free tier + paid plans
- **Complexity**: Low
- **Deploy**: `./scripts/deploy.sh -p render`

### 3. Railway.app
- **Best for**: Developer-friendly, generous free tier
- **Cost**: Free tier + usage-based
- **Complexity**: Low
- **Deploy**: `./scripts/deploy.sh -p railway`

### 4. Fly.io
- **Best for**: Global edge deployment
- **Cost**: Free tier + usage-based
- **Complexity**: Low
- **Deploy**: `./scripts/deploy.sh -p fly`

### 5. Vercel + Render (Hybrid)
- **Best for**: Performance (CDN frontend)
- **Cost**: Free tiers available
- **Complexity**: Medium
- **Setup**: Frontend on Vercel, Backend on Render

---

## Environment Variables

### Backend (.env)
```bash
ENVIRONMENT=production
LOG_LEVEL=info
CORS_ORIGINS=https://your-frontend.com
CACHE_TTL=300
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=60
```

### Frontend (.env)
```bash
VITE_API_URL=https://your-backend.com
VITE_APP_VERSION=1.0.0
```

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | React 18 + TypeScript | UI framework |
| **Styling** | Material-UI (MUI) | Component library |
| **Charts** | Recharts | Data visualization |
| **Backend** | FastAPI (Python) | API framework |
| **Data** | yfinance | Stock price data |
| **Math** | NumPy, SciPy, Pandas | VaR calculations |
| **Reports** | ReportLab, OpenPyXL | PDF/Excel generation |
| **Container** | Docker + Docker Compose | Deployment |
| **Proxy** | Nginx | Reverse proxy |

---

## Screenshots (Expected UI)

```
┌────────────────────────────────────────────────────────────────┐
│  VaR Calculator                                    [Dashboard] │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌─────────────────┐  ┌─────────────────┐  ┌────────────────┐ │
│  │ Portfolio Value │  │ Daily VaR (95%) │  │ Sharpe Ratio   │ │
│  │  HKD 531,525    │  │  HKD 5,406      │  │ 0.064          │ │
│  └─────────────────┘  └─────────────────┘  └────────────────┘ │
│                                                                │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │ Portfolio Input                                         │  │
│  │ ┌─────────┬─────────┬─────────┐                        │  │
│  │ │ Ticker  │ Weight  │ Value   │  [+ Add Stock]         │  │
│  │ │ 0005.HK │ 26.32%  │ 139,897 │                        │  │
│  │ │ GOLD    │ 30.34%  │ 161,265 │  [Calculate VaR]       │  │
│  │ │ ...     │ ...     │ ...     │                        │  │
│  │ └─────────┴─────────┴─────────┘                        │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                │
│  ┌─────────────────────┐  ┌───────────────────────────────┐  │
│  │ VaR Results         │  │ Risk Contribution             │  │
│  │                     │  │                               │  │
│  │ 95% Confidence:     │  │    [Pie Chart]                │  │
│  │ ├─ Historical: 5,406│  │                               │  │
│  │ ├─ Parametric: 6,052│  │  • 0005.HK: 0.21%            │  │
│  │ └─ Monte Carlo:6,125│  │  • GOLD: 0.08%               │  │
│  │                     │  │  • ...                        │  │
│  │ 99% Confidence:     │  │                               │  │
│  │ ├─ Historical:10,521│  └───────────────────────────────┘  │
│  │ └─ ...              │                                       │
│  └─────────────────────┘  [Download PDF] [Export Excel]       │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## Development Roadmap

### Phase 1: Core Features (Complete)
- [x] VaR calculation (Historical, Parametric, Monte Carlo)
- [x] Portfolio input UI
- [x] Interactive charts
- [x] PDF/Excel reports
- [x] Docker deployment

### Phase 2: Enhancements (Future)
- [ ] User authentication
- [ ] Portfolio saving/loading
- [ ] Real-time data via WebSockets
- [ ] Backtesting capabilities
- [ ] Stress testing scenarios
- [ ] Options VaR (Greeks)
- [ ] Multi-currency support

---

## Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| CORS errors | Update `CORS_ORIGINS` in backend `.env` |
| Port conflicts | Change ports in `docker-compose.yml` |
| Build failures | Clear Docker cache: `docker system prune -a` |
| API not responding | Check health: `curl http://localhost:8000/health` |

See [DEPLOY.md](DEPLOY.md) for detailed troubleshooting.

---

## License

MIT License - Free to use and modify.

---

## Support

For issues or questions:
1. Check [DEPLOY.md](DEPLOY.md) for deployment help
2. Review backend/frontend README files
3. Check API documentation at `/docs` endpoint

---

**Built with FastAPI + React + Docker**
