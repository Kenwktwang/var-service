/**
 * TypeScript interfaces for VaR Calculator Frontend
 * Defines all data structures used throughout the application
 */

// ============================================================================
// Portfolio & Request Types
// ============================================================================

/**
 * Portfolio item representing a single stock holding
 */
export interface PortfolioItem {
  ticker: string;
  weight: number;
  value: number;
}

/**
 * Request payload for VaR calculation API
 */
export interface PortfolioRequest {
  tickers: string[];
  weights: number[];
  portfolio_value: number;
  confidence_levels: number[];
  period: string;
}

// ============================================================================
// VaR Response Types
// ============================================================================

/**
 * VaR metrics for a single confidence level
 * Contains results from all three calculation methods
 */
export interface VaRMetrics {
  historical_var: number;
  historical_cvar: number;
  parametric_var: number;
  parametric_cvar: number;
  monte_carlo_var: number;
  monte_carlo_cvar: number;
}

/**
 * Portfolio statistics returned from API
 */
export interface PortfolioStats {
  total_value: number;
  daily_volatility: number;
  annualized_volatility: number;
  sharpe_ratio: number;
  expected_return: number;
  beta: number;
}

/**
 * Historical price data point
 */
export interface PriceDataPoint {
  date: string;
  price: number;
  ticker: string;
}

/**
 * Complete VaR calculation response from API
 */
export interface VaRResponse {
  var_metrics: Record<string, VaRMetrics>;
  portfolio_stats: PortfolioStats;
  risk_contribution: Record<string, number>;
  valid_tickers: string[];
  invalid_tickers?: string[];
  historical_prices?: Record<string, PriceDataPoint[]>;
}

// ============================================================================
// Component Props Types
// ============================================================================

/**
 * Props for PortfolioInput component
 */
export interface PortfolioInputProps {
  portfolio: PortfolioItem[];
  onPortfolioChange: (portfolio: PortfolioItem[]) => void;
  portfolioValue: number;
  onPortfolioValueChange: (value: number) => void;
  onCalculate: () => void;
  isLoading: boolean;
}

/**
 * Props for VaRResults component
 */
export interface VaRResultsProps {
  varData: VaRResponse | null;
  isLoading: boolean;
}

/**
 * Props for chart components
 */
export interface RiskContributionChartProps {
  riskContribution: Record<string, number>;
}

export interface VaRComparisonChartProps {
  varMetrics: Record<string, VaRMetrics>;
}

export interface StockPriceChartProps {
  historicalPrices: Record<string, PriceDataPoint[]>;
  tickers: string[];
}

/**
 * Props for MetricsCard component
 */
export interface MetricsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon?: React.ReactNode;
  color?: 'primary' | 'success' | 'warning' | 'error' | 'info';
}

/**
 * Props for ReportDownload component
 */
export interface ReportDownloadProps {
  varData: VaRResponse | null;
  portfolio: PortfolioItem[];
  portfolioValue: number;
}

// ============================================================================
// UI State Types
// ============================================================================

/**
 * Application state for loading and error handling
 */
export interface AppState {
  isLoading: boolean;
  error: string | null;
  successMessage: string | null;
}

/**
 * Notification type for toast messages
 */
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

// ============================================================================
// Preset Portfolio Types
// ============================================================================

/**
 * Predefined portfolio configuration
 */
export interface PresetPortfolio {
  name: string;
  description: string;
  items: PortfolioItem[];
  portfolioValue: number;
}

// ============================================================================
// API Response Types
// ============================================================================

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

/**
 * API error response
 */
export interface ApiError {
  error: string;
  details?: string;
  status: number;
}

// ============================================================================
// Chart Data Types
// ============================================================================

/**
 * Data structure for Recharts pie chart
 */
export interface PieChartData {
  name: string;
  value: number;
  color?: string;
}

/**
 * Data structure for Recharts bar/line chart
 */
export interface ChartDataPoint {
  name: string;
  [key: string]: string | number;
}

/**
 * VaR method comparison data point
 */
export interface VaRMethodComparison {
  confidence: string;
  historical: number;
  parametric: number;
  monteCarlo: number;
}
