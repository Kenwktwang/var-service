"""
Data fetching service for stock and commodity prices.

This module provides functionality to fetch historical and current price data
for stocks and commodities using yfinance.
"""

import logging
from typing import List, Dict, Optional, Tuple
from datetime import datetime, timedelta
import yfinance as yf
import pandas as pd
import numpy as np
from functools import lru_cache

from app.config import settings
from app.models.schemas import StockInfo, StockPrice

# Configure logging
logger = logging.getLogger(__name__)


class DataFetcherError(Exception):
    """Custom exception for data fetching errors."""
    pass


class DataFetcher:
    """
    Service for fetching stock and commodity price data.
    
    This class provides methods to fetch historical price data, current prices,
    and stock information for various markets including US stocks, HK stocks,
    and commodities like Gold and Silver.
    """
    
    # Commodity ticker mappings
    COMMODITY_MAP = {
        "GOLD": "GC=F",
        "SILVER": "SI=F",
        "OIL": "CL=F",
        "CRUDE_OIL": "CL=F",
        "NATURAL_GAS": "NG=F",
        "COPPER": "HG=F",
        "PLATINUM": "PL=F",
        "PALLADIUM": "PA=F",
    }
    
    # Market identifiers
    HK_SUFFIX = ".HK"
    
    def __init__(self):
        """Initialize the data fetcher."""
        self._cache: Dict[str, pd.DataFrame] = {}
        logger.info("DataFetcher initialized")
    
    def _normalize_ticker(self, ticker: str) -> str:
        """
        Normalize ticker symbol for yfinance.
        
        Args:
            ticker: Raw ticker symbol
            
        Returns:
            Normalized ticker symbol for yfinance
        """
        ticker_upper = ticker.upper().strip()
        
        # Check if it's a commodity
        if ticker_upper in self.COMMODITY_MAP:
            return self.COMMODITY_MAP[ticker_upper]
        
        # Check if it's already a futures ticker
        if ticker_upper.endswith("=F"):
            return ticker_upper
        
        # HK stocks: if it looks like a HK stock code (4-5 digits)
        if ticker_upper.isdigit() and 4 <= len(ticker_upper) <= 5:
            return f"{ticker_upper.zfill(4)}.HK"
        
        # If already has .HK suffix
        if ticker_upper.endswith(self.HK_SUFFIX):
            return ticker_upper
        
        # Default: return as-is (US stocks)
        return ticker_upper
    
    def _get_market(self, ticker: str) -> str:
        """
        Determine the market for a ticker.
        
        Args:
            ticker: Ticker symbol
            
        Returns:
            Market identifier (US, HK, COMMODITY)
        """
        normalized = self._normalize_ticker(ticker)
        
        if normalized.endswith("=F"):
            return "COMMODITY"
        elif normalized.endswith(self.HK_SUFFIX):
            return "HK"
        else:
            return "US"
    
    def _get_cache_key(self, ticker: str, period: str, interval: str) -> str:
        """Generate cache key for data."""
        return f"{ticker}_{period}_{interval}"
    
    def fetch_historical_data(
        self,
        ticker: str,
        period: str = "1y",
        interval: str = "1d"
    ) -> pd.DataFrame:
        """
        Fetch historical price data for a ticker.
        
        Args:
            ticker: Stock ticker symbol
            period: Data period (e.g., '1d', '5d', '1mo', '3mo', '6mo', '1y', '2y', '5y', '10y', 'ytd', 'max')
            interval: Data interval (e.g., '1m', '2m', '5m', '15m', '30m', '60m', '90m', '1h', '1d', '5d', '1wk', '1mo', '3mo')
            
        Returns:
            DataFrame with historical price data
            
        Raises:
            DataFetcherError: If data fetching fails
        """
        normalized_ticker = self._normalize_ticker(ticker)
        cache_key = self._get_cache_key(normalized_ticker, period, interval)
        
        # Check cache
        if cache_key in self._cache:
            logger.debug(f"Using cached data for {ticker}")
            return self._cache[cache_key]
        
        try:
            logger.info(f"Fetching historical data for {ticker} (normalized: {normalized_ticker})")
            
            stock = yf.Ticker(normalized_ticker)
            data = stock.history(period=period, interval=interval)
            
            if data.empty:
                raise DataFetcherError(f"No data available for ticker: {ticker}")
            
            # Cache the data
            self._cache[cache_key] = data
            
            logger.info(f"Successfully fetched {len(data)} records for {ticker}")
            return data
            
        except Exception as e:
            logger.error(f"Error fetching data for {ticker}: {str(e)}")
            raise DataFetcherError(f"Failed to fetch data for {ticker}: {str(e)}")
    
    def fetch_multiple_stocks(
        self,
        tickers: List[str],
        period: str = "1y",
        interval: str = "1d"
    ) -> Dict[str, pd.DataFrame]:
        """
        Fetch historical data for multiple stocks.
        
        Args:
            tickers: List of ticker symbols
            period: Data period
            interval: Data interval
            
        Returns:
            Dictionary mapping tickers to their historical data
        """
        results = {}
        errors = []
        
        for ticker in tickers:
            try:
                data = self.fetch_historical_data(ticker, period, interval)
                results[ticker] = data
            except DataFetcherError as e:
                logger.warning(f"Failed to fetch {ticker}: {str(e)}")
                errors.append(f"{ticker}: {str(e)}")
        
        if not results:
            raise DataFetcherError(f"Failed to fetch data for all tickers. Errors: {'; '.join(errors)}")
        
        if errors:
            logger.warning(f"Partial success. Failed tickers: {'; '.join(errors)}")
        
        return results
    
    def get_current_price(self, ticker: str) -> StockPrice:
        """
        Get current price information for a ticker.
        
        Args:
            ticker: Stock ticker symbol
            
        Returns:
            StockPrice object with current price information
        """
        normalized_ticker = self._normalize_ticker(ticker)
        
        try:
            stock = yf.Ticker(normalized_ticker)
            info = stock.info
            
            # Get current price
            current_price = info.get('regularMarketPrice') or info.get('currentPrice')
            previous_close = info.get('regularMarketPreviousClose') or info.get('previousClose')
            
            if current_price is None:
                # Fallback to historical data
                hist = stock.history(period="5d")
                if not hist.empty:
                    current_price = hist['Close'].iloc[-1]
                    previous_close = hist['Close'].iloc[-2] if len(hist) > 1 else current_price
            
            # Calculate change percentage
            change_percent = None
            if current_price and previous_close:
                change_percent = ((current_price - previous_close) / previous_close) * 100
            
            return StockPrice(
                ticker=ticker,
                current_price=round(current_price, 4) if current_price else 0.0,
                previous_close=round(previous_close, 4) if previous_close else None,
                change_percent=round(change_percent, 4) if change_percent else None,
                currency=info.get('currency', 'USD'),
                last_updated=datetime.now()
            )
            
        except Exception as e:
            logger.error(f"Error getting current price for {ticker}: {str(e)}")
            raise DataFetcherError(f"Failed to get current price for {ticker}: {str(e)}")
    
    def get_stock_info(self, ticker: str) -> StockInfo:
        """
        Get information about a stock.
        
        Args:
            ticker: Stock ticker symbol
            
        Returns:
            StockInfo object with stock information
        """
        normalized_ticker = self._normalize_ticker(ticker)
        market = self._get_market(ticker)
        
        try:
            stock = yf.Ticker(normalized_ticker)
            info = stock.info
            
            return StockInfo(
                ticker=ticker,
                name=info.get('longName') or info.get('shortName'),
                market=market,
                currency=info.get('currency', 'USD'),
                sector=info.get('sector')
            )
            
        except Exception as e:
            logger.error(f"Error getting stock info for {ticker}: {str(e)}")
            # Return basic info even if full info fails
            return StockInfo(
                ticker=ticker,
                name=None,
                market=market,
                currency='USD' if market != 'HK' else 'HKD',
                sector=None
            )
    
    def search_stocks(self, query: str, limit: int = 10) -> List[StockInfo]:
        """
        Search for stocks by query string.
        
        Note: This uses a simple approach. For production, consider using
        a dedicated search API or database.
        
        Args:
            query: Search query
            limit: Maximum number of results
            
        Returns:
            List of matching StockInfo objects
        """
        # Common stock mappings for quick search
        common_stocks = {
            # US Tech
            "AAPL": ("Apple Inc.", "US", "Technology"),
            "MSFT": ("Microsoft Corporation", "US", "Technology"),
            "GOOGL": ("Alphabet Inc.", "US", "Technology"),
            "GOOG": ("Alphabet Inc.", "US", "Technology"),
            "AMZN": ("Amazon.com Inc.", "US", "Consumer Cyclical"),
            "TSLA": ("Tesla Inc.", "US", "Consumer Cyclical"),
            "META": ("Meta Platforms Inc.", "US", "Technology"),
            "NVDA": ("NVIDIA Corporation", "US", "Technology"),
            "NFLX": ("Netflix Inc.", "US", "Communication Services"),
            "AMD": ("Advanced Micro Devices", "US", "Technology"),
            "INTC": ("Intel Corporation", "US", "Technology"),
            "CRM": ("Salesforce Inc.", "US", "Technology"),
            "ADBE": ("Adobe Inc.", "US", "Technology"),
            "PYPL": ("PayPal Holdings", "US", "Financial Services"),
            "UBER": ("Uber Technologies", "US", "Technology"),
            "COIN": ("Coinbase Global", "US", "Financial Services"),
            
            # US ETFs
            "SPY": ("SPDR S&P 500 ETF", "US", "ETF"),
            "QQQ": ("Invesco QQQ ETF", "US", "ETF"),
            "IWM": ("iShares Russell 2000 ETF", "US", "ETF"),
            "VTI": ("Vanguard Total Stock Market ETF", "US", "ETF"),
            "VOO": ("Vanguard S&P 500 ETF", "US", "ETF"),
            "ARKK": ("ARK Innovation ETF", "US", "ETF"),
            "XLF": ("Financial Select Sector SPDR", "US", "ETF"),
            "XLK": ("Technology Select Sector SPDR", "US", "ETF"),
            "XLE": ("Energy Select Sector SPDR", "US", "ETF"),
            "XLV": ("Health Care Select Sector SPDR", "US", "ETF"),
            
            # HK Stocks
            "0005": ("HSBC Holdings", "HK", "Financial Services"),
            "0001": ("CK Hutchison", "HK", "Conglomerates"),
            "0700": ("Tencent Holdings", "HK", "Technology"),
            "3690": ("Meituan", "HK", "Technology"),
            "9988": ("Alibaba Group", "HK", "Consumer Cyclical"),
            "2318": ("Ping An Insurance", "HK", "Financial Services"),
            "1299": ("AIA Group", "HK", "Financial Services"),
            "0883": ("CNOOC", "HK", "Energy"),
            "0002": ("CLP Holdings", "HK", "Utilities"),
            "0003": ("HK & China Gas", "HK", "Utilities"),
            
            # Commodities
            "GOLD": ("Gold Futures", "COMMODITY", "Commodity"),
            "SILVER": ("Silver Futures", "COMMODITY", "Commodity"),
            "OIL": ("Crude Oil Futures", "COMMODITY", "Commodity"),
            "NATURAL_GAS": ("Natural Gas Futures", "COMMODITY", "Commodity"),
        }
        
        query_upper = query.upper()
        results = []
        
        for ticker, (name, market, sector) in common_stocks.items():
            if query_upper in ticker or query_upper in name.upper():
                results.append(StockInfo(
                    ticker=ticker,
                    name=name,
                    market=market,
                    currency='HKD' if market == 'HK' else 'USD',
                    sector=sector
                ))
                
                if len(results) >= limit:
                    break
        
        return results
    
    def calculate_returns(
        self,
        price_data: pd.DataFrame,
        method: str = "log"
    ) -> pd.Series:
        """
        Calculate returns from price data.
        
        Args:
            price_data: DataFrame with price data
            method: Return calculation method ('log' or 'simple')
            
        Returns:
            Series of returns
        """
        if 'Close' not in price_data.columns:
            raise DataFetcherError("Price data must contain 'Close' column")
        
        if method == "log":
            returns = np.log(price_data['Close'] / price_data['Close'].shift(1))
        else:
            returns = price_data['Close'].pct_change()
        
        return returns.dropna()
    
    def clear_cache(self):
        """Clear the data cache."""
        self._cache.clear()
        logger.info("Data cache cleared")
    
    def get_returns_matrix(
        self,
        tickers: List[str],
        period: str = "1y"
    ) -> pd.DataFrame:
        """
        Get returns matrix for multiple stocks.
        
        Args:
            tickers: List of ticker symbols
            period: Data period
            
        Returns:
            DataFrame with returns for each ticker
        """
        returns_dict = {}
        
        for ticker in tickers:
            try:
                data = self.fetch_historical_data(ticker, period)
                returns = self.calculate_returns(data)
                returns_dict[ticker] = returns
            except DataFetcherError as e:
                logger.warning(f"Skipping {ticker}: {str(e)}")
        
        if not returns_dict:
            raise DataFetcherError("No valid data for any ticker")
        
        returns_df = pd.DataFrame(returns_dict)
        returns_df = returns_df.dropna()  # Remove rows with any NaN
        
        return returns_df


# Singleton instance
data_fetcher = DataFetcher()
