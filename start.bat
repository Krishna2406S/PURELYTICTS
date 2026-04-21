@echo off
title Purelytics - Full Stack Launcher
echo ================================================
echo    PURELYTICS - Water Quality Prediction App
echo ================================================
echo.
echo Starting Backend (Flask) on http://localhost:5000
echo Starting Frontend (React) on http://localhost:5173
echo.

:: Start Flask backend in a new window
start "Purelytics Backend" cmd /k "cd /d "%~dp0backend" && venv\Scripts\activate && python app.py"

:: Wait 2 seconds for backend to initialize
timeout /t 2 /nobreak >nul

:: Start React frontend in a new window
start "Purelytics Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

:: Wait 3 more seconds then open browser
timeout /t 3 /nobreak >nul
start http://localhost:5173

echo.
echo Both servers launched in separate windows.
echo Close this window or press any key to exit.
pause >nul
