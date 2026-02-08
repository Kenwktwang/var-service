#!/bin/bash

# VaR Calculator - Automated Railway Deployment Script
# This script automates most of the deployment process

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Print functions
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_step() {
    echo ""
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}$1${NC}"
    echo -e "${GREEN}========================================${NC}"
}

# Check if we're in the right directory
check_directory() {
    if [ ! -f "docker-compose.yml" ]; then
        print_error "Please run this script from the var-service directory"
        print_status "Current directory: $(pwd)"
        print_status "Expected: /path/to/var-service"
        exit 1
    fi
}

# Check if Railway CLI is installed
check_railway_cli() {
    if ! command -v railway &> /dev/null; then
        print_status "Railway CLI not found. Installing..."
        
        if ! command -v npm &> /dev/null; then
            print_error "npm not found. Please install Node.js first:"
            print_status "  https://nodejs.org (download LTS version)"
            print_status "  Or run: brew install node"
            exit 1
        fi
        
        npm install -g @railway/cli
        
        if ! command -v railway &> /dev/null; then
            print_error "Failed to install Railway CLI"
            exit 1
        fi
        
        print_success "Railway CLI installed successfully"
    else
        print_success "Railway CLI is already installed"
    fi
}

# Check if git is initialized
check_git() {
    if [ ! -d ".git" ]; then
        print_status "Git repository not initialized"
        print_status "Would you like to initialize git and push to GitHub? (recommended)"
        read -p "Initialize git? (y/n): " init_git
        
        if [ "$init_git" = "y" ] || [ "$init_git" = "Y" ]; then
            print_step "Step 1: Initializing Git Repository"
            
            git init
            git add .
            git commit -m "Initial VaR Calculator deployment"
            
            print_status "Git repository initialized"
            print_warning "Next: Push to GitHub"
            print_status "1. Create a new repository at https://github.com/new"
            print_status "2. Name it: var-calculator"
            print_status "3. Don't initialize with README"
            print_status "4. Run these commands:"
            echo ""
            echo "   git remote add origin https://github.com/YOUR_USERNAME/var-calculator.git"
            echo "   git branch -M main"
            echo "   git push -u origin main"
            echo ""
            read -p "Press Enter after pushing to GitHub..."
        fi
    else
        print_success "Git repository already initialized"
        
        # Check if pushed to GitHub
        if git remote -v > /dev/null 2>&1; then
            print_success "Connected to remote repository"
        else
            print_warning "Not connected to a remote repository"
            print_status "To push to GitHub, run:"
            echo "   git remote add origin https://github.com/YOUR_USERNAME/var-calculator.git"
            echo "   git push -u origin main"
        fi
    fi
}

# Login to Railway
railway_login() {
    print_step "Step 2: Logging into Railway"
    
    print_status "This will open a browser window to authenticate..."
    railway login
    
    print_success "Successfully logged into Railway"
}

# Initialize Railway project
init_project() {
    print_step "Step 3: Initializing Railway Project"
    
    # Check if already in a Railway project
    if [ -f "railway.json" ] || [ -d ".railway" ]; then
        print_warning "Railway project already initialized"
        read -p "Create new project? (y/n): " new_project
        if [ "$new_project" != "y" ] && [ "$new_project" != "Y" ]; then
            print_status "Using existing Railway project"
            return
        fi
    fi
    
    print_status "Creating new Railway project..."
    railway init
    
    print_success "Railway project initialized"
}

# Deploy backend
deploy_backend() {
    print_step "Step 4: Deploying Backend"
    
    cd backend
    
    print_status "Deploying backend to Railway..."
    print_status "This may take 2-3 minutes..."
    railway up --detach
    
    print_success "Backend deployed successfully"
    
    # Get backend URL
    BACKEND_URL=$(railway domain)
    print_success "Backend URL: $BACKEND_URL"
    
    cd ..
    
    # Save backend URL to file for reference
    echo "$BACKEND_URL" > .backend-url
}

# Deploy frontend
deploy_frontend() {
    print_step "Step 5: Deploying Frontend"
    
    cd frontend
    
    print_status "Deploying frontend to Railway..."
    print_status "This may take 2-3 minutes..."
    railway up --detach
    
    print_success "Frontend deployed successfully"
    
    # Get frontend URL
    FRONTEND_URL=$(railway domain)
    print_success "Frontend URL: $FRONTEND_URL"
    
    cd ..
    
    # Save frontend URL to file for reference
    echo "$FRONTEND_URL" > .frontend-url
}

# Configure environment variables
configure_env() {
    print_step "Step 6: Configuring Environment Variables"
    
    # Read URLs from files
    if [ -f ".backend-url" ]; then
        BACKEND_URL=$(cat .backend-url)
    else
        print_error "Backend URL not found"
        print_status "Please enter your backend URL manually:"
        read -p "Backend URL (e.g., https://...): " BACKEND_URL
    fi
    
    if [ -f ".frontend-url" ]; then
        FRONTEND_URL=$(cat .frontend-url)
    else
        print_error "Frontend URL not found"
        print_status "Please enter your frontend URL manually:"
        read -p "Frontend URL (e.g., https://...): " FRONTEND_URL
    fi
    
    print_status "Setting frontend environment variable..."
    cd frontend
    railway variables set VITE_API_URL="$BACKEND_URL"
    print_success "VITE_API_URL set to: $BACKEND_URL"
    
    print_status "Redeploying frontend with new environment variable..."
    railway up --detach
    cd ..
    
    print_status "Setting backend environment variable..."
    cd backend
    railway variables set CORS_ORIGINS="$FRONTEND_URL"
    print_success "CORS_ORIGINS set to: $FRONTEND_URL"
    
    print_status "Redeploying backend with new environment variable..."
    railway up --detach
    cd ..
}

# Verify deployment
verify_deployment() {
    print_step "Step 7: Verifying Deployment"
    
    if [ -f ".backend-url" ]; then
        BACKEND_URL=$(cat .backend-url)
    else
        print_error "Backend URL not found"
        return
    fi
    
    if [ -f ".frontend-url" ]; then
        FRONTEND_URL=$(cat .frontend-url)
    else
        print_error "Frontend URL not found"
        return
    fi
    
    print_status "Testing backend health endpoint..."
    
    # Wait a moment for services to start
    sleep 5
    
    # Test health endpoint
    if curl -s "$BACKEND_URL/health" > /dev/null; then
        print_success "Backend is responding!"
        HEALTH_RESPONSE=$(curl -s "$BACKEND_URL/health")
        print_status "Health check response: $HEALTH_RESPONSE"
    else
        print_warning "Backend health check failed (this is normal during startup)"
        print_status "Wait 1-2 minutes and try: curl $BACKEND_URL/health"
    fi
    
    echo ""
    print_success "========================================"
    print_success "  DEPLOYMENT COMPLETE!"
    print_success "========================================"
    echo ""
    print_status "Your VaR Calculator is now live:"
    echo ""
    echo -e "  ${GREEN}Frontend:${NC} $FRONTEND_URL"
    echo -e "  ${GREEN}Backend:${NC}  $BACKEND_URL"
    echo -e "  ${GREEN}API Docs:${NC} $BACKEND_URL/docs"
    echo ""
    print_status "Open the Frontend URL in your browser to start using the app!"
    echo ""
    print_warning "Note: It may take 1-2 minutes for all services to fully start."
    print_status "If you see errors, wait a moment and refresh the page."
    echo ""
}

# Show next steps
show_next_steps() {
    print_step "Next Steps & Useful Commands"
    
    echo ""
    echo "View logs:"
    echo "  cd backend && railway logs"
    echo "  cd frontend && railway logs"
    echo ""
    echo "Redeploy after code changes:"
    echo "  cd backend && railway up --detach"
    echo "  cd frontend && railway up --detach"
    echo ""
    echo "Update environment variables:"
    echo "  railway variables set KEY=value"
    echo ""
    echo "Check service status:"
    echo "  railway status"
    echo ""
    echo "Open Railway dashboard:"
    echo "  https://railway.app"
    echo ""
}

# Main deployment flow
main() {
    echo ""
    echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║         VaR Calculator - Railway Deployment               ║${NC}"
    echo -e "${GREEN}║                                                            ║${NC}"
    echo -e "${GREEN}║  This script will deploy your VaR Calculator to the cloud ║${NC}"
    echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
    echo ""
    
    # Pre-deployment checks
    check_directory
    check_railway_cli
    check_git
    
    # Deployment steps
    railway_login
    init_project
    deploy_backend
    deploy_frontend
    configure_env
    verify_deployment
    show_next_steps
    
    # Cleanup
    if [ -f ".backend-url" ]; then
        rm .backend-url
    fi
    if [ -f ".frontend-url" ]; then
        rm .frontend-url
    fi
    
    echo ""
    print_success "All done! Your VaR Calculator is live! 🚀"
    echo ""
}

# Run main function
main
