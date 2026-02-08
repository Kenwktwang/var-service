/**
 * MetricsCard Component
 * Displays a single key metric with optional trend indicator
 */

import React from 'react';
import { Paper, Typography, Box, Skeleton } from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  TrendingFlat as TrendingFlatIcon,
} from '@mui/icons-material';
import { MetricsCardProps } from '../types';

interface Props extends MetricsCardProps {
  isLoading?: boolean;
}

const MetricsCard: React.FC<Props> = ({
  title,
  value,
  subtitle,
  trend,
  trendValue,
  icon,
  color = 'primary',
  isLoading = false,
}) => {
  // Color mapping
  const colorMap = {
    primary: { main: '#4fc3f7', bg: 'rgba(79, 195, 247, 0.1)', border: 'rgba(79, 195, 247, 0.3)' },
    success: { main: '#66bb6a', bg: 'rgba(102, 187, 106, 0.1)', border: 'rgba(102, 187, 106, 0.3)' },
    warning: { main: '#ffa726', bg: 'rgba(255, 167, 38, 0.1)', border: 'rgba(255, 167, 38, 0.3)' },
    error: { main: '#ef5350', bg: 'rgba(239, 83, 80, 0.1)', border: 'rgba(239, 83, 80, 0.3)' },
    info: { main: '#ab47bc', bg: 'rgba(171, 71, 188, 0.1)', border: 'rgba(171, 71, 188, 0.3)' },
  };

  const colors = colorMap[color];

  // Trend icon
  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUpIcon sx={{ color: '#66bb6a', fontSize: 16 }} />;
      case 'down':
        return <TrendingDownIcon sx={{ color: '#ef5350', fontSize: 16 }} />;
      default:
        return <TrendingFlatIcon sx={{ color: '#9e9e9e', fontSize: 16 }} />;
    }
  };

  // Format value
  const formatValue = (val: string | number): string => {
    if (typeof val === 'number') {
      // Format currency
      if (val >= 1000000) {
        return `$${(val / 1000000).toFixed(2)}M`;
      } else if (val >= 1000) {
        return `$${(val / 1000).toFixed(1)}K`;
      } else if (val >= 1) {
        return `$${val.toFixed(2)}`;
      } else if (val >= 0.01) {
        return `${(val * 100).toFixed(2)}%`;
      } else {
        return val.toFixed(4);
      }
    }
    return val;
  };

  if (isLoading) {
    return (
      <Paper
        elevation={2}
        sx={{
          p: 2.5,
          height: '100%',
          backgroundColor: colors.bg,
          border: `1px solid ${colors.border}`,
          borderRadius: 2,
        }}
      >
        <Skeleton variant="text" width="60%" height={20} sx={{ bgcolor: 'rgba(255,255,255,0.1)' }} />
        <Skeleton variant="text" width="80%" height={40} sx={{ bgcolor: 'rgba(255,255,255,0.1)', mt: 1 }} />
        <Skeleton variant="text" width="40%" height={16} sx={{ bgcolor: 'rgba(255,255,255,0.1)', mt: 1 }} />
      </Paper>
    );
  }

  return (
    <Paper
      elevation={2}
      sx={{
        p: 2.5,
        height: '100%',
        backgroundColor: colors.bg,
        border: `1px solid ${colors.border}`,
        borderRadius: 2,
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 8px 16px ${colors.bg}`,
        },
      }}
    >
      {/* Header with icon */}
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
        <Typography
          variant="caption"
          sx={{
            color: 'rgba(255, 255, 255, 0.7)',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}
        >
          {title}
        </Typography>
        {icon && (
          <Box sx={{ color: colors.main }}>
            {icon}
          </Box>
        )}
      </Box>

      {/* Main value */}
      <Typography
        variant="h4"
        sx={{
          color: '#fff',
          fontWeight: 700,
          fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' },
          lineHeight: 1.2,
          mb: 0.5,
        }}
      >
        {formatValue(value)}
      </Typography>

      {/* Subtitle and trend */}
      <Box display="flex" alignItems="center" gap={1}>
        {subtitle && (
          <Typography
            variant="body2"
            sx={{
              color: 'rgba(255, 255, 255, 0.6)',
              fontSize: '0.875rem',
            }}
          >
            {subtitle}
          </Typography>
        )}
        {trend && (
          <Box
            display="flex"
            alignItems="center"
            gap={0.5}
            sx={{
              px: 1,
              py: 0.25,
              borderRadius: 1,
              backgroundColor: trend === 'up' 
                ? 'rgba(102, 187, 106, 0.2)' 
                : trend === 'down' 
                  ? 'rgba(239, 83, 80, 0.2)' 
                  : 'rgba(158, 158, 158, 0.2)',
            }}
          >
            {getTrendIcon()}
            {trendValue && (
              <Typography
                variant="caption"
                sx={{
                  color: trend === 'up' 
                    ? '#66bb6a' 
                    : trend === 'down' 
                      ? '#ef5350' 
                      : '#9e9e9e',
                  fontWeight: 600,
                }}
              >
                {trendValue}
              </Typography>
            )}
          </Box>
        )}
      </Box>
    </Paper>
  );
};

export default MetricsCard;
