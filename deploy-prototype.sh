#!/bin/bash
# Deploy Prototype Mode to Production Server
# Run this on your production server (13.235.133.108)

echo "🚀 Deploying Prototype Mode to Production..."
echo "============================================"

# Navigate to project directory
cd ~/app/mic_mvp

echo "📥 Step 1: Pulling latest code from pritha branch..."
git fetch origin
git checkout pritha
git pull origin pritha

echo ""
echo "🔧 Step 2: Installing backend dependencies..."
cd backend
npm install

echo ""
echo "🔄 Step 3: Restarting backend service..."
sudo systemctl restart node-backend.service
sudo systemctl status node-backend.service --no-pager -n 5

echo ""
echo "📦 Step 4: Rebuilding frontend..."
cd ../adaptive-learning-platform
npm install

# Check if there's a build script
if grep -q '"build"' package.json; then
    echo "Building Next.js application..."
    npm run build
fi

echo ""
echo "🔄 Step 5: Restarting frontend service..."
# Assuming you have a pm2 or similar service for frontend
# Adjust this command based on your actual frontend service
if command -v pm2 &> /dev/null; then
    pm2 restart all || pm2 restart next || echo "⚠️  Please manually restart your frontend service"
else
    echo "⚠️  Please manually restart your frontend service"
fi

echo ""
echo "✅ Deployment complete!"
echo ""
echo "🔍 Checking services..."
echo "Backend: http://13.235.133.108:5000/health"
echo "Frontend: http://13.235.133.108"
echo ""
echo "Test registration: http://13.235.133.108/register"
