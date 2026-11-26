@echo off
title ChurnIQ - Customer Retention Intelligence Platform
echo ======================================================================
echo    ChurnIQ - Customer Retention Intelligence Platform v2.0.0
echo    Understand Customers. Predict Churn. Improve Retention.
echo ======================================================================
echo.

if not exist "venv\Scripts\python.exe" (
    echo [ERROR] Virtual environment not found in .\venv\
    echo Please ensure Python virtual environment is set up.
    pause
    exit /b 1
)

echo [INFO] Starting ChurnIQ Production Server (FastAPI + Embedded React SPA)...
echo [INFO] URL: http://127.0.0.1:8000
echo [INFO] API Docs: http://127.0.0.1:8000/docs
echo.
echo Press CTRL+C to stop the server at any time.
echo.

start http://127.0.0.1:8000

.\venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
pause
