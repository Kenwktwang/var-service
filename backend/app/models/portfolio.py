"""
Portfolio data models for internal use.

This module defines the internal data structures used for portfolio
management and risk calculations.
"""

from typing import List, Dict, Optional, Any
from datetime import datetime
from dataclasses import dataclass, field
import numpy as np
import pandas as pd


@dataclass
class PortfolioAsset:
    """
    Represents a single asset in a portfolio.
    
    Attributes:
        ticker: Stock ticker symbol
        weight: Portfolio weight (0-1)
        position_value: Monetary value of the position
        price_data: Historical price data
        returns: Historical returns series
    """
    ticker: str
    weight: float
    position_value: float
    price_data: pd.Series = field(repr=False)
    returns: pd.Series = field(repr=False)
    current_price: Optional[float] = None
    volatility: Optional[float] = None
    expected_return: Optional[float] = None
    
    def __post_init__(self):
        """Calculate derived metrics after initialization."""
        if self.current_price is None and not self.price_data.empty:
            self.current_price = self.price_data.iloc[-1]
        
        if self.volatility is None and not self.returns.empty:
            self.volatility = self.returns.std() * np.sqrt(252)  # Annualized
        
        if self.expected_return is None and not self.returns.empty:
            self.expected_return = self.returns.mean() * 252  # Annualized
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert asset to dictionary representation."""
        return {
            "ticker": self.ticker,
            "weight": self.weight,
            "position_value": self.position_value,
            "current_price": self.current_price,
            "volatility": self.volatility,
            "expected_return": self.expected_return,
        }


@dataclass
class Portfolio:
    """
    Represents a portfolio of assets.
    
    Attributes:
        assets: List of portfolio assets
        portfolio_value: Total portfolio value
        weights: Array of portfolio weights
        confidence_levels: Confidence levels for VaR calculations
        period: Historical data period
    """
    assets: List[PortfolioAsset]
    portfolio_value: float
    weights: np.ndarray = field(repr=False)
    confidence_levels: List[float] = field(default_factory=lambda: [0.90, 0.95, 0.99])
    period: str = "1y"
    time_horizon: int = 1
    
    # Cached calculations
    _covariance_matrix: Optional[np.ndarray] = field(default=None, repr=False)
    _correlation_matrix: Optional[np.ndarray] = field(default=None, repr=False)
    _portfolio_returns: Optional[pd.Series] = field(default=None, repr=False)
    
    def __post_init__(self):
        """Validate portfolio initialization."""
        if len(self.assets) != len(self.weights):
            raise ValueError("Number of assets must match number of weights")
        
        if not np.isclose(np.sum(self.weights), 1.0, atol=0.01):
            raise ValueError("Portfolio weights must sum to 1.0")
    
    @property
    def tickers(self) -> List[str]:
        """Get list of ticker symbols."""
        return [asset.ticker for asset in self.assets]
    
    @property
    def num_assets(self) -> int:
        """Get number of assets in portfolio."""
        return len(self.assets)
    
    @property
    def covariance_matrix(self) -> np.ndarray:
        """Calculate or return cached covariance matrix."""
        if self._covariance_matrix is None:
            returns_df = pd.DataFrame({asset.ticker: asset.returns for asset in self.assets})
            self._covariance_matrix = returns_df.cov().values * 252  # Annualized
        return self._covariance_matrix
    
    @property
    def correlation_matrix(self) -> np.ndarray:
        """Calculate or return cached correlation matrix."""
        if self._correlation_matrix is None:
            returns_df = pd.DataFrame({asset.ticker: asset.returns for asset in self.assets})
            self._correlation_matrix = returns_df.corr().values
        return self._correlation_matrix
    
    @property
    def portfolio_returns(self) -> pd.Series:
        """Calculate or return cached portfolio returns."""
        if self._portfolio_returns is None:
            returns_df = pd.DataFrame({asset.ticker: asset.returns for asset in self.assets})
            self._portfolio_returns = (returns_df * self.weights).sum(axis=1)
        return self._portfolio_returns
    
    @property
    def portfolio_volatility(self) -> float:
        """Calculate portfolio volatility (annualized standard deviation)."""
        return np.sqrt(
            np.dot(self.weights.T, np.dot(self.covariance_matrix, self.weights))
        )
    
    @property
    def portfolio_expected_return(self) -> float:
        """Calculate portfolio expected return (annualized)."""
        individual_returns = np.array([asset.expected_return or 0 for asset in self.assets])
        return np.dot(self.weights, individual_returns)
    
    @property
    def portfolio_variance(self) -> float:
        """Calculate portfolio variance."""
        return self.portfolio_volatility ** 2
    
    def get_asset_returns_matrix(self) -> np.ndarray:
        """Get returns matrix for all assets."""
        return np.array([asset.returns.values for asset in self.assets]).T
    
    def get_asset_volatilities(self) -> np.ndarray:
        """Get volatility array for all assets."""
        return np.array([asset.volatility or 0 for asset in self.assets])
    
    def get_asset_expected_returns(self) -> np.ndarray:
        """Get expected returns array for all assets."""
        return np.array([asset.expected_return or 0 for asset in self.assets])
    
    def calculate_marginal_var(self, confidence_level: float = 0.95) -> np.ndarray:
        """
        Calculate marginal VaR for each asset.
        
        Marginal VaR represents the change in portfolio VaR for a small
        change in the position of each asset.
        
        Args:
            confidence_level: Confidence level for VaR calculation
            
        Returns:
            Array of marginal VaR values for each asset
        """
        from scipy import stats
        
        z_score = stats.norm.ppf(1 - confidence_level)
        marginal_var = z_score * (
            np.dot(self.covariance_matrix, self.weights) / self.portfolio_volatility
        )
        return marginal_var
    
    def calculate_component_var(self, confidence_level: float = 0.95) -> np.ndarray:
        """
        Calculate component VaR for each asset.
        
        Component VaR represents the contribution of each asset to the
        total portfolio VaR.
        
        Args:
            confidence_level: Confidence level for VaR calculation
            
        Returns:
            Array of component VaR values for each asset
        """
        marginal_var = self.calculate_marginal_var(confidence_level)
        component_var = self.weights * marginal_var * self.portfolio_value
        return component_var
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert portfolio to dictionary representation."""
        return {
            "tickers": self.tickers,
            "portfolio_value": self.portfolio_value,
            "weights": self.weights.tolist(),
            "num_assets": self.num_assets,
            "confidence_levels": self.confidence_levels,
            "period": self.period,
            "time_horizon": self.time_horizon,
            "portfolio_volatility": self.portfolio_volatility,
            "portfolio_expected_return": self.portfolio_expected_return,
            "assets": [asset.to_dict() for asset in self.assets],
        }
