@echo off
echo ============================================
echo   PURELYTICS - Starting Frontend Server
echo ============================================
cd /d "%~dp0"
echo [2/2] React frontend starting on http://localhost:5173
npm run dev
pause
