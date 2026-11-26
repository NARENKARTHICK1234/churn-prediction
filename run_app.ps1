# ChurnIQ Launch Script for PowerShell
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "   ChurnIQ - Customer Retention Intelligence Platform v2.0.0" -ForegroundColor White
Write-Host "   Understand Customers. Predict Churn. Improve Retention." -ForegroundColor Gray
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host ""

if (-not (Test-Path ".\venv\Scripts\python.exe")) {
    Write-Host "[ERROR] Virtual environment not found in .\venv\" -ForegroundColor Red
    exit 1
}

Write-Host "[INFO] Starting ChurnIQ Server on http://127.0.0.1:8000 ..." -ForegroundColor Green
Write-Host "[INFO] Interactive API Docs available at http://127.0.0.1:8000/docs" -ForegroundColor Green
Write-Host "Press Ctrl+C to terminate the server." -ForegroundColor Yellow
Write-Host ""

Start-Process "http://127.0.0.1:8000"

& ".\venv\Scripts\python.exe" -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
