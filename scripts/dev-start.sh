#!/bin/bash
# ============================================
# VaR Calculator - Development Start Script
# Start local development environment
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
BACKEND_PORT="${BACKEND_PORT:-8000}"
FRONTEND_PORT="${FRONTEND_PORT:-5173}"
START_MODE="${START_MODE:-both}"  # both|backend|frontend|docker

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

Start VaR Calculator in development mode

Options:
    -m, --mode MODE       Start mode (both|backend|frontend|docker) [default: both]
    -p, --backend-port    Backend port [default: 8000]
    -f, --frontend-port   Frontend port [default: 5173]
    -h, --help            Show this help message

Modes:
    both      - Start both backend and frontend (default)
    backend   - Start only backend
    frontend  - Start only frontend
    docker    - Start using Docker Compose in dev mode

Examples:
    $0                      # Start both services
    $0 -m backend           # Start only backend
    $0 -m docker            # Start with Docker Compose
    $0 -p 8080 -f 3000      # Use custom ports
EOF
}

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -m|--mode)
            START_MODE="$2"
            shift 2
            ;;
        -p|--backend-port)
            BACKEND_PORT="$2"
            shift 2
            ;;
        -f|--frontend-port)
            FRONTEND_PORT="$2"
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

log_info "Starting VaR Calculator (Development)"
log_info "Mode: $START_MODE"
echo ""

# Check prerequisites
check_prerequisites() {
    log_step "Checking prerequisites..."
    
    case $START_MODE in
        both|backend|frontend)
            if ! command -v python3 &> /dev/null; then
                log_error "Python 3 is not installed"
                exit 1
            fi
            
            if ! command -v node &> /dev/null; then
                log_error "Node.js is not installed"
                exit 1
            fi
            
            if ! command -v npm &> /dev/null; then
                log_error "npm is not installed"
                exit 1
            fi
            ;;
        docker)
            if ! command -v docker &> /dev/null; then
                log_error "Docker is not installed"
                exit 1
            fi
            ;;
    esac
    
    log_success "Prerequisites check passed"
}

# Start backend
start_backend() {
    log_step "Starting Backend (FastAPI)..."
    
    cd "$PROJECT_ROOT/backend"
    
    # Check if virtual environment exists
    if [ ! -d "venv" ]; then
        log_info "Creating virtual environment..."
        python3 -m venv venv
    fi
    
    # Activate virtual environment
    source venv/bin/activate
    
    # Install dependencies
    log_info "Installing backend dependencies..."
    pip install -q -r requirements.txt
    
    # Set environment variables
    export ENVIRONMENT=development
    export LOG_LEVEL=debug
    export CORS_ORIGINS="http://localhost:$FRONTEND_PORT,http://localhost:5173,http://localhost:3000"
    
    log_success "Backend dependencies installed"
    log_info "Starting backend server on port $BACKEND_PORT..."
    
    # Start backend with auto-reload
    uvicorn main:app --host 0.0.0.0 --port "$BACKEND_PORT" --reload &
    BACKEND_PID=$!
    
    log_success "Backend started (PID: $BACKEND_PID)"
    echo "  API: http://localhost:$BACKEND_PORT"
    echo "  Docs: http://localhost:$BACKEND_PORT/docs"
    echo ""
}

# Start frontend
start_frontend() {
    log_step "Starting Frontend (React)..."
    
    cd "$PROJECT_ROOT/frontend"
    
    # Check if node_modules exists
    if [ ! -d "node_modules" ]; then
        log_info "Installing frontend dependencies..."
        npm install
    fi
    
    # Set environment variables
    export VITE_API_URL="http://localhost:$BACKEND_PORT"
    export VITE_APP_VERSION="dev"
    
    log_success "Frontend dependencies ready"
    log_info "Starting frontend dev server on port $FRONTEND_PORT..."
    
    # Start frontend dev server
    npm run dev -- --host 0.0.0.0 --port "$FRONTEND_PORT" &
    FRONTEND_PID=$!
    
    log_success "Frontend started (PID: $FRONTEND_PID)"
    echo "  URL: http://localhost:$FRONTEND_PORT"
    echo ""
}

# Start with Docker Compose
start_docker() {
    log_step "Starting with Docker Compose (Development)..."
    
    cd "$PROJECT_ROOT"
    
    # Create development docker-compose override if not exists
    if [ ! -f "docker-compose.dev.yml" ]; then
        cat > docker-compose.dev.yml << 'EOF'
version: '3.8'

services:
  backend:
    build:
      target: development
    volumes:
      - ./backend:/app
    environment:
      - ENVIRONMENT=development
      - LOG_LEVEL=debug
    command: uvicorn main:app --host 0.0.0.0 --port 8000 --reload

  frontend:
    build:
      target: development
    volumes:
      - ./frontend:/app
      - /app/node_modules
    ports:
      - "5173:5173"
    environment:
      - VITE_API_URL=http://localhost:8000
EOF
    fi
    
    # Start containers
    docker-compose -f docker-compose.yml -f docker-compose.dev.yml up --build -d
    
    log_success "Docker development environment started!"
    echo "  Frontend: http://localhost:5173"
    echo "  Backend:  http://localhost:8000"
    echo "  API Docs: http://localhost:8000/docs"
    echo ""
    log_info "Use 'docker-compose logs -f' to view logs"
}

# Cleanup function
cleanup() {
    echo ""
    log_info "Shutting down services..."
    
    if [ -n "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null || true
    fi
    
    if [ -n "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null || true
    fi
    
    log_success "Services stopped"
    exit 0
}

# Set trap for cleanup
trap cleanup SIGINT SIGTERM

# Main execution
main() {
    check_prerequisites
    
    case $START_MODE in
        both)
            start_backend
            sleep 2
            start_frontend
            ;;
        backend)
            start_backend
            ;;
        frontend)
            start_frontend
            ;;
        docker)
            start_docker
            exit 0
            ;;
        *)
            log_error "Unknown mode: $START_MODE"
            usage
            exit 1
            ;;
    esac
    
    echo ""
    log_success "All services started successfully!"
    echo ""
    echo "Press Ctrl+C to stop all services"
    echo ""
    
    # Wait for interrupt
    wait
}

# Run main
main
