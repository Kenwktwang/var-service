"""
Configuration settings for the VaR Calculator backend.

This module contains all configuration settings including API settings,
data source configurations, and calculation parameters.
"""

import os
from typing import List, Optional
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # API Settings
    API_V1_PREFIX: str = "/api/v1"
    PROJECT_NAME: str = "VaR Calculator API"
    PROJECT_DESCRIPTION: str = "Financial risk analysis tool for calculating Value at Risk (VaR)"
    VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    # CORS Settings
    CORS_ORIGINS: List[str] = ["*"]
    CORS_ALLOW_CREDENTIALS: bool = True
    CORS_ALLOW_METHODS: List[str] = ["*"]
    CORS_ALLOW_HEADERS: List[str] = ["*"]
    
    # Server Settings
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    # Data Fetching Settings
    DEFAULT_PERIOD: str = "1y"  # Default data period (1 year)
    DEFAULT_INTERVAL: str = "1d"  # Default interval (daily)
    MAX_TICKERS_PER_REQUEST: int = 20  # Maximum tickers in a single request
    CACHE_TTL: int = 300  # Cache time-to-live in seconds (5 minutes)
    
    # VaR Calculation Settings
    DEFAULT_CONFIDENCE_LEVELS: List[float] = [0.90, 0.95, 0.99]
    MONTE_CARLO_SIMULATIONS: int = 100000
    RISK_FREE_RATE: float = 0.02  # 2% annual risk-free rate
    TRADING_DAYS_PER_YEAR: int = 252
    
    # Report Settings
    REPORTS_DIR: str = "reports"
    MAX_REPORT_SIZE_MB: int = 50
    
    # Logging Settings
    LOG_LEVEL: str = "INFO"
    LOG_FORMAT: str = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
    
    # Market Data Settings
    HK_STOCK_SUFFIX: str = ".HK"
    COMMODITY_TICKERS: dict = {
        "GOLD": "GC=F",      # Gold Futures
        "SILVER": "SI=F",    # Silver Futures
        "OIL": "CL=F",       # Crude Oil Futures
        "NATURAL_GAS": "NG=F",  # Natural Gas Futures
    }
    
    # Supported Markets
    SUPPORTED_MARKETS: List[str] = ["US", "HK", "COMMODITY"]
    
    class Config:
        """Pydantic configuration."""
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    """
    Get cached settings instance.
    
    Returns:
        Settings: Application settings instance
    """
    return Settings()


# Global settings instance
settings = get_settings()
