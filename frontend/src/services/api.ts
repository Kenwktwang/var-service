/**
 * API Service Layer
 * Handles all HTTP requests to the VaR Calculator backend
 */

import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios';
import {
  PortfolioRequest,
  VaRResponse,
  ApiResponse,
  ApiError,
  PriceDataPoint
} from '../types';

// ============================================================================
// Axios Configuration
// ============================================================================

/**
 * Base URL for API requests
 * Change this to match your backend deployment
 */
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1';

/**
 * Create axios instance with default configuration
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 second timeout for VaR calculations
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// ============================================================================
// Request Interceptors
// ============================================================================

apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log requests in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, config.data);
    }
    
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// ============================================================================
// Response Interceptors
// ============================================================================

apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log responses in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[API Response] ${response.config.url}`, response.data);
    }
    return response;
  },
  (error: AxiosError<ApiError>) => {
    // Handle common errors
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 400:
          console.error('[API Error] Bad Request:', data?.error || 'Invalid request');
          break;
        case 401:
          console.error('[API Error] Unauthorized');
          // Redirect to login or refresh token
          break;
        case 403:
          console.error('[API Error] Forbidden');
          break;
        case 404:
          console.error('[API Error] Not Found:', data?.error || 'Resource not found');
          break;
        case 422:
          console.error('[API Error] Validation Error:', data?.details || 'Invalid data');
          break;
        case 500:
          console.error('[API Error] Server Error:', data?.error || 'Internal server error');
          break;
        default:
          console.error('[API Error] Unknown Error:', status, data);
      }
    } else if (error.request) {
      console.error('[API Error] No response received:', error.message);
    } else {
      console.error('[API Error] Request setup error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// ============================================================================
// VaR API Functions
// ============================================================================

/**
 * Calculate VaR for a given portfolio
 * @param request - Portfolio configuration and parameters
 * @returns VaR calculation results
 */
export const calculateVaR = async (request: PortfolioRequest): Promise<VaRResponse> => {
  try {
    const response = await apiClient.post<ApiResponse<VaRResponse>>('/var/calculate', request);
    return response.data.data;
  } catch (error) {
    console.error('Error calculating VaR:', error);
    throw error;
  }
};

/**
 * Calculate VaR with custom parameters
 * @param tickers - Array of stock tickers
 * @param weights - Array of portfolio weights (should sum to 1)
 * @param portfolioValue - Total portfolio value
 * @param confidenceLevels - Array of confidence levels (e.g., [0.95, 0.99])
 * @param period - Time period for historical data (e.g., '1y', '2y')
 * @returns VaR calculation results
 */
export const calculateVaRWithParams = async (
  tickers: string[],
  weights: number[],
  portfolioValue: number,
  confidenceLevels: number[] = [0.95, 0.99],
  period: string = '1y'
): Promise<VaRResponse> => {
  const request: PortfolioRequest = {
    tickers,
    weights,
    portfolio_value: portfolioValue,
    confidence_levels: confidenceLevels,
    period,
  };
  
  return calculateVaR(request);
};

// ============================================================================
// Stock Data API Functions
// ============================================================================

/**
 * Get historical price data for a ticker
 * @param ticker - Stock ticker symbol
 * @param period - Time period (e.g., '1y', '2y', '5y')
 * @returns Array of price data points
 */
export const getHistoricalPrices = async (
  ticker: string,
  period: string = '1y'
): Promise<PriceDataPoint[]> => {
  try {
    const response = await apiClient.get<ApiResponse<PriceDataPoint[]>>(
      `/stocks/${ticker}/prices`,
      { params: { period } }
    );
    return response.data.data;
  } catch (error) {
    console.error(`Error fetching prices for ${ticker}:`, error);
    throw error;
  }
};

/**
 * Get historical prices for multiple tickers
 * @param tickers - Array of stock ticker symbols
 * @param period - Time period
 * @returns Object mapping tickers to price arrays
 */
export const getMultipleHistoricalPrices = async (
  tickers: string[],
  period: string = '1y'
): Promise<Record<string, PriceDataPoint[]>> => {
  try {
    const response = await apiClient.post<ApiResponse<Record<string, PriceDataPoint[]>>>(
      '/stocks/prices',
      { tickers, period }
    );
    return response.data.data;
  } catch (error) {
    console.error('Error fetching multiple prices:', error);
    throw error;
  }
};

/**
 * Validate ticker symbols
 * @param tickers - Array of ticker symbols to validate
 * @returns Object with valid and invalid tickers
 */
export const validateTickers = async (
  tickers: string[]
): Promise<{ valid: string[]; invalid: string[] }> => {
  try {
    const response = await apiClient.post<ApiResponse<{ valid: string[]; invalid: string[] }>>(
      '/stocks/validate',
      { tickers }
    );
    return response.data.data;
  } catch (error) {
    console.error('Error validating tickers:', error);
    throw error;
  }
};

// ============================================================================
// Report Generation API Functions
// ============================================================================

/**
 * Generate and download PDF report
 * @param varData - VaR calculation results
 * @returns Blob containing PDF data
 */
export const generatePDFReport = async (varData: VaRResponse): Promise<Blob> => {
  try {
    const response = await apiClient.post('/reports/pdf', varData, {
      responseType: 'blob',
    });
    return response.data;
  } catch (error) {
    console.error('Error generating PDF report:', error);
    throw error;
  }
};

/**
 * Generate and download Excel report
 * @param varData - VaR calculation results
 * @returns Blob containing Excel data
 */
export const generateExcelReport = async (varData: VaRResponse): Promise<Blob> => {
  try {
    const response = await apiClient.post('/reports/excel', varData, {
      responseType: 'blob',
    });
    return response.data;
  } catch (error) {
    console.error('Error generating Excel report:', error);
    throw error;
  }
};

/**
 * Download report with custom filename
 * @param blob - Blob data from report generation
 * @param filename - Desired filename for download
 */
export const downloadReport = (blob: Blob, filename: string): void => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

// ============================================================================
// Health Check
// ============================================================================

/**
 * Check if API is available
 * @returns True if API is healthy
 */
export const healthCheck = async (): Promise<boolean> => {
  try {
    const response = await apiClient.get('/health');
    return response.status === 200;
  } catch (error) {
    return false;
  }
};

// ============================================================================
// Export API Client for Advanced Usage
// ============================================================================

export { apiClient };
export default apiClient;
