#!/bin/bash

echo "🎯 Conference Booking Platform - Quick Start"
echo "============================================"
echo ""

# Check if Go is installed
if ! command -v go &> /dev/null; then
    echo "❌ Go is not installed!"
    echo ""
    echo "Please install Go from: https://golang.org/dl/"
    echo ""
    echo "Installation instructions:"
    echo "  macOS:   brew install go"
    echo "  Linux:   sudo apt-get install golang-go  (Ubuntu/Debian)"
    echo "           sudo yum install golang          (CentOS/RHEL)"
    echo "  Windows: Download installer from https://golang.org/dl/"
    echo ""
    exit 1
fi

echo "✅ Go is installed: $(go version)"
echo ""

# Check if port 8080 is available
if lsof -Pi :8080 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  Port 8080 is already in use"
    echo "   Attempting to free the port..."
    lsof -ti:8080 | xargs kill -9 2>/dev/null
    sleep 1
fi

echo "🚀 Starting Conference Booking Server..."
echo ""
echo "📊 Server will be available at: http://localhost:8080"
echo "📝 Press Ctrl+C to stop the server"
echo ""
echo "============================================"
echo ""

# Run the server
go run server.go

# Made with Bob
