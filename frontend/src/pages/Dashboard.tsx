/**
 * Dashboard Page
 * Main page for VaR Calculator application
 * Combines all components and manages global state
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  AppBar,
  Toolbar,
  CssBaseline,
  ThemeProvider,
  createTheme,
  Alert,
  Snackbar,
  Fab,
  Zoom,
} from '@mui/material';
import {
  Analytics as AnalyticsIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
} from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Components
import PortfolioInput from '../components/PortfolioInput';
import VaRResults from '../components/VaRResults';
import MetricsCard from '../components/MetricsCard';
import RiskContributionChart from '../components/RiskContributionChart';
import VaRComparisonChart from '../components/VaRComparisonChart';
import StockPriceChart from '../components/StockPriceChart';
import ReportDownload from '../components/ReportDownload';

// Services
import { calculateVaR, healthCheck } from '../services/api';

// Types
import { PortfolioItem, VaRResponse, PortfolioStats } from '../types';

// Custom dark theme for financial dashboard
const theme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0a1929',
      paper: '#1e3a5f',
    },
    primary: {
      main: '#4fc3f7',
      light: '#80d6ff',
      dark: '#0288d1',
    },
    secondary: {
      main: '#66bb6a',
    },
    error: {
      main: '#ef5350',
    },
    warning: {
      main: '#ffa726',
    },
    success: {
      main: '#66bb6a',
    },
    text: {
      primary: '#ffffff',
      secondary: 'rgba(255, 255, 255, 0.7)',
    },
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h4: {
      fontWeight: 700,
    },
    h6: {
      fontWeight: 600,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#0a1929',
          color: '#ffffff',
        },
      },
    },
  },
});

// Initial portfolio state
const INITIAL_PORTFOLIO: PortfolioItem[] = [
  { ticker: 'AAPL', weight: 0.25, value: 25000 },
  { ticker: 'MSFT', weight: 0.25, value: 25000 },
  { ticker: 'GOOGL', weight: 0.25, value: 25000 },
  { ticker: 'AMZN', weight: 0.25, value: 25000 },
];

const Dashboard: React.FC = () => {
  // State
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(INITIAL_PORTFOLIO);
  const [portfolioValue, setPortfolioValue] = useState<number>(100000);
  const [varData, setVarData] = useState<VaRResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Check API health on mount
  useEffect(() => {
    const checkHealth = async () => {
      const isHealthy = await healthCheck();
      setApiStatus(isHealthy ? 'online' : 'offline');
      if (!isHealthy) {
        toast.warning('API server is offline. Some features may not work.', {
          position: 'top-right',
          autoClose: 5000,
        });
      }
    };
    checkHealth();
  }, []);

  // Handle scroll for back-to-top button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll to top
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle VaR calculation
  const handleCalculateVaR = useCallback(async () => {
    if (portfolio.length === 0) {
      toast.error('Please add at least one stock to your portfolio');
      return;
    }

    // Validate weights sum to approximately 1
    const totalWeight = portfolio.reduce((sum, item) => sum + item.weight, 0);
    if (Math.abs(totalWeight - 1) > 0.05) {
      toast.warning('Portfolio weights do not sum to 100%. Results may be inaccurate.');
    }

    setIsLoading(true);
    toast.info('Calculating VaR... This may take a moment.', {
      autoClose: 2000,
    });

    try {
      const tickers = portfolio.map((item) => item.ticker);
      const weights = portfolio.map((item) => item.weight);

      const response = await calculateVaR({
        tickers,
        weights,
        portfolio_value: portfolioValue,
        confidence_levels: [0.95, 0.99],
        period: '1y',
      });

      setVarData(response);
      toast.success('VaR calculation completed successfully!', {
        autoClose: 3000,
      });
    } catch (error: any) {
      console.error('VaR calculation error:', error);
      const errorMessage = error.response?.data?.error || 'Failed to calculate VaR. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [portfolio, portfolioValue]);

  // Get portfolio stats from VaR data
  const portfolioStats: PortfolioStats | null = varData?.portfolio_stats || null;

  // Get 95% VaR for display
  const var95 = varData?.var_metrics?.['0.95'];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      
      {/* Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />

      {/* Header */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: 'linear-gradient(90deg, #0d2137 0%, #1e3a5f 100%)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <Toolbar>
          <AnalyticsIcon sx={{ mr: 2, color: '#4fc3f7' }} />
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
            VaR Calculator
          </Typography>
          <Box display="flex" alignItems="center" gap={2}>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
              API Status:
            </Typography>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor:
                  apiStatus === 'online'
                    ? '#66bb6a'
                    : apiStatus === 'offline'
                    ? '#ef5350'
                    : '#ffa726',
                animation: apiStatus === 'checking' ? 'pulse 1.5s infinite' : 'none',
                '@keyframes pulse': {
                  '0%': { opacity: 1 },
                  '50%': { opacity: 0.5 },
                  '100%': { opacity: 1 },
                },
              }}
            />
          </Box>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Page Title */}
        <Box mb={4}>
          <Typography
            variant="h4"
            sx={{
              color: '#fff',
              fontWeight: 700,
              mb: 1,
            }}
          >
            Value at Risk Calculator
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            Analyze portfolio risk using Historical, Parametric, and Monte Carlo VaR methods
          </Typography>
        </Box>

        {/* Portfolio Input Section */}
        <Box mb={4}>
          <PortfolioInput
            portfolio={portfolio}
            onPortfolioChange={setPortfolio}
            portfolioValue={portfolioValue}
            onPortfolioValueChange={setPortfolioValue}
            onCalculate={handleCalculateVaR}
            isLoading={isLoading}
          />
        </Box>

        {/* Key Metrics Cards */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} sm={6} md={3}>
            <MetricsCard
              title="Portfolio Value"
              value={portfolioValue}
              subtitle="Total invested"
              color="primary"
              isLoading={isLoading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <MetricsCard
              title="Daily Volatility"
              value={portfolioStats?.daily_volatility || 0}
              subtitle={portfolioStats ? `${(portfolioStats.daily_volatility * 100).toFixed(2)}%` : '-'}
              trend="neutral"
              color="warning"
              isLoading={isLoading && !portfolioStats}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <MetricsCard
              title="VaR (95%)"
              value={var95 ? Math.abs(var95.historical_var) : 0}
              subtitle={var95 ? `Max daily loss at 95% confidence` : 'Calculate to see'}
              trend="down"
              color="error"
              isLoading={isLoading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <MetricsCard
              title="Sharpe Ratio"
              value={portfolioStats?.sharpe_ratio?.toFixed(2) || '-'}
              subtitle={portfolioStats ? 'Risk-adjusted return' : 'Calculate to see'}
              trend={portfolioStats && portfolioStats.sharpe_ratio > 1 ? 'up' : 'neutral'}
              color="success"
              isLoading={isLoading && !portfolioStats}
            />
          </Grid>
        </Grid>

        {/* VaR Results Table */}
        <Box mb={4}>
          <VaRResults varData={varData} isLoading={isLoading} />
        </Box>

        {/* Charts Row */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} lg={6}>
            <RiskContributionChart riskContribution={varData?.risk_contribution || {}} />
          </Grid>
          <Grid item xs={12} lg={6}>
            <VaRComparisonChart varMetrics={varData?.var_metrics || {}} />
          </Grid>
        </Grid>

        {/* Price Chart and Reports Row */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} lg={8}>
            <StockPriceChart
              historicalPrices={varData?.historical_prices || {}}
              tickers={varData?.valid_tickers || []}
            />
          </Grid>
          <Grid item xs={12} lg={4}>
            <ReportDownload
              varData={varData}
              portfolio={portfolio}
              portfolioValue={portfolioValue}
            />
          </Grid>
        </Grid>

        {/* Footer */}
        <Box
          mt={6}
          pt={3}
          borderTop="1px solid rgba(255,255,255,0.1)"
          textAlign="center"
        >
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
            VaR Calculator - Financial Risk Analysis Tool
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', display: 'block', mt: 0.5 }}>
            Data provided for informational purposes only. Not financial advice.
          </Typography>
        </Box>
      </Container>

      {/* Scroll to Top Button */}
      <Zoom in={showScrollTop}>
        <Fab
          color="primary"
          size="small"
          onClick={scrollToTop}
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            backgroundColor: '#4fc3f7',
            '&:hover': {
              backgroundColor: '#29b6f6',
            },
          }}
        >
          <KeyboardArrowUpIcon />
        </Fab>
      </Zoom>
    </ThemeProvider>
  );
};

export default Dashboard;
