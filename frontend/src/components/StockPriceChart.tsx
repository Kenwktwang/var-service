/**
 * StockPriceChart Component
 * Displays historical price data for portfolio stocks
 * Supports multiple tickers with normalized view option
 */

import React, { useState, useMemo } from 'react';
import {
  Paper,
  Typography,
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Chip,
  FormControlLabel,
  Switch,
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend as RechartsLegend,
  ResponsiveContainer,
} from 'recharts';
import {
  ShowChart as ShowChartIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { PriceDataPoint } from '../types';

interface StockPriceChartProps {
  historicalPrices: Record<string, PriceDataPoint[]>;
  tickers: string[];
}

type ViewMode = 'absolute' | 'normalized';

// Color palette for different stocks
const COLORS = [
  '#4fc3f7', // Light Blue
  '#66bb6a', // Green
  '#ffa726', // Orange
  '#ab47bc', // Purple
  '#ef5350', // Red
  '#26c6da', // Cyan
  '#ffca28', // Yellow
  '#ec407a', // Pink
];

const StockPriceChart: React.FC<StockPriceChartProps> = ({
  historicalPrices,
  tickers,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('absolute');
  const [showVolume, setShowVolume] = useState(false);
  const [selectedTickers, setSelectedTickers] = useState<string[]>(tickers);

  // Process data for chart
  const chartData = useMemo(() => {
    if (!historicalPrices || Object.keys(historicalPrices).length === 0) {
      return [];
    }

    // Get all unique dates
    const allDates = new Set<string>();
    Object.values(historicalPrices).forEach((prices) => {
      prices.forEach((p) => allDates.add(p.date));
    });

    const sortedDates = Array.from(allDates).sort();

    // Create normalized prices if needed
    const firstPrices: Record<string, number> = {};
    if (viewMode === 'normalized') {
      selectedTickers.forEach((ticker) => {
        const prices = historicalPrices[ticker];
        if (prices && prices.length > 0) {
          firstPrices[ticker] = prices[0].price;
        }
      });
    }

    // Build chart data points
    return sortedDates.map((date) => {
      const point: any = { date };
      selectedTickers.forEach((ticker) => {
        const prices = historicalPrices[ticker];
        if (prices) {
          const priceEntry = prices.find((p) => p.date === date);
          if (priceEntry) {
            if (viewMode === 'normalized' && firstPrices[ticker]) {
              point[ticker] = (priceEntry.price / firstPrices[ticker]) * 100;
            } else {
              point[ticker] = priceEntry.price;
            }
          }
        }
      });
      return point;
    });
  }, [historicalPrices, selectedTickers, viewMode]);

  // Handle view mode change
  const handleViewModeChange = (
    event: React.MouseEvent<HTMLElement>,
    newMode: ViewMode | null
  ) => {
    if (newMode !== null) {
      setViewMode(newMode);
    }
  };

  // Toggle ticker visibility
  const toggleTicker = (ticker: string) => {
    setSelectedTickers((prev) =>
      prev.includes(ticker)
        ? prev.filter((t) => t !== ticker)
        : [...prev, ticker]
    );
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Box
          sx={{
            backgroundColor: 'rgba(13, 33, 55, 0.95)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: 1,
            p: 1.5,
          }}
        >
          <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 600, mb: 1 }}>
            {label}
          </Typography>
          {payload.map((entry: any, index: number) => (
            <Box key={index} display="flex" alignItems="center" gap={1} mb={0.5}>
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  backgroundColor: entry.color,
                  borderRadius: 0.5,
                }}
              />
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                {entry.name}: {viewMode === 'normalized' ? `${entry.value.toFixed(2)}%` : `$${entry.value.toFixed(2)}`}
              </Typography>
            </Box>
          ))}
        </Box>
      );
    }
    return null;
  };

  // No data state
  if (chartData.length === 0) {
    return (
      <Paper
        elevation={3}
        sx={{
          p: 3,
          height: 400,
          background: 'linear-gradient(135deg, #1e3a5f 0%, #0d2137 100%)',
          borderRadius: 2,
          border: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ShowChartIcon sx={{ fontSize: 48, color: 'rgba(255,255,255,0.3)', mb: 2 }} />
        <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.5)' }}>
          No Price Data Available
        </Typography>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>
          Historical prices will be displayed after VaR calculation
        </Typography>
      </Paper>
    );
  }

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
      {/* Header with controls */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} flexWrap="wrap" gap={2}>
        <Box display="flex" alignItems="center" gap={1}>
          <TrendingUpIcon sx={{ color: '#4fc3f7' }} />
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600 }}>
            Historical Prices
          </Typography>
        </Box>
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={handleViewModeChange}
          size="small"
          sx={{
            '& .MuiToggleButton-root': {
              color: 'rgba(255,255,255,0.6)',
              borderColor: 'rgba(255,255,255,0.2)',
              '&.Mui-selected': {
                backgroundColor: 'rgba(79, 195, 247, 0.2)',
                color: '#4fc3f7',
              },
            },
          }}
        >
          <ToggleButton value="absolute">Price ($)</ToggleButton>
          <ToggleButton value="normalized">Normalized (%)</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Ticker Selection */}
      <Box mb={2} display="flex" flexWrap="wrap" gap={1}>
        {tickers.map((ticker, index) => (
          <Chip
            key={ticker}
            label={ticker}
            onClick={() => toggleTicker(ticker)}
            sx={{
              backgroundColor: selectedTickers.includes(ticker)
                ? `${COLORS[index % COLORS.length]}30`
                : 'rgba(255,255,255,0.05)',
              color: selectedTickers.includes(ticker)
                ? COLORS[index % COLORS.length]
                : 'rgba(255,255,255,0.4)',
              border: `1px solid ${selectedTickers.includes(ticker)
                ? COLORS[index % COLORS.length]
                : 'rgba(255,255,255,0.1)'}`,
              '&:hover': {
                backgroundColor: `${COLORS[index % COLORS.length]}20`,
              },
            }}
            size="small"
          />
        ))}
      </Box>

      {/* Chart */}
      <Box sx={{ height: 300 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis
              dataKey="date"
              stroke="rgba(255,255,255,0.4)"
              tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 11 }}
              tickLine={{ stroke: 'rgba(255,255,255,0.2)' }}
              tickFormatter={(value) => {
                const date = new Date(value);
                return `${date.getMonth() + 1}/${date.getFullYear().toString().slice(2)}`;
              }}
            />
            <YAxis
              stroke="rgba(255,255,255,0.4)"
              tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 11 }}
              tickLine={{ stroke: 'rgba(255,255,255,0.2)' }}
              tickFormatter={(value) =>
                viewMode === 'normalized' ? `${value.toFixed(0)}%` : `$${value.toFixed(0)}`
              }
              domain={viewMode === 'normalized' ? ['auto', 'auto'] : ['auto', 'auto']}
            />
            <RechartsTooltip content={<CustomTooltip />} />
            <RechartsLegend
              wrapperStyle={{ paddingTop: 10 }}
              formatter={(value) => (
                <span style={{ color: 'rgba(255,255,255,0.8)' }}>{value}</span>
              )}
            />
            {selectedTickers.map((ticker, index) => (
              <Line
                key={ticker}
                type="monotone"
                dataKey={ticker}
                stroke={COLORS[index % COLORS.length]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </Box>

      {/* Info */}
      <Box mt={2}>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
          {viewMode === 'normalized'
            ? 'Normalized view shows percentage change from start date (base = 100%)'
            : 'Absolute price values in USD'}
        </Typography>
      </Box>
    </Paper>
  );
};

export default StockPriceChart;
