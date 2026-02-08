#!/bin/bash

# VaR Calculator - Diagnostic and Fix Script
# This script checks your setup and fixes common issues

echo "=========================================="
echo "VaR Calculator - Diagnostic Tool"
echo "=========================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check current directory
echo "1. Checking current directory..."
CURRENT_DIR=$(pwd)
echo "   Current: $CURRENT_DIR"

if [ -f "docker-compose.yml" ]; then
    echo -e "   ${GREEN}✓ docker-compose.yml found${NC}"
else
    echo -e "   ${RED}✗ docker-compose.yml NOT found${NC}"
    echo "   You need to run this from the var-service directory"
    echo ""
    echo "   Try: cd /path/to/var-service"
    echo "   Then: ./check-and-fix.sh"
    exit 1
fi

# Check for Dockerfiles
echo ""
echo "2. Checking Dockerfiles..."

if [ -f "backend/Dockerfile" ]; then
    echo -e "   ${GREEN}✓ backend/Dockerfile exists${NC}"
else
    echo -e "   ${RED}✗ backend/Dockerfile missing${NC}"
fi

if [ -f "frontend/Dockerfile" ]; then
    echo -e "   ${GREEN}✓ frontend/Dockerfile exists${NC}"
else
    echo -e "   ${RED}✗ frontend/Dockerfile missing${NC}"
fi

# Check Docker
echo ""
echo "3. Checking Docker..."
if command -v docker &> /dev/null; then
    echo -e "   ${GREEN}✓ Docker installed${NC}"
    docker --version
else
    echo -e "   ${RED}✗ Docker not installed${NC}"
    echo "   Install from: https://docker.com"
fi

if command -v docker-compose &> /dev/null; then
    echo -e "   ${GREEN}✓ docker-compose installed${NC}"
    docker-compose --version
else
    echo -e "   ${RED}✗ docker-compose not installed${NC}"
fi

# Check if Docker is running
echo ""
echo "4. Checking if Docker is running..."
if docker info &> /dev/null; then
    echo -e "   ${GREEN}✓ Docker is running${NC}"
else
    echo -e "   ${RED}✗ Docker is not running${NC}"
    echo "   Start Docker Desktop or run: sudo systemctl start docker"
fi

# Test build
echo ""
echo "5. Testing Docker build..."
echo "   Attempting to build backend..."
cd backend
if docker build -t test-backend -f Dockerfile . &> /tmp/build.log; then
    echo -e "   ${GREEN}✓ Backend builds successfully${NC}"
else
    echo -e "   ${RED}✗ Backend build failed${NC}"
    echo "   Error log:"
    tail -20 /tmp/build.log
fi
cd ..

echo ""
echo "=========================================="
echo "Summary:"
echo "=========================================="
echo ""
echo "If you see ✓ for all checks, try running:"
echo "  docker-compose up -d"
echo ""
echo "If you see ✗ for Dockerfiles, they may be missing."
echo "If you see ✗ for Docker, install Docker Desktop."
echo ""
echo "Need help? Check the guides:"
echo "  - START_HERE.md"
echo "  - FINAL_DEPLOYMENT_GUIDE.md"
echo ""
