@echo off
REM Quick Start Script for Chat Frontend (Windows)

echo.
echo ^!@#$%% Chat Frontend - Quick Start %%$#@!
echo ====================================
echo.

REM Check if Node is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [X] Node.js is not installed. Please install Node.js first.
    exit /b 1
)

echo [OK] Node.js installed
node --version

echo.
echo Installing dependencies...
call npm install

if %ERRORLEVEL% EQU 0 (
    echo [OK] Dependencies installed successfully
) else (
    echo [X] Failed to install dependencies
    exit /b 1
)

echo.
echo ====================================
echo [OK] Setup Complete!
echo ====================================
echo.
echo To start the development server, run:
echo.
echo   npm run dev
echo.
echo The app will be available at: http://localhost:5173
echo.
echo Make sure your backend is running on: http://localhost:8080
echo.
pause
