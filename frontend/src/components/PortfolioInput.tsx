/**
 * PortfolioInput Component
 * Allows users to input stock tickers with weights/values
 * Includes preset portfolios and validation
 */

import React, { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  IconButton,
  Grid,
  Chip,
  Tooltip,
  Divider,
  Alert,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Calculate as CalculateIcon,
  AccountBalance as PortfolioIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
} from '@mui/icons-material';
import { PortfolioItem, PresetPortfolio } from '../types';

// Preset portfolio configurations
const PRESET_PORTFOLIOS: PresetPortfolio[] = [
  {
    name: 'Tech Giants',
    description: 'Major US technology companies',
    items: [
      { ticker: 'AAPL', weight: 0.25, value: 25000 },
      { ticker: 'MSFT', weight: 0.25, value: 25000 },
      { ticker: 'GOOGL', weight: 0.25, value: 25000 },
      { ticker: 'AMZN', weight: 0.25, value: 25000 },
    ],
    portfolioValue: 100000,
  },
  {
    name: 'Hong Kong Blue Chips',
    description: 'Major Hong Kong listed companies',
    items: [
      { ticker: '0005.HK', weight: 0.25, value: 25000 },
      { ticker: '0700.HK', weight: 0.25, value: 25000 },
      { ticker: '1299.HK', weight: 0.25, value: 25000 },
      { ticker: '2318.HK', weight: 0.25, value: 25000 },
    ],
    portfolioValue: 100000,
  },
  {
    name: 'Diversified',
    description: 'Mixed portfolio across sectors',
    items: [
      { ticker: 'AAPL', weight: 0.20, value: 20000 },
      { ticker: 'MSFT', weight: 0.20, value: 20000 },
      { ticker: 'JPM', weight: 0.15, value: 15000 },
      { ticker: 'JNJ', weight: 0.15, value: 15000 },
      { ticker: 'XOM', weight: 0.15, value: 15000 },
      { ticker: 'GLD', weight: 0.15, value: 15000 },
    ],
    portfolioValue: 100000,
  },
  {
    name: 'Commodities Focus',
    description: 'Gold and commodity ETFs',
    items: [
      { ticker: 'GLD', weight: 0.40, value: 40000 },
      { ticker: 'SLV', weight: 0.30, value: 30000 },
      { ticker: 'USO', weight: 0.30, value: 30000 },
    ],
    portfolioValue: 100000,
  },
];

interface PortfolioInputProps {
  portfolio: PortfolioItem[];
  onPortfolioChange: (portfolio: PortfolioItem[]) => void;
  portfolioValue: number;
  onPortfolioValueChange: (value: number) => void;
  onCalculate: () => void;
  isLoading: boolean;
}

const PortfolioInput: React.FC<PortfolioInputProps> = ({
  portfolio,
  onPortfolioChange,
  portfolioValue,
  onPortfolioValueChange,
  onCalculate,
  isLoading,
}) => {
  const [newTicker, setNewTicker] = useState('');
  const [newWeight, setNewWeight] = useState('');
  const [newValue, setNewValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [inputMode, setInputMode] = useState<'weight' | 'value'>('weight');

  // Calculate total weight
  const totalWeight = portfolio.reduce((sum, item) => sum + item.weight, 0);
  const totalValue = portfolio.reduce((sum, item) => sum + item.value, 0);

  // Add new stock to portfolio
  const handleAddStock = useCallback(() => {
    if (!newTicker.trim()) {
      setError('Please enter a ticker symbol');
      return;
    }

    const ticker = newTicker.trim().toUpperCase();
    
    // Check for duplicate
    if (portfolio.some(item => item.ticker === ticker)) {
      setError(`Ticker ${ticker} already exists in portfolio`);
      return;
    }

    let weight: number;
    let value: number;

    if (inputMode === 'weight') {
      weight = parseFloat(newWeight) || 0;
      if (weight <= 0 || weight > 1) {
        setError('Weight must be between 0 and 1');
        return;
      }
      value = weight * portfolioValue;
    } else {
      value = parseFloat(newValue) || 0;
      if (value <= 0) {
        setError('Value must be greater than 0');
        return;
      }
      weight = value / portfolioValue;
    }

    const newItem: PortfolioItem = {
      ticker,
      weight,
      value,
    };

    onPortfolioChange([...portfolio, newItem]);
    setNewTicker('');
    setNewWeight('');
    setNewValue('');
    setError(null);
  }, [newTicker, newWeight, newValue, inputMode, portfolio, portfolioValue, onPortfolioChange]);

  // Remove stock from portfolio
  const handleRemoveStock = useCallback((index: number) => {
    const newPortfolio = portfolio.filter((_, i) => i !== index);
    onPortfolioChange(newPortfolio);
  }, [portfolio, onPortfolioChange]);

  // Update stock weight
  const handleWeightChange = useCallback((index: number, newWeightValue: string) => {
    const weight = parseFloat(newWeightValue) || 0;
    const newPortfolio = [...portfolio];
    newPortfolio[index] = {
      ...newPortfolio[index],
      weight,
      value: weight * portfolioValue,
    };
    onPortfolioChange(newPortfolio);
  }, [portfolio, portfolioValue, onPortfolioChange]);

  // Update stock value
  const handleValueChange = useCallback((index: number, newValueStr: string) => {
    const value = parseFloat(newValueStr) || 0;
    const newPortfolio = [...portfolio];
    newPortfolio[index] = {
      ...newPortfolio[index],
      value,
      weight: value / portfolioValue,
    };
    onPortfolioChange(newPortfolio);
  }, [portfolio, portfolioValue, onPortfolioChange]);

  // Load preset portfolio
  const handleLoadPreset = useCallback((preset: PresetPortfolio) => {
    onPortfolioChange([...preset.items]);
    onPortfolioValueChange(preset.portfolioValue);
    setError(null);
  }, [onPortfolioChange, onPortfolioValueChange]);

  // Handle key press in input fields
  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      handleAddStock();
    }
  };

  // Handle input mode change
  const handleInputModeChange = (event: SelectChangeEvent<'weight' | 'value'>) => {
    setInputMode(event.target.value as 'weight' | 'value');
    setNewWeight('');
    setNewValue('');
  };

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
      <Box display="flex" alignItems="center" mb={2}>
        <PortfolioIcon sx={{ mr: 1, color: '#4fc3f7' }} />
        <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600 }}>
          Portfolio Configuration
        </Typography>
      </Box>

      {/* Preset Portfolios */}
      <Box mb={3}>
        <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 1 }}>
          Quick Load Presets:
        </Typography>
        <Box display="flex" flexWrap="wrap" gap={1}>
          {PRESET_PORTFOLIOS.map((preset) => (
            <Tooltip key={preset.name} title={preset.description} arrow>
              <Chip
                label={preset.name}
                onClick={() => handleLoadPreset(preset)}
                sx={{
                  backgroundColor: 'rgba(79, 195, 247, 0.15)',
                  color: '#4fc3f7',
                  border: '1px solid rgba(79, 195, 247, 0.3)',
                  '&:hover': {
                    backgroundColor: 'rgba(79, 195, 247, 0.25)',
                  },
                }}
                size="small"
              />
            </Tooltip>
          ))}
        </Box>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', my: 2 }} />

      {/* Portfolio Value Input */}
      <Box mb={3}>
        <TextField
          fullWidth
          label="Total Portfolio Value"
          type="number"
          value={portfolioValue}
          onChange={(e) => onPortfolioValueChange(parseFloat(e.target.value) || 0)}
          InputProps={{
            startAdornment: <InputAdornment position="start">$</InputAdornment>,
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              color: '#fff',
              '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
              '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
              '&.Mui-focused fieldset': { borderColor: '#4fc3f7' },
            },
            '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
          }}
        />
      </Box>

      {/* Add New Stock */}
      <Box mb={3}>
        <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 1 }}>
          Add Stock:
        </Typography>
        <Grid container spacing={2} alignItems="flex-start">
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              label="Ticker Symbol"
              placeholder="e.g., AAPL"
              value={newTicker}
              onChange={(e) => setNewTicker(e.target.value.toUpperCase())}
              onKeyPress={handleKeyPress}
              helperText="US: AAPL, HK: 0005.HK"
              FormHelperTextProps={{ sx: { color: 'rgba(255,255,255,0.5)' } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  color: '#fff',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                  '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
                  '&.Mui-focused fieldset': { borderColor: '#4fc3f7' },
                },
                '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <FormControl fullWidth>
              <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>Input Mode</InputLabel>
              <Select
                value={inputMode}
                onChange={handleInputModeChange}
                label="Input Mode"
                sx={{
                  color: '#fff',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.5)' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#4fc3f7' },
                }}
              >
                <MenuItem value="weight">Weight (%)</MenuItem>
                <MenuItem value="value">Value ($)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={3}>
            {inputMode === 'weight' ? (
              <TextField
                fullWidth
                label="Weight"
                type="number"
                placeholder="0.25"
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                onKeyPress={handleKeyPress}
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#fff',
                    '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                    '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
                    '&.Mui-focused fieldset': { borderColor: '#4fc3f7' },
                  },
                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                }}
              />
            ) : (
              <TextField
                fullWidth
                label="Value"
                type="number"
                placeholder="25000"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                onKeyPress={handleKeyPress}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#fff',
                    '& fieldset': { borderColor: 'rgba(255,255,255,0.3)' },
                    '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
                    '&.Mui-focused fieldset': { borderColor: '#4fc3f7' },
                  },
                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                }}
              />
            )}
          </Grid>
          <Grid item xs={12} sm={2}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleAddStock}
              startIcon={<AddIcon />}
              sx={{
                height: '56px',
                backgroundColor: '#4fc3f7',
                color: '#0a1929',
                fontWeight: 600,
                '&:hover': {
                  backgroundColor: '#29b6f6',
                },
              }}
            >
              Add
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Error Message */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Weight Warning */}
      {Math.abs(totalWeight - 1) > 0.01 && portfolio.length > 0 && (
        <Alert 
          severity={totalWeight > 1 ? "error" : "warning"} 
          sx={{ mb: 2 }}
          icon={totalWeight > 1 ? <TrendingDownIcon /> : <TrendingUpIcon />}
        >
          Total weight is {(totalWeight * 100).toFixed(1)}%. 
          {totalWeight > 1 ? ' Weights exceed 100%!' : ' Weights do not sum to 100%.'}
        </Alert>
      )}

      {/* Portfolio List */}
      <Box mb={3}>
        <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 1 }}>
          Portfolio Holdings ({portfolio.length} stocks):
        </Typography>
        
        {portfolio.length === 0 ? (
          <Box
            sx={{
              p: 4,
              textAlign: 'center',
              backgroundColor: 'rgba(255,255,255,0.05)',
              borderRadius: 1,
              border: '1px dashed rgba(255,255,255,0.2)',
            }}
          >
            <Typography sx={{ color: 'rgba(255,255,255,0.5)' }}>
              No stocks added yet. Use the form above to add stocks to your portfolio.
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={2}>
            {portfolio.map((item, index) => (
              <Grid item xs={12} sm={6} md={4} key={item.ticker}>
                <Paper
                  sx={{
                    p: 2,
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 1,
                  }}
                >
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="subtitle1" sx={{ color: '#4fc3f7', fontWeight: 600 }}>
                      {item.ticker}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => handleRemoveStock(index)}
                      sx={{ color: '#ef5350', '&:hover': { color: '#f44336' } }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                  <Grid container spacing={1}>
                    <Grid item xs={6}>
                      <TextField
                        size="small"
                        label="Weight"
                        type="number"
                        value={item.weight.toFixed(4)}
                        onChange={(e) => handleWeightChange(index, e.target.value)}
                        InputProps={{
                          endAdornment: <InputAdornment position="end">%</InputAdornment>,
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            color: '#fff',
                            fontSize: '0.875rem',
                            '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                          },
                          '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem' },
                        }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        size="small"
                        label="Value"
                        type="number"
                        value={item.value.toFixed(0)}
                        onChange={(e) => handleValueChange(index, e.target.value)}
                        InputProps={{
                          startAdornment: <InputAdornment position="start">$</InputAdornment>,
                        }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            color: '#fff',
                            fontSize: '0.875rem',
                            '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                          },
                          '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem' },
                        }}
                      />
                    </Grid>
                  </Grid>
                </Paper>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {/* Portfolio Summary */}
      {portfolio.length > 0 && (
        <Box
          sx={{
            p: 2,
            backgroundColor: 'rgba(79, 195, 247, 0.1)',
            borderRadius: 1,
            border: '1px solid rgba(79, 195, 247, 0.2)',
            mb: 3,
          }}
        >
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                Total Weight
              </Typography>
              <Typography variant="h6" sx={{ color: totalWeight === 1 ? '#66bb6a' : '#ffa726' }}>
                {(totalWeight * 100).toFixed(1)}%
              </Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                Total Value
              </Typography>
              <Typography variant="h6" sx={{ color: '#fff' }}>
                ${totalValue.toLocaleString()}
              </Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                Stocks
              </Typography>
              <Typography variant="h6" sx={{ color: '#fff' }}>
                {portfolio.length}
              </Typography>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>
                Avg Position
              </Typography>
              <Typography variant="h6" sx={{ color: '#fff' }}>
                ${portfolio.length > 0 ? (totalValue / portfolio.length).toLocaleString() : '0'}
              </Typography>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Calculate Button */}
      <Button
        fullWidth
        variant="contained"
        size="large"
        onClick={onCalculate}
        disabled={isLoading || portfolio.length === 0}
        startIcon={<CalculateIcon />}
        sx={{
          py: 1.5,
          backgroundColor: '#4caf50',
          color: '#fff',
          fontWeight: 600,
          fontSize: '1.1rem',
          '&:hover': {
            backgroundColor: '#43a047',
          },
          '&:disabled': {
            backgroundColor: 'rgba(76, 175, 80, 0.3)',
            color: 'rgba(255,255,255,0.5)',
          },
        }}
      >
        {isLoading ? 'Calculating VaR...' : 'Calculate VaR'}
      </Button>
    </Paper>
  );
};

export default PortfolioInput;
