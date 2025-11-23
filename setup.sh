#!/bin/bash
# Quick Start Script for Chat Frontend

echo "🚀 Chat Frontend - Quick Start"
echo "================================"
echo ""

# Check if Node is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js version: $(node -v)"
echo "✅ npm version: $(npm -v)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "================================"
echo "✅ Setup Complete!"
echo "================================"
echo ""
echo "To start the development server, run:"
echo ""
echo "  npm run dev"
echo ""
echo "The app will be available at: http://localhost:5173"
echo ""
echo "Make sure your backend is running on: http://localhost:8080"
echo ""
