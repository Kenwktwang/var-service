/**
 * VaRResults Component
 * Displays VaR calculation results in a comprehensive table format
 * Shows Historical, Parametric, and Monte Carlo VaR/CVaR at different confidence levels
 */

import React from 'react';
import {
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Box,
  Chip,
  Tooltip,
  Skeleton,
  Alert,
} from '@mui/material';
import {
  Assessment as AssessmentIcon,
  Info as InfoIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { VaRResponse, VaRMetrics } from '../types';

interface VaRResultsProps {
  varData: VaRResponse | null;
  isLoading: boolean;
}

// Format currency value
const formatCurrency = (value: number): string => {
  if (Math.abs(value) >= 1000000) {
    return `$${(value / 1000000).toFixed(2)}M`;
  } else if (Math.abs(value) >= 1000) {
    return `$${(value / 1000).toFixed(1)}K`;
  }
  return `$${value.toFixed(2)}`;
};

// Format percentage
const formatPercent = (value: number, total: number): string => {
  return `${((value / total) * 100).toFixed(2)}%`;
};

// VaR Method descriptions for tooltips
const methodDescriptions: Record<string, string> = {
  historical: 'Based on actual historical returns, no distribution assumptions',
  parametric: 'Assumes normal distribution of returns',
  monte_carlo: 'Simulated using random sampling and statistical modeling',
};

const VaRResults: React.FC<VaRResultsProps> = ({ varData, isLoading }) => {
  // Loading state
  if (isLoading) {
    return (
      <Paper
        elevation={3}
        sx={{
          p: 3,
          background: 'linear-gradient(135deg, #1e3a5f 0%, #0d2137 100%)',
          borderRadius: 2,
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <Box display="flex" alignItems="center" mb={3}>
          <AssessmentIcon sx={{ mr: 1, color: '#4fc3f7' }} />
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600 }}>
            VaR Results
          </Typography>
        </Box>
        <Skeleton variant="rectangular" height={200} sx={{ bgcolor: 'rgba(255,255,255,0.1)' }} />
      </Paper>
    );
  }

  // No data state
  if (!varData || !varData.var_metrics) {
    return (
      <Paper
        elevation={3}
        sx={{
          p: 3,
          background: 'linear-gradient(135deg, #1e3a5f 0%, #0d2137 100%)',
          borderRadius: 2,
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <Box display="flex" alignItems="center" mb={2}>
          <AssessmentIcon sx={{ mr: 1, color: '#4fc3f7' }} />
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600 }}>
            VaR Results
          </Typography>
        </Box>
        <Alert severity="info" sx={{ backgroundColor: 'rgba(79, 195, 247, 0.1)', color: '#fff' }}>
          Enter your portfolio and click "Calculate VaR" to see results
        </Alert>
      </Paper>
    );
  }

  const confidenceLevels = Object.keys(varData.var_metrics).sort();
  const portfolioValue = varData.portfolio_stats?.total_value || 1;

  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        background: 'linear-gradient(135deg, #1e3a5f 0%, #0d2137 100%)',
        borderRadius: 2,
        border: '1px solid rgba(255, 255, 255, 0.1)',
      }}
    >
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Box display="flex" alignItems="center">
          <AssessmentIcon sx={{ mr: 1, color: '#4fc3f7' }} />
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600 }}>
            VaR Results
          </Typography>
        </Box>
        <Box display="flex" gap={1}>
          {varData.valid_tickers?.map((ticker) => (
            <Chip
              key={ticker}
              label={ticker}
              size="small"
              sx={{
                backgroundColor: 'rgba(79, 195, 247, 0.2)',
                color: '#4fc3f7',
                border: '1px solid rgba(79, 195, 247, 0.3)',
              }}
            />
          ))}
        </Box>
      </Box>

      {/* Invalid tickers warning */}
      {varData.invalid_tickers && varData.invalid_tickers.length > 0 && (
        <Alert
          severity="warning"
          icon={<WarningIcon />}
          sx={{
            mb: 2,
            backgroundColor: 'rgba(255, 167, 38, 0.1)',
            color: '#ffa726',
            '& .MuiAlert-icon': { color: '#ffa726' },
          }}
        >
          Invalid tickers excluded: {varData.invalid_tickers.join(', ')}
        </Alert>
      )}

      {/* VaR Results Table */}
      <TableContainer
        sx={{
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          borderRadius: 1,
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  color: 'rgba(255, 255, 255, 0.7)',
                  fontWeight: 600,
                  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                Method
              </TableCell>
              {confidenceLevels.map((level) => (
                <TableCell
                  key={level}
                  align="center"
                  colSpan={2}
                  sx={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontWeight: 600,
                    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                    borderLeft: '1px solid rgba(255, 255, 255, 0.05)',
                  }}
                >
                  {(parseFloat(level) * 100).toFixed(0)}% Confidence
                </TableCell>
              ))}
            </TableRow>
            <TableRow>
              <TableCell
                sx={{
                  color: 'rgba(255, 255, 255, 0.5)',
                  fontSize: '0.75rem',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              />
              {confidenceLevels.map((level) => (
                <React.Fragment key={level}>
                  <TableCell
                    align="right"
                    sx={{
                      color: 'rgba(255, 255, 255, 0.5)',
                      fontSize: '0.75rem',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                      borderLeft: '1px solid rgba(255, 255, 255, 0.05)',
                    }}
                  >
                    VaR
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{
                      color: 'rgba(255, 255, 255, 0.5)',
                      fontSize: '0.75rem',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                    }}
                  >
                    CVaR (ES)
                  </TableCell>
                </React.Fragment>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {/* Historical VaR Row */}
            <TableRow sx={{ '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.02)' } }}>
              <TableCell
                sx={{
                  color: '#fff',
                  fontWeight: 500,
                  borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                }}
              >
                <Tooltip title={methodDescriptions.historical} arrow>
                  <Box display="flex" alignItems="center" gap={0.5} sx={{ cursor: 'help' }}>
                    Historical
                    <InfoIcon sx={{ fontSize: 14, color: 'rgba(255,255,255,0.4)' }} />
                  </Box>
                </Tooltip>
              </TableCell>
              {confidenceLevels.map((level) => {
                const metrics: VaRMetrics = varData.var_metrics[level];
                return (
                  <React.Fragment key={level}>
                    <TableCell
                      align="right"
                      sx={{
                        color: '#ef5350',
                        fontWeight: 600,
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        borderLeft: '1px solid rgba(255, 255, 255, 0.05)',
                      }}
                    >
                      {formatCurrency(metrics.historical_var)}
                      <Typography
                        component="span"
                        variant="caption"
                        sx={{ color: 'rgba(255,255,255,0.5)', ml: 0.5 }}
                      >
                        ({formatPercent(metrics.historical_var, portfolioValue)})
                      </Typography>
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        color: '#ef5350',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                      }}
                    >
                      {formatCurrency(metrics.historical_cvar)}
                    </TableCell>
                  </React.Fragment>
                );
              })}
            </TableRow>

            {/* Parametric VaR Row */}
            <TableRow sx={{ '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.02)' } }}>
              <TableCell
                sx={{
                  color: '#fff',
                  fontWeight: 500,
                  borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                }}
              >
                <Tooltip title={methodDescriptions.parametric} arrow>
                  <Box display="flex" alignItems="center" gap={0.5} sx={{ cursor: 'help' }}>
                    Parametric
                    <InfoIcon sx={{ fontSize: 14, color: 'rgba(255,255,255,0.4)' }} />
                  </Box>
                </Tooltip>
              </TableCell>
              {confidenceLevels.map((level) => {
                const metrics: VaRMetrics = varData.var_metrics[level];
                return (
                  <React.Fragment key={level}>
                    <TableCell
                      align="right"
                      sx={{
                        color: '#ef5350',
                        fontWeight: 600,
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        borderLeft: '1px solid rgba(255, 255, 255, 0.05)',
                      }}
                    >
                      {formatCurrency(metrics.parametric_var)}
                      <Typography
                        component="span"
                        variant="caption"
                        sx={{ color: 'rgba(255,255,255,0.5)', ml: 0.5 }}
                      >
                        ({formatPercent(metrics.parametric_var, portfolioValue)})
                      </Typography>
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        color: '#ef5350',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                      }}
                    >
                      {formatCurrency(metrics.parametric_cvar)}
                    </TableCell>
                  </React.Fragment>
                );
              })}
            </TableRow>

            {/* Monte Carlo VaR Row */}
            <TableRow sx={{ '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.02)' } }}>
              <TableCell
                sx={{
                  color: '#fff',
                  fontWeight: 500,
                  borderBottom: 'none',
                }}
              >
                <Tooltip title={methodDescriptions.monte_carlo} arrow>
                  <Box display="flex" alignItems="center" gap={0.5} sx={{ cursor: 'help' }}>
                    Monte Carlo
                    <InfoIcon sx={{ fontSize: 14, color: 'rgba(255,255,255,0.4)' }} />
                  </Box>
                </Tooltip>
              </TableCell>
              {confidenceLevels.map((level) => {
                const metrics: VaRMetrics = varData.var_metrics[level];
                return (
                  <React.Fragment key={level}>
                    <TableCell
                      align="right"
                      sx={{
                        color: '#ef5350',
                        fontWeight: 600,
                        borderBottom: 'none',
                        borderLeft: '1px solid rgba(255, 255, 255, 0.05)',
                      }}
                    >
                      {formatCurrency(metrics.monte_carlo_var)}
                      <Typography
                        component="span"
                        variant="caption"
                        sx={{ color: 'rgba(255,255,255,0.5)', ml: 0.5 }}
                      >
                        ({formatPercent(metrics.monte_carlo_var, portfolioValue)})
                      </Typography>
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        color: '#ef5350',
                        borderBottom: 'none',
                      }}
                    >
                      {formatCurrency(metrics.monte_carlo_cvar)}
                    </TableCell>
                  </React.Fragment>
                );
              })}
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>

      {/* Legend */}
      <Box mt={2} display="flex" flexWrap="wrap" gap={2}>
        <Box display="flex" alignItems="center" gap={0.5}>
          <Box
            sx={{
              width: 12,
              height: 12,
              backgroundColor: '#ef5350',
              borderRadius: 0.5,
            }}
          />
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
            VaR = Value at Risk (potential loss)
          </Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={0.5}>
          <Box
            sx={{
              width: 12,
              height: 12,
              backgroundColor: '#ef5350',
              borderRadius: 0.5,
              opacity: 0.6,
            }}
          />
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
            CVaR/ES = Conditional VaR (Expected Shortfall)
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
};

export default VaRResults;
