"""
VaR (Value at Risk) calculation engine.

This module provides comprehensive VaR calculation capabilities using three methods:
1. Historical VaR - Based on historical returns distribution
2. Parametric VaR - Based on normal distribution assumption
3. Monte Carlo VaR - Based on simulated price paths
"""

import logging
from typing import List, Dict, Optional, Tuple, Any
from dataclasses import dataclass
from datetime import datetime
import numpy as np
import pandas as pd
from scipy import stats

from app.config import settings
from app.models.portfolio import Portfolio, PortfolioAsset
from app.models.schemas import (
    VaRMetrics, PortfolioStats, RiskContribution, 
    ChartData, PortfolioRequest
)
from app.services.data_fetcher import DataFetcher, DataFetcherError

# Configure logging
logger = logging.getLogger(__name__)


class VaRCalculationError(Exception):
    """Custom exception for VaR calculation errors."""
    pass


@dataclass
class VaRResult:
    """Internal VaR calculation result."""
    var_value: float
    cvar_value: float
    confidence_level: float
    method: str


class VaREngine:
    """
    Value at Risk calculation engine.
    
    This class provides methods to calculate VaR using different approaches:
    - Historical VaR: Uses actual historical returns
    - Parametric VaR: Assumes normal distribution
    - Monte Carlo VaR: Uses simulation
    
    Also calculates CVaR (Conditional VaR / Expected Shortfall) and
    risk contributions for portfolio analysis.
    """
    
    def __init__(self, data_fetcher: Optional[DataFetcher] = None):
        """
        Initialize the VaR engine.
        
        Args:
            data_fetcher: DataFetcher instance (creates new if None)
        """
        self.data_fetcher = data_fetcher or DataFetcher()
        self.trading_days_per_year = settings.TRADING_DAYS_PER_YEAR
        self.monte_carlo_simulations = settings.MONTE_CARLO_SIMULATIONS
        logger.info("VaREngine initialized")
    
    def create_portfolio(
        self,
        tickers: List[str],
        weights: List[float],
        portfolio_value: float,
        period: str = "1y",
        confidence_levels: Optional[List[float]] = None,
        time_horizon: int = 1
    ) -> Portfolio:
        """
        Create a Portfolio object from tickers and weights.
        
        Args:
            tickers: List of ticker symbols
            weights: List of portfolio weights
            portfolio_value: Total portfolio value
            period: Historical data period
            confidence_levels: Confidence levels for VaR
            time_horizon: VaR time horizon in trading days
            
        Returns:
            Portfolio object ready for VaR calculations
        """
        logger.info(f"Creating portfolio with {len(tickers)} assets")
        
        # Fetch historical data for all tickers
        try:
            price_data_dict = self.data_fetcher.fetch_multiple_stocks(tickers, period)
        except DataFetcherError as e:
            raise VaRCalculationError(f"Failed to fetch price data: {str(e)}")
        
        # Create portfolio assets
        assets = []
        for i, ticker in enumerate(tickers):
            if ticker not in price_data_dict:
                logger.warning(f"Skipping {ticker} - no data available")
                continue
            
            price_data = price_data_dict[ticker]
            returns = self.data_fetcher.calculate_returns(price_data)
            position_value = portfolio_value * weights[i]
            
            asset = PortfolioAsset(
                ticker=ticker,
                weight=weights[i],
                position_value=position_value,
                price_data=price_data['Close'],
                returns=returns
            )
            assets.append(asset)
        
        if not assets:
            raise VaRCalculationError("No valid assets in portfolio")
        
        # Normalize weights if some assets were skipped
        total_weight = sum(asset.weight for asset in assets)
        if total_weight < 0.99:
            logger.warning(f"Normalizing weights from {total_weight} to 1.0")
            for asset in assets:
                asset.weight /= total_weight
                asset.position_value = portfolio_value * asset.weight
        
        weights_array = np.array([asset.weight for asset in assets])
        
        return Portfolio(
            assets=assets,
            portfolio_value=portfolio_value,
            weights=weights_array,
            confidence_levels=confidence_levels or settings.DEFAULT_CONFIDENCE_LEVELS,
            period=period,
            time_horizon=time_horizon
        )
    
    def calculate_historical_var(
        self,
        portfolio: Portfolio,
        confidence_level: float
    ) -> VaRResult:
        """
        Calculate Historical VaR.
        
        Uses the historical returns distribution to estimate VaR.
        
        Args:
            portfolio: Portfolio object
            confidence_level: Confidence level (e.g., 0.95)
            
        Returns:
            VaRResult with VaR and CVaR values
        """
        returns = portfolio.portfolio_returns
        
        if len(returns) < 30:
            raise VaRCalculationError("Insufficient historical data (need at least 30 observations)")
        
        # Calculate VaR as the percentile of returns
        var_percentile = (1 - confidence_level) * 100
        daily_var = np.percentile(returns, var_percentile)
        
        # Scale to time horizon
        var_return = daily_var * np.sqrt(portfolio.time_horizon)
        
        # Convert to monetary value
        var_value = abs(var_return * portfolio.portfolio_value)
        
        # Calculate CVaR (Expected Shortfall)
        cvar_return = returns[returns <= daily_var].mean()
        if np.isnan(cvar_return):
            cvar_return = daily_var  # Fallback if no returns below VaR
        
        cvar_return_scaled = cvar_return * np.sqrt(portfolio.time_horizon)
        cvar_value = abs(cvar_return_scaled * portfolio.portfolio_value)
        
        return VaRResult(
            var_value=var_value,
            cvar_value=cvar_value,
            confidence_level=confidence_level,
            method="historical"
        )
    
    def calculate_parametric_var(
        self,
        portfolio: Portfolio,
        confidence_level: float
    ) -> VaRResult:
        """
        Calculate Parametric (Variance-Covariance) VaR.
        
        Assumes returns follow a normal distribution.
        
        Args:
            portfolio: Portfolio object
            confidence_level: Confidence level (e.g., 0.95)
            
        Returns:
            VaRResult with VaR and CVaR values
        """
        # Get portfolio statistics
        portfolio_vol = portfolio.portfolio_volatility
        portfolio_return = portfolio.portfolio_expected_return
        
        # Calculate daily statistics
        daily_vol = portfolio_vol / np.sqrt(self.trading_days_per_year)
        daily_return = portfolio_return / self.trading_days_per_year
        
        # Scale to time horizon
        horizon_vol = daily_vol * np.sqrt(portfolio.time_horizon)
        horizon_return = daily_return * portfolio.time_horizon
        
        # Get z-score for confidence level
        z_score = stats.norm.ppf(1 - confidence_level)
        
        # Calculate VaR
        var_return = horizon_return + z_score * horizon_vol
        var_value = abs(var_return * portfolio.portfolio_value)
        
        # Calculate CVaR for normal distribution
        # CVaR = μ - σ * φ(z) / (1 - α)
        # where φ(z) is the standard normal PDF at z
        phi_z = stats.norm.pdf(z_score)
        cvar_return = horizon_return - horizon_vol * phi_z / (1 - confidence_level)
        cvar_value = abs(cvar_return * portfolio.portfolio_value)
        
        return VaRResult(
            var_value=var_value,
            cvar_value=cvar_value,
            confidence_level=confidence_level,
            method="parametric"
        )
    
    def calculate_monte_carlo_var(
        self,
        portfolio: Portfolio,
        confidence_level: float
    ) -> VaRResult:
        """
        Calculate Monte Carlo VaR.
        
        Uses simulation to estimate VaR.
        
        Args:
            portfolio: Portfolio object
            confidence_level: Confidence level (e.g., 0.95)
            
        Returns:
            VaRResult with VaR and CVaR values
        """
        num_simulations = self.monte_carlo_simulations
        num_assets = portfolio.num_assets
        
        # Get parameters
        weights = portfolio.weights
        expected_returns = portfolio.get_asset_expected_returns() / self.trading_days_per_year
        cov_matrix = portfolio.covariance_matrix / self.trading_days_per_year
        
        # Generate correlated random returns
        # Using Cholesky decomposition
        try:
            L = np.linalg.cholesky(cov_matrix)
        except np.linalg.LinAlgError:
            # If covariance matrix is not positive definite, use eigenvalue decomposition
            eigenvalues, eigenvectors = np.linalg.eigh(cov_matrix)
            eigenvalues = np.maximum(eigenvalues, 1e-10)  # Ensure positive
            L = eigenvectors @ np.diag(np.sqrt(eigenvalues))
        
        # Generate random returns
        random_returns = np.random.standard_normal((num_simulations, num_assets))
        correlated_returns = random_returns @ L.T + expected_returns
        
        # Calculate portfolio returns
        portfolio_returns_sim = correlated_returns @ weights
        
        # Scale to time horizon
        portfolio_returns_sim = portfolio_returns_sim * portfolio.time_horizon
        
        # Calculate VaR
        var_percentile = (1 - confidence_level) * 100
        var_return = np.percentile(portfolio_returns_sim, var_percentile)
        var_value = abs(var_return * portfolio.portfolio_value)
        
        # Calculate CVaR
        cvar_return = portfolio_returns_sim[portfolio_returns_sim <= var_return].mean()
        if np.isnan(cvar_return):
            cvar_return = var_return
        cvar_value = abs(cvar_return * portfolio.portfolio_value)
        
        return VaRResult(
            var_value=var_value,
            cvar_value=cvar_value,
            confidence_level=confidence_level,
            method="monte_carlo"
        )
    
    def calculate_all_var_metrics(
        self,
        portfolio: Portfolio
    ) -> List[VaRMetrics]:
        """
        Calculate VaR metrics for all confidence levels and methods.
        
        Args:
            portfolio: Portfolio object
            
        Returns:
            List of VaRMetrics for each confidence level
        """
        metrics = []
        
        for confidence_level in portfolio.confidence_levels:
            var_metrics = VaRMetrics(confidence_level=confidence_level)
            
            # Historical VaR
            try:
                hist_result = self.calculate_historical_var(portfolio, confidence_level)
                var_metrics.historical_var = round(hist_result.var_value, 2)
                var_metrics.historical_cvar = round(hist_result.cvar_value, 2)
            except Exception as e:
                logger.warning(f"Historical VaR calculation failed: {str(e)}")
            
            # Parametric VaR
            try:
                param_result = self.calculate_parametric_var(portfolio, confidence_level)
                var_metrics.parametric_var = round(param_result.var_value, 2)
                var_metrics.parametric_cvar = round(param_result.cvar_value, 2)
            except Exception as e:
                logger.warning(f"Parametric VaR calculation failed: {str(e)}")
            
            # Monte Carlo VaR
            try:
                mc_result = self.calculate_monte_carlo_var(portfolio, confidence_level)
                var_metrics.monte_carlo_var = round(mc_result.var_value, 2)
                var_metrics.monte_carlo_cvar = round(mc_result.cvar_value, 2)
            except Exception as e:
                logger.warning(f"Monte Carlo VaR calculation failed: {str(e)}")
            
            metrics.append(var_metrics)
        
        return metrics
    
    def calculate_portfolio_stats(self, portfolio: Portfolio) -> PortfolioStats:
        """
        Calculate comprehensive portfolio statistics.
        
        Args:
            portfolio: Portfolio object
            
        Returns:
            PortfolioStats with key metrics
        """
        returns = portfolio.portfolio_returns
        
        # Calculate metrics
        expected_return = portfolio.portfolio_expected_return
        volatility = portfolio.portfolio_volatility
        
        # Sharpe ratio (assuming 2% risk-free rate)
        risk_free_rate = settings.RISK_FREE_RATE
        sharpe_ratio = (expected_return - risk_free_rate) / volatility if volatility > 0 else 0
        
        # Maximum drawdown
        cumulative = (1 + returns).cumprod()
        running_max = cumulative.expanding().max()
        drawdown = (cumulative - running_max) / running_max
        max_drawdown = abs(drawdown.min())
        
        # Get VaR at 95% and 99%
        try:
            var_95_result = self.calculate_historical_var(portfolio, 0.95)
            var_99_result = self.calculate_historical_var(portfolio, 0.99)
            var_95 = var_95_result.var_value
            var_99 = var_99_result.var_value
        except:
            var_95 = 0
            var_99 = 0
        
        return PortfolioStats(
            portfolio_value=portfolio.portfolio_value,
            expected_return=round(expected_return * 100, 4),  # As percentage
            volatility=round(volatility * 100, 4),  # As percentage
            sharpe_ratio=round(sharpe_ratio, 4),
            beta=None,  # Would require market data
            var_95=round(var_95, 2),
            var_99=round(var_99, 2),
            max_drawdown=round(max_drawdown * 100, 4)  # As percentage
        )
    
    def calculate_risk_contributions(
        self,
        portfolio: Portfolio,
        confidence_level: float = 0.95
    ) -> List[RiskContribution]:
        """
        Calculate risk contribution for each asset.
        
        Args:
            portfolio: Portfolio object
            confidence_level: Confidence level for VaR
            
        Returns:
            List of RiskContribution for each asset
        """
        contributions = []
        
        # Calculate marginal and component VaR
        marginal_vars = portfolio.calculate_marginal_var(confidence_level)
        component_vars = portfolio.calculate_component_var(confidence_level)
        
        # Total VaR for percentage calculation
        total_var = component_vars.sum()
        
        for i, asset in enumerate(portfolio.assets):
            contribution = RiskContribution(
                ticker=asset.ticker,
                weight=round(asset.weight, 4),
                position_value=round(asset.position_value, 2),
                marginal_var=round(marginal_vars[i], 6),
                component_var=round(component_vars[i], 2),
                contribution_percent=round(
                    (component_vars[i] / total_var * 100) if total_var > 0 else 0, 2
                )
            )
            contributions.append(contribution)
        
        return contributions
    
    def generate_chart_data(
        self,
        portfolio: Portfolio,
        var_metrics: List[VaRMetrics]
    ) -> Dict[str, ChartData]:
        """
        Generate chart data for visualization.
        
        Args:
            portfolio: Portfolio object
            var_metrics: List of VaR metrics
            
        Returns:
            Dictionary of chart data
        """
        charts = {}
        
        # 1. Portfolio Composition Pie Chart
        charts["portfolio_composition"] = ChartData(
            chart_type="pie",
            labels=[asset.ticker for asset in portfolio.assets],
            datasets=[{
                "label": "Portfolio Weight",
                "data": [asset.weight for asset in portfolio.assets],
                "backgroundColor": self._generate_colors(len(portfolio.assets))
            }]
        )
        
        # 2. VaR Comparison Bar Chart
        confidence_labels = [f"{int(m.confidence_level * 100)}%" for m in var_metrics]
        charts["var_comparison"] = ChartData(
            chart_type="bar",
            labels=confidence_labels,
            datasets=[
                {
                    "label": "Historical VaR",
                    "data": [m.historical_var for m in var_metrics],
                    "backgroundColor": "rgba(54, 162, 235, 0.8)"
                },
                {
                    "label": "Parametric VaR",
                    "data": [m.parametric_var for m in var_metrics],
                    "backgroundColor": "rgba(255, 99, 132, 0.8)"
                },
                {
                    "label": "Monte Carlo VaR",
                    "data": [m.monte_carlo_var for m in var_metrics],
                    "backgroundColor": "rgba(75, 192, 192, 0.8)"
                }
            ]
        )
        
        # 3. Risk Contribution Bar Chart
        contributions = self.calculate_risk_contributions(portfolio)
        charts["risk_contribution"] = ChartData(
            chart_type="bar",
            labels=[c.ticker for c in contributions],
            datasets=[{
                "label": "Risk Contribution (%)",
                "data": [c.contribution_percent for c in contributions],
                "backgroundColor": "rgba(255, 159, 64, 0.8)"
            }]
        )
        
        # 4. Returns Distribution Histogram
        returns = portfolio.portfolio_returns
        hist, bins = np.histogram(returns, bins=50)
        bin_labels = [f"{bins[i]:.4f} to {bins[i+1]:.4f}" for i in range(len(bins)-1)]
        charts["returns_distribution"] = ChartData(
            chart_type="bar",
            labels=bin_labels,
            datasets=[{
                "label": "Frequency",
                "data": hist.tolist(),
                "backgroundColor": "rgba(153, 102, 255, 0.5)"
            }]
        )
        
        # 5. Historical Price Chart
        price_data = {}
        for asset in portfolio.assets:
            prices = asset.price_data
            price_data[asset.ticker] = {
                "dates": prices.index.strftime('%Y-%m-%d').tolist(),
                "prices": prices.tolist()
            }
        charts["historical_prices"] = ChartData(
            chart_type="line",
            labels=price_data[portfolio.assets[0].ticker]["dates"],
            datasets=[
                {
                    "label": ticker,
                    "data": data["prices"]
                }
                for ticker, data in price_data.items()
            ]
        )
        
        return charts
    
    def _generate_colors(self, n: int) -> List[str]:
        """Generate distinct colors for charts."""
        colors = [
            "rgba(255, 99, 132, 0.8)",
            "rgba(54, 162, 235, 0.8)",
            "rgba(255, 206, 86, 0.8)",
            "rgba(75, 192, 192, 0.8)",
            "rgba(153, 102, 255, 0.8)",
            "rgba(255, 159, 64, 0.8)",
            "rgba(199, 199, 199, 0.8)",
            "rgba(83, 102, 255, 0.8)",
            "rgba(255, 99, 255, 0.8)",
            "rgba(99, 255, 132, 0.8)",
        ]
        # Repeat colors if needed
        return [colors[i % len(colors)] for i in range(n)]
    
    def calculate_var_for_request(
        self,
        request: PortfolioRequest
    ) -> Dict[str, Any]:
        """
        Main entry point: Calculate VaR for a portfolio request.
        
        Args:
            request: PortfolioRequest with portfolio configuration
            
        Returns:
            Dictionary with all VaR calculation results
        """
        start_time = datetime.now()
        
        logger.info(f"Starting VaR calculation for portfolio: {request.tickers}")
        
        # Create portfolio
        portfolio = self.create_portfolio(
            tickers=request.tickers,
            weights=request.weights,
            portfolio_value=request.portfolio_value,
            period=request.period,
            confidence_levels=request.confidence_levels,
            time_horizon=request.time_horizon
        )
        
        # Calculate VaR metrics
        var_metrics = self.calculate_all_var_metrics(portfolio)
        
        # Calculate portfolio statistics
        portfolio_stats = self.calculate_portfolio_stats(portfolio)
        
        # Calculate risk contributions
        risk_contributions = self.calculate_risk_contributions(portfolio)
        
        # Generate chart data
        charts_data = self.generate_chart_data(portfolio, var_metrics)
        
        # Calculate processing time
        calculation_time = (datetime.now() - start_time).total_seconds() * 1000
        
        logger.info(f"VaR calculation completed in {calculation_time:.2f}ms")
        
        return {
            "var_metrics": var_metrics,
            "portfolio_stats": portfolio_stats,
            "risk_contributions": risk_contributions,
            "charts_data": charts_data,
            "calculation_time_ms": round(calculation_time, 2)
        }


# Singleton instance
var_engine = VaREngine()
