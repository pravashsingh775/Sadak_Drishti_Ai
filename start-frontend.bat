@echo off
chcp 65001 >nul
echo ========================================================
echo Starting Sadak Drishti Frontend (Vite + React AR HUD)
echo ========================================================
cd /d "%~dp0frontend"
call npm run dev
pause


