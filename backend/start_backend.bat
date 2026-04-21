@echo off
title Purelytics Backend
echo ============================================
echo   PURELYTICS - Backend Server (Flask)
echo   Running on: http://localhost:5000
echo ============================================
cd /d "%~dp0"
call venv\Scripts\activate
echo [INFO] Starting Flask on port 5000...
python app.py
pause
