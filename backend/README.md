# VaR Calculator API

A comprehensive FastAPI backend for calculating Value at Risk (VaR) using multiple methodologies. This service provides financial risk analysis for portfolios containing US stocks, HK stocks, and commodities.

## Features

- **Three VaR Calculation Methods**:
  - Historical VaR (non-parametric)
  - Parametric VaR (variance-covariance)
  - Monte Carlo VaR (simulation-based)

- **Additional Risk Metrics**:
  - CVaR/ES (Conditional VaR / Expected Shortfall)
  - Risk Contribution Analysis (Marginal & Component VaR)
  - Portfolio Statistics (Sharpe Ratio, Max Drawdown)

- **Supported Markets**:
  - US Stocks (AAPL, MSFT, QQQ, etc.)
  - HK Stocks (0005.HK, 0700.HK, etc.)
  - Commodities (GOLD, SILVER, OIL futures)

- **Report Generation**:
  - PDF reports with tables and analysis
  - Excel reports with multiple sheets
  - CSV exports for data analysis

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application entry point
│   ├── config.py            # Configuration settings
│   ├── models/
│   │   ├── __init__.py
│   │   ├── schemas.py       # Pydantic request/response models
│   │   └── portfolio.py     # Portfolio data models
│   ├── services/
│   │   ├── __init__.py
│   │   ├── data_fetcher.py  # Stock data fetching (yfinance)
│   │   ├── var_engine.py    # VaR calculation engine
│   │   └── report_generator.py  # PDF/Excel report generation
│   └── routers/
│       ├── __init__.py
│       └── var.py           # API endpoints
├── requirements.txt
└── README.md
```

## Installation

1. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

## Running the Server

### Development Mode
```bash
uvicorn app.main:app --reload
```

### Production Mode
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

### Using Python directly
```bash
python -m app.main
```

The API will be available at `http://localhost:8000`

- API Documentation: `http://localhost:8000/docs`
- Alternative Docs: `http://localhost:8000/redoc`

## API Endpoints

### VaR Calculation

#### POST `/api/v1/var/calculate`
Calculate VaR for a portfolio.

**Request Body:**
```json
{
  "tickers": ["AAPL", "MSFT", "GOOGL"],
  "weights": [0.4, 0.3, 0.3],
  "portfolio_value": 100000,
  "confidence_levels": [0.90, 0.95, 0.99],
  "period": "1y",
  "time_horizon": 1
}
```

**Response:**
```json
{
  "success": true,
  "portfolio_request": { ... },
  "var_metrics": [
    {
      "confidence_level": 0.95,
      "historical_var": 3250.50,
      "parametric_var": 3100.25,
      "monte_carlo_var": 3180.75,
      "historical_cvar": 4200.00,
      "parametric_cvar": 3950.50,
      "monte_carlo_cvar": 4080.25
    }
  ],
  "portfolio_stats": {
    "portfolio_value": 100000,
    "expected_return": 12.5,
    "volatility": 18.3,
    "sharpe_ratio": 0.68,
    "var_95": 3250.50,
    "var_99": 4850.75
  },
  "risk_contributions": [
    {
      "ticker": "AAPL",
      "weight": 0.4,
      "position_value": 40000,
      "component_var": 1400.50,
      "contribution_percent": 43.1
    }
  ],
  "charts_data": { ... },
  "calculation_time_ms": 1250
}
```

### Stock Data

#### GET `/api/v1/var/stocks/search?q={query}&limit=10`
Search for stocks by ticker or name.

**Response:**
```json
[
  {
    "ticker": "AAPL",
    "name": "Apple Inc.",
    "market": "US",
    "currency": "USD",
    "sector": "Technology"
  }
]
```

#### GET `/api/v1/var/stocks/price/{ticker}`
Get current stock price.

**Response:**
```json
{
  "ticker": "AAPL",
  "current_price": 195.50,
  "previous_close": 192.30,
  "change_percent": 1.66,
  "currency": "USD",
  "last_updated": "2024-01-15T10:30:00"
}
```

### Reports

#### POST `/api/v1/var/reports/pdf`
Generate PDF report for VaR results.

**Request Body:**
```json
{
  "portfolio_request": { ... },
  "var_response": { ... },
  "custom_title": "My Portfolio VaR Report"
}
```

Returns: PDF file download

#### POST `/api/v1/var/reports/excel`
Generate Excel report for VaR results.

Returns: Excel file download

### Utilities

#### GET `/api/v1/var/health`
Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "timestamp": "2024-01-15T10:30:00",
  "uptime_seconds": 3600
}
```

#### GET `/api/v1/var/methods`
Get available VaR calculation methods with descriptions.

#### POST `/api/v1/var/validate-portfolio`
Validate portfolio configuration without full calculation.

## Ticker Formats

### US Stocks
- Standard tickers: `AAPL`, `MSFT`, `GOOGL`, `QQQ`, `SPY`

### HK Stocks
- 4-digit codes: `0005` (automatically converted to `0005.HK`)
- With suffix: `0005.HK`, `0700.HK`, `2318.HK`

### Commodities
- `GOLD` - Gold Futures (GC=F)
- `SILVER` - Silver Futures (SI=F)
- `OIL` - Crude Oil Futures (CL=F)
- `NATURAL_GAS` - Natural Gas Futures (NG=F)

## Configuration

Environment variables (create `.env` file):

```env
# API Settings
DEBUG=false
LOG_LEVEL=INFO

# CORS
CORS_ORIGINS=["*"]

# VaR Settings
DEFAULT_CONFIDENCE_LEVELS=[0.90, 0.95, 0.99]
MONTE_CARLO_SIMULATIONS=100000
RISK_FREE_RATE=0.02
```

## VaR Calculation Methods

### Historical VaR
Uses the actual historical returns distribution to estimate potential losses.
- **Pros**: No distributional assumptions, captures fat tails
- **Cons**: Requires sufficient historical data

### Parametric VaR
Assumes returns follow a normal distribution.
- **Pros**: Computationally efficient, works with limited data
- **Cons**: May underestimate tail risk

### Monte Carlo VaR
Uses simulation to generate thousands of possible outcomes.
- **Pros**: Flexible for complex portfolios
- **Cons**: Computationally intensive

## Example Usage

### Python Client
```python
import requests

# Calculate VaR
response = requests.post(
    "http://localhost:8000/api/v1/var/calculate",
    json={
        "tickers": ["AAPL", "MSFT"],
        "weights": [0.5, 0.5],
        "portfolio_value": 100000,
        "confidence_levels": [0.95, 0.99],
        "period": "1y"
    }
)

result = response.json()
print(f"VaR (95%): ${result['var_metrics'][0]['historical_var']}")
```

### cURL
```bash
# Calculate VaR
curl -X POST "http://localhost:8000/api/v1/var/calculate" \
  -H "Content-Type: application/json" \
  -d '{
    "tickers": ["AAPL", "MSFT"],
    "weights": [0.5, 0.5],
    "portfolio_value": 100000,
    "confidence_levels": [0.95]
  }'

# Search stocks
curl "http://localhost:8000/api/v1/var/stocks/search?q=AAPL"

# Get stock price
curl "http://localhost:8000/api/v1/var/stocks/price/AAPL"

# Health check
curl "http://localhost:8000/api/v1/var/health"
```

## Error Handling

The API returns appropriate HTTP status codes:

- `200` - Success
- `400` - Bad Request (invalid parameters)
- `404` - Not Found (stock not found)
- `422` - Validation Error
- `500` - Internal Server Error

Error response format:
```json
{
  "success": false,
  "error_code": "INVALID_TICKER",
  "message": "Failed to fetch data for ticker: INVALID",
  "timestamp": "2024-01-15T10:30:00"
}
```

## Performance Considerations

- VaR calculations are CPU-intensive, especially Monte Carlo
- Historical data is cached for 5 minutes
- Consider increasing workers for production use
- Monte Carlo simulations default to 100,000 (adjustable)

## Development

### Running Tests
```bash
pytest
```

### Code Style
```bash
# Format with black
black app/

# Lint with flake8
flake8 app/
```

## License

MIT License

## Contributing

Contributions are welcome! Please submit pull requests or open issues for bugs and feature requests.
