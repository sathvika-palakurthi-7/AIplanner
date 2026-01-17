@echo off
echo ========================================
echo AI Study Planner - Master Launcher
echo ========================================
echo.

echo [1/3] Checking Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH!
    echo Please install Python from https://www.python.org/
    pause
    exit /b 1
)
echo Python is ready!

echo.
echo [2/3] Opening Frontend...
start index.html

echo.
echo [3/3] Starting Backend Server...
echo (Standalone fallback will trigger if backend fails)
echo.
call start_backend.bat

pause
