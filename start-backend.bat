@echo off
chcp 65001 >nul
set PYTHONUTF8=1
set PYTHONIOENCODING=utf-8
echo ========================================================
echo Starting Sadak Drishti Backend (FastAPI + Spatial Radar)
echo ========================================================
cd /d "%~dp0"
set PYTHONPATH=%~dp0backend

if exist "%~dp0venv\Scripts\python.exe" (
    "%~dp0venv\Scripts\python.exe" -m uvicorn app.main:app --app-dir "%~dp0backend" --host 0.0.0.0 --port 8000 --reload
) else (
    python -m uvicorn app.main:app --app-dir "%~dp0backend" --host 0.0.0.0 --port 8000 --reload
)
pause


