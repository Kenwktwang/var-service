/**
 * VaRComparisonChart Component
 * Compares VaR values across different calculation methods
 * Uses grouped bar chart for easy comparison
 */

import React, { useMemo } from 'react';
import {
  Paper,
  Typography,
  Box,
  Chip,
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend as RechartsLegend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { CompareArrows as CompareIcon } from '@mui/icons-material';
import { VaRMetrics } from '../types';

interface VaRComparisonChartProps {
  varMetrics: Record<string, VaRMetrics>;
}

interface ChartDataPoint {
  confidence: string;
  historical: number;
  parametric: number;
  monteCarlo: number;
}

const VaRComparisonChart: React.FC<VaRComparisonChartProps> = ({ varMetrics }) => {
  // Process data for chart
  const chartData: ChartDataPoint[] = useMemo(() => {
    if (!varMetrics || Object.keys(varMetrics).length === 0) {
      return [];
    }

    return Object.entries(varMetrics)
      .sort(([a], [b]) => parseFloat(a) - parseFloat(b))
      .map(([confidence, metrics]) => ({
        confidence: `${(parseFloat(confidence) * 100).toFixed(0)}%`,
        historical: Math.abs(metrics.historical_var),
        parametric: Math.abs(metrics.parametric_var),
        monteCarlo: Math.abs(metrics.monte_carlo_var),
      }));
  }, [varMetrics]);

  // Calculate average VaR across methods
  const averageVaR = useMemo(() => {
    if (chartData.length === 0) return 0;
    const sum = chartData.reduce((acc, item) => {
      return acc + item.historical + item.parametric + item.monteCarlo;
    }, 0);
    return sum / (chartData.length * 3);
  }, [chartData]);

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
            {label} Confidence Level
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
                {entry.name}: ${entry.value.toFixed(2)}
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
          height: 350,
          background: 'linear-gradient(135deg, #1e3a5f 0%, #0d2137 100%)',
          borderRadius: 2,
          border: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CompareIcon sx={{ fontSize: 48, color: 'rgba(255,255,255,0.3)', mb: 2 }} />
        <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.5)' }}>
          No VaR Data Available
        </Typography>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>
          Calculate VaR to compare different methods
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
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center" gap={1}>
          <CompareIcon sx={{ color: '#4fc3f7' }} />
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600 }}>
            VaR Methods Comparison
          </Typography>
        </Box>
        <Chip
          label={`Avg VaR: $${averageVaR.toFixed(0)}`}
          size="small"
          sx={{
            backgroundColor: 'rgba(79, 195, 247, 0.2)',
            color: '#4fc3f7',
            border: '1px solid rgba(79, 195, 247, 0.3)',
          }}
        />
      </Box>

      {/* Chart */}
      <Box sx={{ height: 280 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis
              dataKey="confidence"
              stroke="rgba(255,255,255,0.4)"
              tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
              tickLine={{ stroke: 'rgba(255,255,255,0.2)' }}
            />
            <YAxis
              stroke="rgba(255,255,255,0.4)"
              tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
              tickLine={{ stroke: 'rgba(255,255,255,0.2)' }}
              tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
            />
            <RechartsTooltip content={<CustomTooltip />} />
            <RechartsLegend
              wrapperStyle={{ paddingTop: 10 }}
              formatter={(value) => (
                <span style={{ color: 'rgba(255,255,255,0.8)' }}>{value}</span>
              )}
            />
            <ReferenceLine
              y={averageVaR}
              stroke="#ffa726"
              strokeDasharray="5 5"
              label={{
                value: 'Average',
                fill: '#ffa726',
                fontSize: 12,
                position: 'right',
              }}
            />
            <Bar
              dataKey="historical"
              name="Historical"
              fill="#4fc3f7"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="parametric"
              name="Parametric"
              fill="#66bb6a"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="monteCarlo"
              name="Monte Carlo"
              fill="#ab47bc"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </Box>

      {/* Method Descriptions */}
      <Box
        mt={2}
        display="flex"
        flexWrap="wrap"
        gap={2}
        justifyContent="center"
      >
        <Box display="flex" alignItems="center" gap={1}>
          <Box sx={{ width: 12, height: 12, backgroundColor: '#4fc3f7', borderRadius: 0.5 }} />
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            Historical - Actual returns
          </Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={1}>
          <Box sx={{ width: 12, height: 12, backgroundColor: '#66bb6a', borderRadius: 0.5 }} />
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            Parametric - Normal distribution
          </Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={1}>
          <Box sx={{ width: 12, height: 12, backgroundColor: '#ab47bc', borderRadius: 0.5 }} />
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            Monte Carlo - Simulation
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
};

export default VaRComparisonChart;
