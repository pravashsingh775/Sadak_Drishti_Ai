@echo off
chcp 65001 >nul
echo ======================================================================
echo Starting Sadak Drishti (Backend + Frontend)
echo ======================================================================
start "Sadak Drishti Backend" cmd /k "%~dp0start-backend.bat"
timeout /t 2 /nobreak >nul
start "Sadak Drishti Frontend" cmd /k "%~dp0start-frontend.bat"
echo.
echo Both servers are starting up:
echo - Frontend: http://localhost:5173
echo - Backend:  http://localhost:8000
echo - Swagger:  http://localhost:8000/docs
echo ======================================================================


