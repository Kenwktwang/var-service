# VaR Calculator Frontend

A modern React + TypeScript frontend for the Value at Risk (VaR) Calculator web service. This application provides a comprehensive financial risk analysis dashboard with interactive charts, real-time calculations, and report generation capabilities.

![VaR Calculator Dashboard](https://via.placeholder.com/800x400?text=VaR+Calculator+Dashboard)

## Features

### Portfolio Management
- **Stock Input**: Add/remove stock tickers (US: AAPL, HK: 0005.HK, Commodities: GOLD)
- **Weight/Value Management**: Configure portfolio using weights or dollar values
- **Preset Portfolios**: Quick-load common portfolios (Tech Giants, HK Blue Chips, Diversified, Commodities)
- **Validation**: Real-time weight validation and duplicate detection

### VaR Calculation
- **Multiple Methods**: Historical, Parametric, and Monte Carlo VaR
- **Confidence Levels**: Calculate at 95% and 99% confidence levels
- **CVaR/Expected Shortfall**: Conditional VaR for tail risk analysis
- **Real-time Results**: Instant calculation with loading states

### Interactive Charts
- **Risk Contribution**: Pie/bar chart showing risk contribution by asset
- **VaR Comparison**: Compare VaR methods across confidence levels
- **Historical Prices**: Line chart with normalized view option
- **Portfolio Allocation**: Visual representation of holdings

### Key Metrics
- Portfolio Value
- Daily/Annualized Volatility
- VaR at 95% and 99% confidence
- Sharpe Ratio
- Risk-adjusted returns

### Report Generation
- **PDF Reports**: Formatted reports with charts and analysis
- **Excel Export**: Raw data for further analysis
- **Timestamped Downloads**: Automatic filename generation

## Tech Stack

- **Framework**: React 18 with TypeScript
- **UI Library**: Material-UI (MUI) v5
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Notifications**: React-Toastify
- **Build Tool**: Create React App

## Project Structure

```
frontend/
├── public/
│   └── index.html              # HTML template
├── src/
│   ├── components/             # React components
│   │   ├── PortfolioInput.tsx      # Stock ticker input with weights
│   │   ├── VaRResults.tsx          # Display VaR calculation results
│   │   ├── RiskContributionChart.tsx  # Pie/bar chart for risk contribution
│   │   ├── VaRComparisonChart.tsx     # Compare VaR methods
│   │   ├── StockPriceChart.tsx        # Historical price chart
│   │   ├── MetricsCard.tsx            # Display key metrics
│   │   └── ReportDownload.tsx         # PDF/Excel download buttons
│   ├── pages/
│   │   └── Dashboard.tsx       # Main dashboard page
│   ├── services/
│   │   └── api.ts              # API client functions
│   ├── types/
│   │   └── index.ts            # TypeScript interfaces
│   ├── App.tsx                 # Root component
│   ├── App.css                 # Global styles
│   └── index.tsx               # Entry point
├── package.json                # Dependencies
├── tsconfig.json               # TypeScript configuration
└── README.md                   # Documentation
```

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn
- Backend API running (see main project README)

### Installation

1. Navigate to the frontend directory:
```bash
cd /mnt/okcomputer/output/var-service/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Configure API endpoint (optional):
```bash
# Create .env file
echo "REACT_APP_API_URL=http://localhost:8000/api/v1" > .env
```

4. Start development server:
```bash
npm start
```

The application will open at `http://localhost:3000`.

### Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build/` directory.

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_API_URL` | Backend API base URL | `http://localhost:8000/api/v1` |
| `REACT_APP_ENV` | Environment name | `development` |

### API Endpoints

The frontend expects the following API endpoints:

- `POST /api/v1/var/calculate` - Calculate VaR
- `GET /api/v1/stocks/{ticker}/prices` - Get historical prices
- `POST /api/v1/stocks/validate` - Validate tickers
- `POST /api/v1/reports/pdf` - Generate PDF report
- `POST /api/v1/reports/excel` - Generate Excel report
- `GET /api/v1/health` - Health check

## Usage Guide

### 1. Configure Portfolio

1. Enter your total portfolio value
2. Add stocks using the input form:
   - Enter ticker symbol (e.g., AAPL, 0005.HK)
   - Set weight (0-1) or dollar value
   - Click "Add"
3. Or use preset portfolios for quick setup

### 2. Calculate VaR

1. Click the "Calculate VaR" button
2. Wait for calculation to complete
3. View results in the VaR Results table

### 3. Analyze Results

- **VaR Table**: Compare Historical, Parametric, and Monte Carlo methods
- **Risk Contribution**: See which assets contribute most to risk
- **Charts**: Visualize risk distribution and price history
- **Metrics Cards**: Key portfolio statistics at a glance

### 4. Export Reports

1. Click "Download PDF Report" for formatted report
2. Click "Download Excel Report" for raw data
3. Files are automatically timestamped

## Component Documentation

### PortfolioInput

Props:
- `portfolio: PortfolioItem[]` - Current portfolio state
- `onPortfolioChange: (portfolio: PortfolioItem[]) => void` - Portfolio update handler
- `portfolioValue: number` - Total portfolio value
- `onPortfolioValueChange: (value: number) => void` - Value change handler
- `onCalculate: () => void` - Calculate button handler
- `isLoading: boolean` - Loading state

### VaRResults

Props:
- `varData: VaRResponse | null` - VaR calculation results
- `isLoading: boolean` - Loading state

### Charts

All chart components accept data props and render interactive visualizations:
- `RiskContributionChart`: `riskContribution: Record<string, number>`
- `VaRComparisonChart`: `varMetrics: Record<string, VaRMetrics>`
- `StockPriceChart`: `historicalPrices: Record<string, PriceDataPoint[]>`, `tickers: string[]`

## TypeScript Interfaces

```typescript
interface PortfolioItem {
  ticker: string;
  weight: number;
  value: number;
}

interface PortfolioRequest {
  tickers: string[];
  weights: number[];
  portfolio_value: number;
  confidence_levels: number[];
  period: string;
}

interface VaRMetrics {
  historical_var: number;
  historical_cvar: number;
  parametric_var: number;
  parametric_cvar: number;
  monte_carlo_var: number;
  monte_carlo_cvar: number;
}

interface VaRResponse {
  var_metrics: Record<string, VaRMetrics>;
  portfolio_stats: PortfolioStats;
  risk_contribution: Record<string, number>;
  valid_tickers: string[];
}
```

## Styling

The application uses a custom dark theme with:
- Primary color: `#4fc3f7` (Light Blue)
- Background: `#0a1929` (Dark Navy)
- Success: `#66bb6a` (Green)
- Warning: `#ffa726` (Orange)
- Error: `#ef5350` (Red)

Styles are defined in:
- Material-UI theme configuration (Dashboard.tsx)
- Global CSS (App.css)
- Component-level sx props

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Development

### Code Style

- TypeScript strict mode enabled
- Functional components with hooks
- Props destructuring
- JSDoc comments for complex functions

### Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage
```

### Linting

```bash
# Run ESLint
npm run lint

# Fix linting issues
npm run lint:fix
```

## Troubleshooting

### Common Issues

1. **API Connection Error**
   - Verify backend is running
   - Check `REACT_APP_API_URL` environment variable
   - Check browser console for CORS errors

2. **VaR Calculation Fails**
   - Ensure portfolio weights sum to ~100%
   - Verify ticker symbols are valid
   - Check that portfolio value > 0

3. **Charts Not Displaying**
   - Verify Recharts is installed: `npm list recharts`
   - Check browser console for errors
   - Ensure data is properly formatted

### Debug Mode

Enable React Developer Tools for debugging:
```bash
npm start
# Then open browser DevTools > Components
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is part of the VaR Calculator application. See main project license.

## Support

For issues and questions:
- Check the troubleshooting section
- Review API documentation
- Open an issue in the project repository

---

**Note**: This application is for educational and informational purposes only. It does not constitute financial advice. Always consult with a qualified financial advisor before making investment decisions.
