@echo off
echo ========================================
echo AI Study Planner - Backend Setup
echo ========================================
echo.

cd backend

echo [1/5] Checking Python installation...
python --version
if errorlevel 1 (
    echo ERROR: Python is not installed!
    echo Please install Python 3.9+ from https://www.python.org/downloads/
    pause
    exit /b 1
)
echo Python found!
echo.

echo [2/5] Creating virtual environment...
if exist venv (
    echo Virtual environment already exists, skipping...
) else (
    python -m venv venv
    echo Virtual environment created!
)
echo.

echo [3/5] Activating virtual environment...
call venv\Scripts\activate.bat
echo.

echo [4/5] Installing dependencies...
pip install -r requirements.txt
echo Dependencies installed!
echo.

echo [5/5] Checking .env file...
if exist .env (
    echo .env file found!
) else (
    echo WARNING: .env file not found!
    echo Please create .env file and add your Gemini API key.
    echo.
    echo Steps:
    echo 1. Copy .env.example to .env
    echo 2. Get API key from: https://makersuite.google.com/app/apikey
    echo 3. Add to .env: GEMINI_API_KEY=your_key_here
    echo.
)

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo To start the backend server:
echo 1. Make sure .env file has your Gemini API key
echo 2. Run: python main.py
echo.
echo Server will start at: http://localhost:8000
echo.
pause
