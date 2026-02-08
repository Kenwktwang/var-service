/**
 * RiskContributionChart Component
 * Displays risk contribution by stock using Pie and Bar charts
 */

import React, { useMemo } from 'react';
import {
  Paper,
  Typography,
  Box,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  Legend as RechartsLegend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  PieChart as PieChartIcon,
  BarChart as BarChartIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';

interface RiskContributionChartProps {
  riskContribution: Record<string, number>;
}

type ChartType = 'pie' | 'bar';

// Color palette for chart segments
const COLORS = [
  '#4fc3f7', // Light Blue
  '#66bb6a', // Green
  '#ffa726', // Orange
  '#ab47bc', // Purple
  '#ef5350', // Red
  '#26c6da', // Cyan
  '#ffca28', // Yellow
  '#ec407a', // Pink
  '#8d6e63', // Brown
  '#78909c', // Blue Grey
];

interface ChartData {
  name: string;
  value: number;
  percentage: number;
  color: string;
}

const RiskContributionChart: React.FC<RiskContributionChartProps> = ({
  riskContribution,
}) => {
  const [chartType, setChartType] = React.useState<ChartType>('pie');

  // Process data for charts
  const chartData: ChartData[] = useMemo(() => {
    if (!riskContribution || Object.keys(riskContribution).length === 0) {
      return [];
    }

    const total = Object.values(riskContribution).reduce((sum, val) => sum + val, 0);

    return Object.entries(riskContribution)
      .map(([ticker, value], index) => ({
        name: ticker,
        value: Math.abs(value),
        percentage: total > 0 ? (Math.abs(value) / total) * 100 : 0,
        color: COLORS[index % COLORS.length],
      }))
      .sort((a, b) => b.value - a.value);
  }, [riskContribution]);

  // Handle chart type change
  const handleChartTypeChange = (
    event: React.MouseEvent<HTMLElement>,
    newChartType: ChartType | null
  ) => {
    if (newChartType !== null) {
      setChartType(newChartType);
    }
  };

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <Box
          sx={{
            backgroundColor: 'rgba(13, 33, 55, 0.95)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: 1,
            p: 1.5,
          }}
        >
          <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 600 }}>
            {data.name}
          </Typography>
          <Typography variant="body2" sx={{ color: '#4fc3f7' }}>
            Risk: ${data.value.toFixed(2)}
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            Share: {data.percentage.toFixed(1)}%
          </Typography>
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
        <WarningIcon sx={{ fontSize: 48, color: 'rgba(255,255,255,0.3)', mb: 2 }} />
        <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.5)' }}>
          No Risk Data Available
        </Typography>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>
          Calculate VaR to see risk contribution analysis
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
      {/* Header with toggle */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600 }}>
          Risk Contribution by Asset
        </Typography>
        <ToggleButtonGroup
          value={chartType}
          exclusive
          onChange={handleChartTypeChange}
          size="small"
          sx={{
            '& .MuiToggleButton-root': {
              color: 'rgba(255,255,255,0.6)',
              borderColor: 'rgba(255,255,255,0.2)',
              '&.Mui-selected': {
                backgroundColor: 'rgba(79, 195, 247, 0.2)',
                color: '#4fc3f7',
              },
              '&:hover': {
                backgroundColor: 'rgba(79, 195, 247, 0.1)',
              },
            },
          }}
        >
          <ToggleButton value="pie">
            <PieChartIcon fontSize="small" />
          </ToggleButton>
          <ToggleButton value="bar">
            <BarChartIcon fontSize="small" />
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Chart */}
      <Box sx={{ height: 300 }}>
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'pie' ? (
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <RechartsTooltip content={<CustomTooltip />} />
              <RechartsLegend
                verticalAlign="bottom"
                height={36}
                formatter={(value: string, entry: any) => (
                  <span style={{ color: entry.color }}>{value}</span>
                )}
              />
            </PieChart>
          ) : (
            <BarChart data={chartData} layout="vertical" margin={{ left: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis
                type="number"
                stroke="rgba(255,255,255,0.4)"
                tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 12 }}
                tickFormatter={(value) => `$${value.toFixed(0)}`}
              />
              <YAxis
                type="category"
                dataKey="name"
                stroke="rgba(255,255,255,0.4)"
                tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 12 }}
                width={50}
              />
              <RechartsTooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </Box>

      {/* Summary Stats */}
      <Box
        mt={2}
        p={2}
        sx={{
          backgroundColor: 'rgba(255,255,255,0.03)',
          borderRadius: 1,
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 1 }}>
          Top Risk Contributors
        </Typography>
        <Box display="flex" flexWrap="wrap" gap={1}>
          {chartData.slice(0, 3).map((item) => (
            <Box
              key={item.name}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                py: 0.5,
                backgroundColor: 'rgba(255,255,255,0.05)',
                borderRadius: 1,
              }}
            >
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  backgroundColor: item.color,
                  borderRadius: '50%',
                }}
              />
              <Typography variant="body2" sx={{ color: '#fff' }}>
                {item.name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                {item.percentage.toFixed(1)}%
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Paper>
  );
};

export default RiskContributionChart;
