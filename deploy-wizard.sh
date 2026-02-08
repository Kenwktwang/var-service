#!/bin/bash

# VaR Calculator - Deployment Wizard
# This script helps you deploy the VaR Calculator with minimal effort

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}"
echo "╔════════════════════════════════════════════════════════════╗"
echo "║         VaR Calculator - Deployment Wizard                 ║"
echo "║                                                            ║"
echo "║  Value at Risk Calculator for Portfolio Risk Analysis      ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Function to print status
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

# Check if we're in the right directory
if [ ! -f "docker-compose.yml" ]; then
    print_error "Please run this script from the var-service directory"
    exit 1
fi

# Menu
echo ""
echo "Choose deployment option:"
echo ""
echo "  ${GREEN}1${NC}. Local Docker (FREE - Best for development)"
echo "  ${GREEN}2${NC}. Railway.app (FREE - Best for production)"
echo "  ${GREEN}3${NC}. Render.com (FREE - Easiest setup)"
echo "  ${GREEN}4${NC}. Fly.io (FREE - Best performance)"
echo "  ${GREEN}5${NC}. Oracle Cloud (FREE FOREVER - Most powerful)"
echo "  ${GREEN}6${NC}. Vercel + Render (FREE - Best frontend speed)"
echo ""
echo "  ${YELLOW}0${NC}. Exit"
echo ""

read -p "Enter your choice [0-6]: " choice

case $choice in
    1)
        echo ""
        print_status "Starting Local Docker Deployment..."
        echo ""
        
        # Check if Docker is installed
        if ! command -v docker &> /dev/null; then
            print_error "Docker not found. Please install Docker Desktop first:"
            echo "  https://www.docker.com/products/docker-desktop"
            exit 1
        fi
        
        # Check if docker-compose is installed
        if ! command -v docker-compose &> /dev/null; then
            print_error "docker-compose not found. Please install it."
            exit 1
        fi
        
        print_status "Building and starting containers..."
        docker-compose up -d --build
        
        echo ""
        print_success "Deployment complete!"
        echo ""
        echo -e "  ${GREEN}Frontend:${NC} http://localhost"
        echo -e "  ${GREEN}Backend API:${NC} http://localhost:8000"
        echo -e "  ${GREEN}API Docs:${NC} http://localhost:8000/docs"
        echo ""
        echo "Commands:"
        echo "  View logs: docker-compose logs -f"
        echo "  Stop: docker-compose down"
        echo "  Restart: docker-compose restart"
        echo ""
        ;;
        
    2)
        echo ""
        print_status "Railway.app Deployment"
        echo ""
        
        # Check if Railway CLI is installed
        if ! command -v railway &> /dev/null; then
            print_status "Installing Railway CLI..."
            npm install -g @railway/cli
        fi
        
        print_status "Logging in to Railway..."
        railway login
        
        print_status "Initializing project..."
        railway init
        
        echo ""
        print_status "Deploying backend..."
        cd backend
        railway up --detach
        BACKEND_URL=$(railway domain)
        cd ..
        
        echo ""
        print_status "Deploying frontend..."
        cd frontend
        railway up --detach
        cd ..
        
        echo ""
        print_status "Setting environment variables..."
        cd backend
        railway variables set CORS_ORIGINS="https://$BACKEND_URL"
        cd ../frontend
        railway variables set VITE_API_URL="https://$BACKEND_URL"
        cd ..
        
        echo ""
        print_success "Deployment complete!"
        echo ""
        echo -e "  ${GREEN}Backend:${NC} https://$BACKEND_URL"
        echo ""
        print_warning "Note: It may take 2-3 minutes for the services to fully start."
        echo ""
        ;;
        
    3)
        echo ""
        print_status "Render.com Deployment"
        echo ""
        print_status "This requires manual setup in the Render dashboard."
        echo ""
        echo "Step-by-step guide:"
        echo ""
        echo "1. Push your code to GitHub:"
        echo "   git init"
        echo "   git add ."
        echo "   git commit -m 'Initial commit'"
        echo "   git remote add origin https://github.com/YOUR_USERNAME/var-calculator.git"
        echo "   git push -u origin main"
        echo ""
        echo "2. Go to https://render.com and sign up"
        echo ""
        echo "3. Create Web Service for backend:"
        echo "   - Connect your GitHub repo"
        echo "   - Root Directory: backend"
        echo "   - Build Command: pip install -r requirements.txt"
        echo "   - Start Command: uvicorn app.main:app --host 0.0.0.0 --port \$PORT"
        echo ""
        echo "4. Create Static Site for frontend:"
        echo "   - Connect same repo"
        echo "   - Root Directory: frontend"
        echo "   - Build Command: npm install && npm run build"
        echo "   - Publish Directory: build"
        echo "   - Environment: VITE_API_URL=<your-backend-url>"
        echo ""
        echo "5. Update backend CORS_ORIGINS with frontend URL"
        echo ""
        print_warning "Note: Render free tier spins down after 15 min inactivity"
        echo ""
        ;;
        
    4)
        echo ""
        print_status "Fly.io Deployment"
        echo ""
        
        # Check if Fly CLI is installed
        if ! command -v flyctl &> /dev/null; then
            print_status "Installing Fly CLI..."
            curl -L https://fly.io/install.sh | sh
            export PATH="$HOME/.fly/bin:$PATH"
        fi
        
        print_status "Logging in to Fly.io..."
        flyctl auth login
        
        echo ""
        print_status "Creating backend app..."
        cd backend
        flyctl launch --name var-backend --dockerfile Dockerfile --no-deploy
        flyctl deploy
        cd ..
        
        echo ""
        print_status "Creating frontend app..."
        cd frontend
        flyctl launch --name var-frontend --dockerfile Dockerfile --no-deploy
        flyctl deploy
        cd ..
        
        echo ""
        print_success "Deployment complete!"
        echo ""
        echo "Run these commands to set environment variables:"
        echo "  cd backend && flyctl secrets set CORS_ORIGINS=<frontend-url>"
        echo "  cd frontend && flyctl secrets set VITE_API_URL=<backend-url>"
        echo ""
        ;;
        
    5)
        echo ""
        print_status "Oracle Cloud Free Tier Deployment"
        echo ""
        echo "This is the most powerful FREE option (24GB RAM, 4 cores, forever free)"
        echo ""
        echo "Step-by-step guide:"
        echo ""
        echo "1. Sign up at https://cloud.oracle.com (requires credit card for verification)"
        echo ""
        echo "2. Create a VM instance:"
        echo "   - Compute → Instances → Create Instance"
        echo "   - Image: Ubuntu 22.04"
        echo "   - Shape: VM.Standard.A1.Flex (ARM)"
        echo "   - OCPUs: 4, Memory: 24GB"
        echo "   - Boot Volume: 200GB"
        echo ""
        echo "3. SSH into your VM:"
        echo "   ssh ubuntu@YOUR_VM_IP"
        echo ""
        echo "4. Install Docker:"
        echo "   sudo apt update"
        echo "   sudo apt install docker.io docker-compose -y"
        echo "   sudo usermod -aG docker \$USER"
        echo "   newgrp docker"
        echo ""
        echo "5. Clone and deploy:"
        echo "   git clone https://github.com/YOUR_USERNAME/var-calculator.git"
        echo "   cd var-calculator"
        echo "   docker-compose up -d"
        echo ""
        echo "6. Open firewall ports 80 and 8000 in Oracle Cloud console"
        echo ""
        print_success "Total Cost: $0/month FOREVER"
        echo ""
        ;;
        
    6)
        echo ""
        print_status "Vercel + Render Deployment (Hybrid)"
        echo ""
        echo "This gives you the best frontend performance with CDN."
        echo ""
        echo "Step-by-step guide:"
        echo ""
        echo "1. Deploy backend to Render (see option 3)"
        echo ""
        echo "2. Install Vercel CLI:"
        echo "   npm install -g vercel"
        echo ""
        echo "3. Deploy frontend:"
        echo "   cd frontend"
        echo "   vercel --prod"
        echo ""
        echo "4. Set environment variable in Vercel:"
        echo "   VITE_API_URL=<your-render-backend-url>"
        echo ""
        echo "5. Update Render CORS_ORIGINS with Vercel URL"
        echo ""
        print_success "Best performance setup!"
        echo ""
        ;;
        
    0)
        echo ""
        print_status "Exiting..."
        exit 0
        ;;
        
    *)
        print_error "Invalid choice. Please run the script again."
        exit 1
        ;;
esac

echo ""
echo -e "${GREEN}Happy deploying!${NC}"
echo ""
