@echo off
echo.
echo 🎯 Conference Booking Platform - Quick Start
echo ============================================
echo.

REM Check if Go is installed
where go >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Go is not installed!
    echo.
    echo Please install Go from: https://golang.org/dl/
    echo.
    echo Download the Windows installer and follow the installation wizard.
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('go version') do set GO_VERSION=%%i
echo ✅ Go is installed: %GO_VERSION%
echo.

echo 🚀 Starting Conference Booking Server...
echo.
echo 📊 Server will be available at: http://localhost:8080
echo 📝 Press Ctrl+C to stop the server
echo.
echo ============================================
echo.

REM Run the server
go run server.go

pause

@REM Made with Bob
