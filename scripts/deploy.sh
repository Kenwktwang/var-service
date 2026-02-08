#!/bin/bash
# ============================================
# VaR Calculator - Deployment Script
# Deploy to various cloud platforms
# ============================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration
PLATFORM="${PLATFORM:-docker}"
VERSION="${VERSION:-latest}"
ENVIRONMENT="${ENVIRONMENT:-production}"

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_step() {
    echo -e "${CYAN}[STEP]${NC} $1"
}

# Show usage
usage() {
    cat << EOF
Usage: $0 [OPTIONS]

Deploy VaR Calculator to various platforms

Options:
    -p, --platform PLATFORM   Deployment platform (docker|render|railway|fly|vercel) [default: docker]
    -e, --env ENV             Environment (production|staging|development) [default: production]
    -v, --version VERSION     Version tag [default: latest]
    -h, --help                Show this help message

Platforms:
    docker    - Deploy using Docker Compose locally
    render    - Deploy to Render.com
    railway   - Deploy to Railway.app
    fly       - Deploy to Fly.io
    vercel    - Deploy frontend to Vercel

Examples:
    $0 -p docker                    # Deploy locally with Docker
    $0 -p render -e production      # Deploy to Render
    $0 -p fly -v 1.0.0              # Deploy to Fly.io with version tag
EOF
}

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -p|--platform)
            PLATFORM="$2"
            shift 2
            ;;
        -e|--env)
            ENVIRONMENT="$2"
            shift 2
            ;;
        -v|--version)
            VERSION="$2"
            shift 2
            ;;
        -h|--help)
            usage
            exit 0
            ;;
        *)
            log_error "Unknown option: $1"
            usage
            exit 1
            ;;
    esac
done

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

log_info "Deploying VaR Calculator"
log_info "Platform: $PLATFORM"
log_info "Environment: $ENVIRONMENT"
log_info "Version: $VERSION"
echo ""

# Deploy based on platform
deploy_docker() {
    log_step "Deploying with Docker Compose..."
    
    cd "$PROJECT_ROOT"
    
    # Check if docker-compose.yml exists
    if [ ! -f "docker-compose.yml" ]; then
        log_error "docker-compose.yml not found in $PROJECT_ROOT"
        exit 1
    fi
    
    # Build images
    log_info "Building images..."
    export VERSION="$VERSION"
    docker-compose build
    
    # Stop existing containers
    log_info "Stopping existing containers..."
    docker-compose down --remove-orphans
    
    # Start containers
    log_info "Starting containers..."
    docker-compose up -d
    
    # Wait for health checks
    log_info "Waiting for services to be healthy..."
    sleep 10
    
    # Check health
    if curl -sf http://localhost:8000/health > /dev/null 2>&1; then
        log_success "Backend is healthy"
    else
        log_warning "Backend health check failed"
    fi
    
    if curl -sf http://localhost:80 > /dev/null 2>&1; then
        log_success "Frontend is healthy"
    else
        log_warning "Frontend health check failed"
    fi
    
    log_success "Deployment complete!"
    echo ""
    echo "Services:"
    echo "  Frontend: http://localhost"
    echo "  Backend:  http://localhost:8000"
    echo "  API Docs: http://localhost:8000/docs"
}

deploy_render() {
    log_step "Deploying to Render.com..."
    
    # Check if render CLI is installed
    if ! command -v render &> /dev/null; then
        log_info "Installing Render CLI..."
        npm install -g @render/cli
    fi
    
    cd "$PROJECT_ROOT"
    
    # Check if render.yaml exists
    if [ ! -f "deploy/render.yaml" ]; then
        log_error "render.yaml not found"
        exit 1
    fi
    
    # Deploy using blueprint
    log_info "Deploying blueprint..."
    render blueprint apply deploy/render.yaml
    
    log_success "Render deployment initiated!"
    log_info "Check your Render dashboard for deployment status"
}

deploy_railway() {
    log_step "Deploying to Railway.app..."
    
    # Check if Railway CLI is installed
    if ! command -v railway &> /dev/null; then
        log_info "Installing Railway CLI..."
        npm install -g @railway/cli
    fi
    
    cd "$PROJECT_ROOT"
    
    # Check if logged in
    if ! railway whoami &> /dev/null; then
        log_info "Please login to Railway first"
        railway login
    fi
    
    # Link project if not already linked
    if [ ! -f "$PROJECT_ROOT/.railway/config.json" ]; then
        log_info "Linking to Railway project..."
        railway link
    fi
    
    # Deploy
    log_info "Deploying to Railway..."
    railway up --detach
    
    log_success "Railway deployment initiated!"
    log_info "Check your Railway dashboard for deployment status"
}

deploy_fly() {
    log_step "Deploying to Fly.io..."
    
    # Check if flyctl is installed
    if ! command -v flyctl &> /dev/null; then
        log_info "Installing Fly CLI..."
        curl -L https://fly.io/install.sh | sh
        export PATH="$HOME/.fly/bin:$PATH"
    fi
    
    cd "$PROJECT_ROOT"
    
    # Check if logged in
    if ! flyctl auth whoami &> /dev/null; then
        log_info "Please login to Fly.io first"
        flyctl auth login
    fi
    
    # Deploy backend
    log_info "Deploying backend..."
    flyctl deploy --config deploy/fly.toml --dockerfile backend/Dockerfile --build-target production
    
    log_success "Fly.io deployment complete!"
}

deploy_vercel() {
    log_step "Deploying frontend to Vercel..."
    
    # Check if Vercel CLI is installed
    if ! command -v vercel &> /dev/null; then
        log_info "Installing Vercel CLI..."
        npm install -g vercel
    fi
    
    cd "$PROJECT_ROOT/frontend"
    
    # Deploy to Vercel
    log_info "Deploying to Vercel..."
    vercel --prod
    
    log_success "Vercel deployment complete!"
}

# Execute deployment
case $PLATFORM in
    docker)
        deploy_docker
        ;;
    render)
        deploy_render
        ;;
    railway)
        deploy_railway
        ;;
    fly)
        deploy_fly
        ;;
    vercel)
        deploy_vercel
        ;;
    *)
        log_error "Unknown platform: $PLATFORM"
        usage
        exit 1
        ;;
esac

echo ""
log_success "Deployment script completed!"
