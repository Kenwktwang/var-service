"""
API router for VaR calculation endpoints.

This module defines all the REST API endpoints for the VaR Calculator service,
including VaR calculations, stock searches, and report generation.
"""

import logging
from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, HTTPException, Query, Body, status
from fastapi.responses import StreamingResponse, JSONResponse
import time

from app.models.schemas import (
    PortfolioRequest, VaRResponse, StockInfo, StockPrice,
    HealthResponse, ReportRequest, ReportResponse, ErrorResponse,
    VaRMethod
)
from app.services.data_fetcher import DataFetcher, DataFetcherError, data_fetcher
from app.services.var_engine import VaREngine, VaRCalculationError, var_engine
from app.services.report_generator import ReportGenerator, ReportGenerationError, report_generator

# Configure logging
logger = logging.getLogger(__name__)

# Create router
router = APIRouter(prefix="/var", tags=["VaR Calculator"])

# Service instances
_data_fetcher = data_fetcher
_var_engine = var_engine
_report_generator = report_generator

# Track server start time for uptime calculation
_server_start_time = datetime.now()


@router.post(
    "/calculate",
    response_model=VaRResponse,
    summary="Calculate VaR for a portfolio",
    description="""
    Calculate Value at Risk (VaR) for a portfolio using multiple methods:
    - Historical VaR: Based on historical returns distribution
    - Parametric VaR: Based on normal distribution assumption
    - Monte Carlo VaR: Based on simulated price paths
    
    Also calculates CVaR (Conditional VaR / Expected Shortfall) and
    risk contributions for each asset.
    """,
    responses={
        200: {"description": "Successful VaR calculation"},
        400: {"description": "Invalid request parameters", "model": ErrorResponse},
        422: {"description": "Validation error", "model": ErrorResponse},
        500: {"description": "Internal server error", "model": ErrorResponse},
    }
)
async def calculate_var(request: PortfolioRequest = Body(...)) -> VaRResponse:
    """
    Calculate VaR for a portfolio.
    
    Args:
        request: Portfolio configuration including tickers, weights, and parameters
        
    Returns:
        VaR calculation results with metrics, statistics, and risk contributions
    """
    try:
        logger.info(f"Received VaR calculation request for tickers: {request.tickers}")
        
        # Validate tickers and weights have same length
        if len(request.tickers) != len(request.weights):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Number of tickers ({len(request.tickers)}) must match number of weights ({len(request.weights)})"
            )
        
        # Validate max tickers
        if len(request.tickers) > 20:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Maximum 20 tickers allowed per request"
            )
        
        # Calculate VaR
        result = _var_engine.calculate_var_for_request(request)
        
        # Build response
        response = VaRResponse(
            success=True,
            message="VaR calculation completed successfully",
            portfolio_request=request,
            var_metrics=result["var_metrics"],
            portfolio_stats=result["portfolio_stats"],
            risk_contributions=result["risk_contributions"],
            charts_data=result["charts_data"],
            calculation_time_ms=result["calculation_time_ms"],
            timestamp=datetime.now()
        )
        
        logger.info("VaR calculation completed successfully")
        return response
        
    except DataFetcherError as e:
        logger.error(f"Data fetching error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to fetch stock data: {str(e)}"
        )
    except VaRCalculationError as e:
        logger.error(f"VaR calculation error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"VaR calculation failed: {str(e)}"
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Unexpected error during VaR calculation")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An unexpected error occurred: {str(e)}"
        )


@router.get(
    "/stocks/search",
    response_model=List[StockInfo],
    summary="Search for stocks",
    description="Search for stocks by ticker symbol or company name. Supports US stocks, HK stocks, and commodities.",
    responses={
        200: {"description": "Successful search"},
        400: {"description": "Invalid query"},
    }
)
async def search_stocks(
    q: str = Query(..., min_length=1, max_length=50, description="Search query"),
    limit: int = Query(10, ge=1, le=50, description="Maximum number of results")
) -> List[StockInfo]:
    """
    Search for stocks by query string.
    
    Args:
        q: Search query (ticker or company name)
        limit: Maximum number of results to return
        
    Returns:
        List of matching stock information
    """
    try:
        logger.info(f"Stock search query: '{q}', limit: {limit}")
        
        results = _data_fetcher.search_stocks(q, limit)
        
        logger.info(f"Found {len(results)} matching stocks")
        return results
        
    except Exception as e:
        logger.error(f"Error searching stocks: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Search failed: {str(e)}"
        )


@router.get(
    "/stocks/price/{ticker}",
    response_model=StockPrice,
    summary="Get current stock price",
    description="Get the current price and related information for a stock ticker.",
    responses={
        200: {"description": "Successful price retrieval"},
        404: {"description": "Stock not found"},
        500: {"description": "Server error"},
    }
)
async def get_stock_price(ticker: str) -> StockPrice:
    """
    Get current price for a stock.
    
    Args:
        ticker: Stock ticker symbol (e.g., 'AAPL', '0005.HK', 'GOLD')
        
    Returns:
        Current stock price information
    """
    try:
        logger.info(f"Getting price for ticker: {ticker}")
        
        price_info = _data_fetcher.get_current_price(ticker)
        
        logger.info(f"Retrieved price for {ticker}: ${price_info.current_price}")
        return price_info
        
    except DataFetcherError as e:
        logger.error(f"Error getting price for {ticker}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Stock not found or data unavailable: {str(e)}"
        )
    except Exception as e:
        logger.error(f"Unexpected error getting price for {ticker}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get stock price: {str(e)}"
        )


@router.get(
    "/stocks/info/{ticker}",
    response_model=StockInfo,
    summary="Get stock information",
    description="Get detailed information about a stock including name, market, and sector.",
    responses={
        200: {"description": "Successful info retrieval"},
        404: {"description": "Stock not found"},
    }
)
async def get_stock_info(ticker: str) -> StockInfo:
    """
    Get information about a stock.
    
    Args:
        ticker: Stock ticker symbol
        
    Returns:
        Stock information
    """
    try:
        logger.info(f"Getting info for ticker: {ticker}")
        
        info = _data_fetcher.get_stock_info(ticker)
        
        return info
        
    except Exception as e:
        logger.error(f"Error getting info for {ticker}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Failed to get stock info: {str(e)}"
        )


@router.post(
    "/reports/pdf",
    response_class=StreamingResponse,
    summary="Generate PDF report",
    description="Generate a PDF report for VaR calculation results.",
    responses={
        200: {
            "description": "PDF report generated successfully",
            "content": {"application/pdf": {}}
        },
        400: {"description": "Invalid request"},
        500: {"description": "Report generation failed"},
    }
)
async def generate_pdf_report(request: ReportRequest = Body(...)):
    """
    Generate a PDF report for VaR results.
    
    Args:
        request: Report configuration including VaR results
        
    Returns:
        PDF file as streaming response
    """
    try:
        logger.info("Generating PDF report")
        
        pdf_content = _report_generator.generate_pdf_report(
            request.var_response,
            request.custom_title
        )
        
        # Generate filename
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"var_report_{timestamp}.pdf"
        
        logger.info("PDF report generated successfully")
        
        return StreamingResponse(
            iter([pdf_content]),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename={filename}",
                "Content-Length": str(len(pdf_content))
            }
        )
        
    except ReportGenerationError as e:
        logger.error(f"PDF generation error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate PDF report: {str(e)}"
        )
    except Exception as e:
        logger.exception("Unexpected error during PDF generation")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An unexpected error occurred: {str(e)}"
        )


@router.post(
    "/reports/excel",
    response_class=StreamingResponse,
    summary="Generate Excel report",
    description="Generate an Excel report for VaR calculation results.",
    responses={
        200: {
            "description": "Excel report generated successfully",
            "content": {"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": {}}
        },
        400: {"description": "Invalid request"},
        500: {"description": "Report generation failed"},
    }
)
async def generate_excel_report(request: ReportRequest = Body(...)):
    """
    Generate an Excel report for VaR results.
    
    Args:
        request: Report configuration including VaR results
        
    Returns:
        Excel file as streaming response
    """
    try:
        logger.info("Generating Excel report")
        
        excel_content = _report_generator.generate_excel_report(request.var_response)
        
        # Generate filename
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"var_report_{timestamp}.xlsx"
        
        logger.info("Excel report generated successfully")
        
        return StreamingResponse(
            iter([excel_content]),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={
                "Content-Disposition": f"attachment; filename={filename}",
                "Content-Length": str(len(excel_content))
            }
        )
        
    except ReportGenerationError as e:
        logger.error(f"Excel generation error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate Excel report: {str(e)}"
        )
    except Exception as e:
        logger.exception("Unexpected error during Excel generation")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An unexpected error occurred: {str(e)}"
        )


@router.post(
    "/reports/csv",
    response_class=StreamingResponse,
    summary="Generate CSV report",
    description="Generate a CSV report for VaR calculation results.",
    responses={
        200: {
            "description": "CSV report generated successfully",
            "content": {"text/csv": {}}
        },
        400: {"description": "Invalid request"},
        500: {"description": "Report generation failed"},
    }
)
async def generate_csv_report(request: ReportRequest = Body(...)):
    """
    Generate a CSV report for VaR results.
    
    Args:
        request: Report configuration including VaR results
        
    Returns:
        CSV file as streaming response
    """
    try:
        logger.info("Generating CSV report")
        
        csv_content = _report_generator.generate_csv_report(request.var_response)
        
        # Generate filename
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"var_report_{timestamp}.csv"
        
        logger.info("CSV report generated successfully")
        
        return StreamingResponse(
            iter([csv_content]),
            media_type="text/csv",
            headers={
                "Content-Disposition": f"attachment; filename={filename}",
                "Content-Length": str(len(csv_content))
            }
        )
        
    except ReportGenerationError as e:
        logger.error(f"CSV generation error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate CSV report: {str(e)}"
        )
    except Exception as e:
        logger.exception("Unexpected error during CSV generation")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An unexpected error occurred: {str(e)}"
        )


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Health check",
    description="Check the health status of the VaR Calculator API.",
    responses={
        200: {"description": "Service is healthy"},
    }
)
async def health_check() -> HealthResponse:
    """
    Check API health status.
    
    Returns:
        Health status information
    """
    uptime = (datetime.now() - _server_start_time).total_seconds()
    
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        timestamp=datetime.now(),
        uptime_seconds=uptime
    )


@router.get(
    "/methods",
    summary="Get available VaR methods",
    description="Get a list of available VaR calculation methods and their descriptions.",
)
async def get_var_methods():
    """
    Get available VaR calculation methods.
    
    Returns:
        List of available methods with descriptions
    """
    return {
        "methods": [
            {
                "id": "historical",
                "name": "Historical VaR",
                "description": "Uses historical returns distribution to estimate potential losses. Non-parametric method that makes no assumptions about return distribution.",
                "pros": ["No distributional assumptions", "Captures fat tails and skewness", "Simple to understand"],
                "cons": ["Requires sufficient historical data", "Assumes history repeats", "May miss recent regime changes"]
            },
            {
                "id": "parametric",
                "name": "Parametric (Variance-Covariance) VaR",
                "description": "Assumes returns follow a normal distribution. Uses mean and standard deviation to estimate VaR.",
                "pros": ["Computationally efficient", "Works with limited data", "Easy to implement"],
                "cons": ["Assumes normal distribution", "Underestimates tail risk", "Sensitive to parameter estimates"]
            },
            {
                "id": "monte_carlo",
                "name": "Monte Carlo VaR",
                "description": "Uses simulation to generate thousands of possible portfolio outcomes and estimates VaR from the distribution.",
                "pros": ["Flexible for complex portfolios", "Can model non-linear instruments", "Captures correlation effects"],
                "cons": ["Computationally intensive", "Results depend on model assumptions", "Requires random number generation"]
            }
        ]
    }


@router.post(
    "/validate-portfolio",
    summary="Validate portfolio configuration",
    description="Validate a portfolio configuration without performing full VaR calculation.",
    responses={
        200: {"description": "Portfolio is valid"},
        400: {"description": "Portfolio validation failed"},
    }
)
async def validate_portfolio(request: PortfolioRequest = Body(...)):
    """
    Validate portfolio configuration.
    
    Args:
        request: Portfolio configuration
        
    Returns:
        Validation result with any errors or warnings
    """
    errors = []
    warnings = []
    
    # Check tickers and weights length
    if len(request.tickers) != len(request.weights):
        errors.append(f"Number of tickers ({len(request.tickers)}) must match number of weights ({len(request.weights)})")
    
    # Check weights sum to 1
    total_weight = sum(request.weights)
    if not 0.99 <= total_weight <= 1.01:
        errors.append(f"Weights must sum to 1.0, got {total_weight}")
    
    # Check for duplicate tickers
    if len(request.tickers) != len(set(request.tickers)):
        errors.append("Duplicate tickers found in portfolio")
    
    # Check portfolio value
    if request.portfolio_value <= 0:
        errors.append("Portfolio value must be positive")
    
    # Check number of tickers
    if len(request.tickers) > 20:
        errors.append("Maximum 20 tickers allowed")
    
    # Check confidence levels
    for level in request.confidence_levels:
        if not 0 < level < 1:
            errors.append(f"Confidence level {level} must be between 0 and 1")
    
    # Try to fetch data for each ticker
    valid_tickers = []
    invalid_tickers = []
    
    for ticker in request.tickers:
        try:
            _data_fetcher.fetch_historical_data(ticker, request.period)
            valid_tickers.append(ticker)
        except DataFetcherError as e:
            invalid_tickers.append({"ticker": ticker, "error": str(e)})
    
    if invalid_tickers:
        warnings.append(f"Could not fetch data for some tickers: {[t['ticker'] for t in invalid_tickers]}")
    
    return {
        "valid": len(errors) == 0,
        "errors": errors,
        "warnings": warnings,
        "valid_tickers": valid_tickers,
        "invalid_tickers": invalid_tickers,
        "portfolio_summary": {
            "num_assets": len(request.tickers),
            "portfolio_value": request.portfolio_value,
            "time_period": request.period,
            "time_horizon": request.time_horizon
        }
    }
