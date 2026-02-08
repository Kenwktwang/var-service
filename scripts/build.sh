#!/bin/bash
# ============================================
# VaR Calculator - Docker Build Script
# Builds all Docker images for the application
# ============================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
DOCKER_REGISTRY="${DOCKER_REGISTRY:-}"
IMAGE_PREFIX="${IMAGE_PREFIX:-var-calculator}"
VERSION="${VERSION:-latest}"
BUILD_TARGET="${BUILD_TARGET:-production}"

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

# Show usage
usage() {
    cat << EOF
Usage: $0 [OPTIONS]

Build Docker images for VaR Calculator

Options:
    -t, --target TARGET     Build target (production|development) [default: production]
    -v, --version VERSION   Image version tag [default: latest]
    -r, --registry REGISTRY Docker registry prefix
    -p, --prefix PREFIX     Image name prefix [default: var-calculator]
    -h, --help              Show this help message

Examples:
    $0                              # Build with defaults
    $0 -t production -v 1.0.0       # Build production images with version 1.0.0
    $0 -r ghcr.io/username          # Build with GitHub Container Registry
EOF
}

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -t|--target)
            BUILD_TARGET="$2"
            shift 2
            ;;
        -v|--version)
            VERSION="$2"
            shift 2
            ;;
        -r|--registry)
            DOCKER_REGISTRY="$2"
            shift 2
            ;;
        -p|--prefix)
            IMAGE_PREFIX="$2"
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

# Set image names
if [[ -n "$DOCKER_REGISTRY" ]]; then
    BACKEND_IMAGE="${DOCKER_REGISTRY}/${IMAGE_PREFIX}-backend:${VERSION}"
    FRONTEND_IMAGE="${DOCKER_REGISTRY}/${IMAGE_PREFIX}-frontend:${VERSION}"
else
    BACKEND_IMAGE="${IMAGE_PREFIX}-backend:${VERSION}"
    FRONTEND_IMAGE="${IMAGE_PREFIX}-frontend:${VERSION}"
fi

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

log_info "Building VaR Calculator Docker images"
log_info "Build target: $BUILD_TARGET"
log_info "Version: $VERSION"
log_info "Project root: $PROJECT_ROOT"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    log_error "Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    log_warning "Docker Compose not found. Some features may not work."
fi

# Build Backend
log_info "Building Backend image..."
cd "$PROJECT_ROOT/backend"

docker build \
    --target "$BUILD_TARGET" \
    --tag "$BACKEND_IMAGE" \
    --build-arg BUILDKIT_INLINE_CACHE=1 \
    --cache-from "$BACKEND_IMAGE" \
    -f Dockerfile \
    .

if [ $? -eq 0 ]; then
    log_success "Backend image built: $BACKEND_IMAGE"
else
    log_error "Failed to build Backend image"
    exit 1
fi

echo ""

# Build Frontend
log_info "Building Frontend image..."
cd "$PROJECT_ROOT/frontend"

docker build \
    --target "$BUILD_TARGET" \
    --tag "$FRONTEND_IMAGE" \
    --build-arg VITE_API_URL="${VITE_API_URL:-http://localhost:8000}" \
    --build-arg VITE_APP_VERSION="$VERSION" \
    --build-arg BUILDKIT_INLINE_CACHE=1 \
    --cache-from "$FRONTEND_IMAGE" \
    -f Dockerfile \
    .

if [ $? -eq 0 ]; then
    log_success "Frontend image built: $FRONTEND_IMAGE"
else
    log_error "Failed to build Frontend image"
    exit 1
fi

echo ""
log_success "All images built successfully!"
echo ""
echo "Images:"
echo "  Backend:  $BACKEND_IMAGE"
echo "  Frontend: $FRONTEND_IMAGE"
echo ""

# Push to registry if specified
if [[ -n "$DOCKER_REGISTRY" ]]; then
    log_info "Pushing images to registry..."
    docker push "$BACKEND_IMAGE"
    docker push "$FRONTEND_IMAGE"
    log_success "Images pushed to registry"
fi
