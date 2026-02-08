"""
VaR Calculator API - FastAPI Application Entry Point

This module initializes and configures the FastAPI application for the
VaR (Value at Risk) Calculator web service.

Usage:
    Run the server: uvicorn app.main:app --reload
    Run with custom host/port: uvicorn app.main:app --host 0.0.0.0 --port 8000
"""

import logging
import sys
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
import time

from app.config import settings
from app.routers.var import router as var_router

# Configure logging
logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL),
    format=settings.LOG_FORMAT,
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler("var_api.log")
    ]
)

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan context manager.
    
    Handles startup and shutdown events.
    """
    # Startup
    logger.info("=" * 60)
    logger.info("Starting VaR Calculator API")
    logger.info(f"Version: {settings.VERSION}")
    logger.info(f"Debug mode: {settings.DEBUG}")
    logger.info("=" * 60)
    
    yield
    
    # Shutdown
    logger.info("=" * 60)
    logger.info("Shutting down VaR Calculator API")
    logger.info("=" * 60)


# Create FastAPI application
app = FastAPI(
    title=settings.PROJECT_NAME,
    description="""
    # VaR Calculator API
    
    A comprehensive financial risk analysis tool for calculating Value at Risk (VaR)
    using multiple methodologies:
    
    ## Features
    
    - **Historical VaR**: Non-parametric method using historical returns distribution
    - **Parametric VaR**: Variance-covariance method assuming normal distribution
    - **Monte Carlo VaR**: Simulation-based method for complex portfolios
    - **CVaR/ES**: Conditional VaR (Expected Shortfall) calculation
    - **Risk Contribution**: Marginal and component VaR for portfolio analysis
    
    ## Supported Markets
    
    - **US Stocks**: AAPL, MSFT, GOOGL, etc.
    - **HK Stocks**: 0005.HK, 0700.HK, etc.
    - **Commodities**: GOLD, SILVER, OIL futures
    
    ## API Endpoints
    
    ### VaR Calculation
    - `POST /api/v1/var/calculate` - Calculate VaR for a portfolio
    
    ### Stock Data
    - `GET /api/v1/var/stocks/search` - Search for stocks
    - `GET /api/v1/var/stocks/price/{ticker}` - Get current stock price
    - `GET /api/v1/var/stocks/info/{ticker}` - Get stock information
    
    ### Reports
    - `POST /api/v1/var/reports/pdf` - Generate PDF report
    - `POST /api/v1/var/reports/excel` - Generate Excel report
    - `POST /api/v1/var/reports/csv` - Generate CSV report
    
    ### Utilities
    - `GET /api/v1/var/health` - Health check
    - `GET /api/v1/var/methods` - Get available VaR methods
    - `POST /api/v1/var/validate-portfolio` - Validate portfolio configuration
    """,
    version=settings.VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan,
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=settings.CORS_ALLOW_CREDENTIALS,
    allow_methods=settings.CORS_ALLOW_METHODS,
    allow_headers=settings.CORS_ALLOW_HEADERS,
)

# Add GZip compression middleware
app.add_middleware(GZipMiddleware, minimum_size=1000)


# Add request timing middleware
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    """Add processing time header to all responses."""
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    return response


# Include routers
app.include_router(
    var_router,
    prefix=settings.API_V1_PREFIX,
    tags=["VaR Calculator"]
)


# Root endpoint
@app.get("/", tags=["Root"])
async def root():
    """
    Root endpoint - API information.
    
    Returns:
        Basic API information and available endpoints.
    """
    return {
        "name": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "description": settings.PROJECT_DESCRIPTION,
        "documentation": "/docs",
        "health_check": f"{settings.API_V1_PREFIX}/var/health",
        "endpoints": {
            "calculate_var": f"POST {settings.API_V1_PREFIX}/var/calculate",
            "search_stocks": f"GET {settings.API_V1_PREFIX}/var/stocks/search",
            "get_price": f"GET {settings.API_V1_PREFIX}/var/stocks/price/{{ticker}}",
            "generate_pdf": f"POST {settings.API_V1_PREFIX}/var/reports/pdf",
            "generate_excel": f"POST {settings.API_V1_PREFIX}/var/reports/excel",
            "health": f"GET {settings.API_V1_PREFIX}/var/health",
        }
    }


# Health check endpoint (duplicate for convenience)
@app.get("/health", tags=["Health"])
async def health():
    """
    Simple health check endpoint.
    
    Returns:
        Health status.
    """
    from datetime import datetime
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "version": settings.VERSION
    }


# Exception handlers
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Handle all unhandled exceptions."""
    logger.exception("Unhandled exception occurred")
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error_code": "INTERNAL_ERROR",
            "message": "An unexpected error occurred",
            "detail": str(exc) if settings.DEBUG else None
        }
    )


# Startup event
@app.on_event("startup")
async def startup_event():
    """Additional startup tasks."""
    logger.info("Application startup complete")


# Shutdown event
@app.on_event("shutdown")
async def shutdown_event():
    """Additional shutdown tasks."""
    logger.info("Application shutdown complete")


if __name__ == "__main__":
    import uvicorn
    
    # Run the application
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level=settings.LOG_LEVEL.lower()
    )
