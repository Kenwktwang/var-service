"""
Pydantic schemas for API request/response validation.

This module defines all the data models used for API requests and responses,
ensuring type safety and automatic validation.
"""

from typing import List, Dict, Optional, Any, Union
from datetime import date, datetime
from enum import Enum
from pydantic import BaseModel, Field, field_validator, ConfigDict
import numpy as np


class VaRMethod(str, Enum):
    """Supported VaR calculation methods."""
    HISTORICAL = "historical"
    PARAMETRIC = "parametric"
    MONTE_CARLO = "monte_carlo"
    ALL = "all"


class StockInfo(BaseModel):
    """Stock information model."""
    model_config = ConfigDict(populate_by_name=True)
    
    ticker: str = Field(..., description="Stock ticker symbol")
    name: Optional[str] = Field(None, description="Company name")
    market: str = Field(..., description="Market (US, HK, COMMODITY)")
    currency: str = Field(default="USD", description="Trading currency")
    sector: Optional[str] = Field(None, description="Industry sector")
    
    
class StockPrice(BaseModel):
    """Stock price data model."""
    model_config = ConfigDict(populate_by_name=True)
    
    ticker: str = Field(..., description="Stock ticker symbol")
    current_price: float = Field(..., description="Current stock price")
    previous_close: Optional[float] = Field(None, description="Previous closing price")
    change_percent: Optional[float] = Field(None, description="Price change percentage")
    currency: str = Field(default="USD", description="Price currency")
    last_updated: datetime = Field(default_factory=datetime.now, description="Last update timestamp")
    
    
class VaRMetrics(BaseModel):
    """VaR calculation results for a single confidence level."""
    model_config = ConfigDict(populate_by_name=True)
    
    confidence_level: float = Field(..., description="Confidence level (e.g., 0.95 for 95%)")
    historical_var: Optional[float] = Field(None, description="Historical VaR value")
    parametric_var: Optional[float] = Field(None, description="Parametric VaR value")
    monte_carlo_var: Optional[float] = Field(None, description="Monte Carlo VaR value")
    historical_cvar: Optional[float] = Field(None, description="Historical CVaR/ES value")
    parametric_cvar: Optional[float] = Field(None, description="Parametric CVaR/ES value")
    monte_carlo_cvar: Optional[float] = Field(None, description="Monte Carlo CVaR/ES value")
    
    
class PortfolioStats(BaseModel):
    """Portfolio statistics and risk metrics."""
    model_config = ConfigDict(populate_by_name=True)
    
    portfolio_value: float = Field(..., description="Total portfolio value")
    expected_return: float = Field(..., description="Expected annual return")
    volatility: float = Field(..., description="Annual volatility (standard deviation)")
    sharpe_ratio: Optional[float] = Field(None, description="Sharpe ratio")
    beta: Optional[float] = Field(None, description="Portfolio beta")
    var_95: float = Field(..., description="VaR at 95% confidence")
    var_99: float = Field(..., description="VaR at 99% confidence")
    max_drawdown: Optional[float] = Field(None, description="Maximum drawdown")
    
    
class RiskContribution(BaseModel):
    """Risk contribution breakdown by asset."""
    model_config = ConfigDict(populate_by_name=True)
    
    ticker: str = Field(..., description="Stock ticker symbol")
    weight: float = Field(..., description="Portfolio weight")
    position_value: float = Field(..., description="Position value")
    marginal_var: float = Field(..., description="Marginal VaR contribution")
    component_var: float = Field(..., description="Component VaR contribution")
    contribution_percent: float = Field(..., description="Contribution as percentage of total VaR")
    
    
class ChartData(BaseModel):
    """Chart data for visualization."""
    model_config = ConfigDict(populate_by_name=True)
    
    chart_type: str = Field(..., description="Type of chart")
    labels: List[str] = Field(default_factory=list, description="Chart labels/categories")
    datasets: List[Dict[str, Any]] = Field(default_factory=list, description="Chart datasets")
    options: Optional[Dict[str, Any]] = Field(None, description="Chart options")
    
    
class PortfolioRequest(BaseModel):
    """Request model for VaR calculation."""
    model_config = ConfigDict(populate_by_name=True)
    
    tickers: List[str] = Field(
        ...,
        min_length=1,
        max_length=20,
        description="List of stock ticker symbols"
    )
    weights: List[float] = Field(
        ...,
        min_length=1,
        description="Portfolio weights (must sum to 1.0)"
    )
    portfolio_value: float = Field(
        ...,
        gt=0,
        description="Total portfolio value in base currency"
    )
    confidence_levels: List[float] = Field(
        default=[0.90, 0.95, 0.99],
        description="Confidence levels for VaR calculation"
    )
    period: str = Field(
        default="1y",
        description="Historical data period (e.g., '1y', '2y', '5y')"
    )
    method: VaRMethod = Field(
        default=VaRMethod.ALL,
        description="VaR calculation method"
    )
    time_horizon: int = Field(
        default=1,
        ge=1,
        le=30,
        description="VaR time horizon in trading days"
    )
    
    @field_validator('weights')
    @classmethod
    def validate_weights_sum(cls, v: List[float]) -> List[float]:
        """Validate that weights sum to approximately 1.0."""
        total = sum(v)
        if not 0.99 <= total <= 1.01:
            raise ValueError(f"Weights must sum to 1.0, got {total}")
        return v
    
    @field_validator('tickers', 'weights')
    @classmethod
    def validate_same_length(cls, v: List, info) -> List:
        """Validate that tickers and weights have the same length."""
        # This validation is handled in the endpoint
        return v
    
    @field_validator('confidence_levels')
    @classmethod
    def validate_confidence_levels(cls, v: List[float]) -> List[float]:
        """Validate confidence levels are between 0 and 1."""
        for level in v:
            if not 0 < level < 1:
                raise ValueError(f"Confidence level must be between 0 and 1, got {level}")
        return v


class VaRResponse(BaseModel):
    """Response model for VaR calculation."""
    model_config = ConfigDict(populate_by_name=True)
    
    success: bool = Field(default=True, description="Request success status")
    message: Optional[str] = Field(None, description="Status message")
    portfolio_request: PortfolioRequest = Field(..., description="Original request")
    var_metrics: List[VaRMetrics] = Field(..., description="VaR metrics by confidence level")
    portfolio_stats: PortfolioStats = Field(..., description="Portfolio statistics")
    risk_contributions: List[RiskContribution] = Field(..., description="Risk contribution by asset")
    charts_data: Dict[str, ChartData] = Field(default_factory=dict, description="Visualization data")
    calculation_time_ms: Optional[float] = Field(None, description="Calculation time in milliseconds")
    timestamp: datetime = Field(default_factory=datetime.now, description="Response timestamp")


class HealthResponse(BaseModel):
    """Health check response model."""
    model_config = ConfigDict(populate_by_name=True)
    
    status: str = Field(..., description="Service status")
    version: str = Field(..., description="API version")
    timestamp: datetime = Field(default_factory=datetime.now, description="Current timestamp")
    uptime_seconds: Optional[float] = Field(None, description="Service uptime in seconds")
    

class ReportRequest(BaseModel):
    """Request model for report generation."""
    model_config = ConfigDict(populate_by_name=True)
    
    portfolio_request: PortfolioRequest = Field(..., description="Portfolio configuration")
    var_response: VaRResponse = Field(..., description="VaR calculation results")
    report_type: str = Field(
        default="pdf",
        pattern="^(pdf|excel|csv)$",
        description="Report format (pdf, excel, csv)"
    )
    include_charts: bool = Field(default=True, description="Include charts in report")
    custom_title: Optional[str] = Field(None, description="Custom report title")
    

class ReportResponse(BaseModel):
    """Response model for report generation."""
    model_config = ConfigDict(populate_by_name=True)
    
    success: bool = Field(..., description="Report generation success status")
    message: str = Field(..., description="Status message")
    report_url: Optional[str] = Field(None, description="Download URL for the report")
    report_format: str = Field(..., description="Report format")
    file_size_bytes: Optional[int] = Field(None, description="Report file size in bytes")
    generated_at: datetime = Field(default_factory=datetime.now, description="Generation timestamp")
    

class ErrorResponse(BaseModel):
    """Error response model."""
    model_config = ConfigDict(populate_by_name=True)
    
    success: bool = Field(default=False, description="Request success status")
    error_code: str = Field(..., description="Error code")
    message: str = Field(..., description="Error message")
    details: Optional[Dict[str, Any]] = Field(None, description="Additional error details")
    timestamp: datetime = Field(default_factory=datetime.now, description="Error timestamp")
