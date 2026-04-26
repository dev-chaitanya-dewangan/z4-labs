# start.ps1
# Z4-LAB Dual Server Starter Script (Windows)

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "   🚀 Z4-LAB (Vazsu Sim) Starter Script" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

$root = Get-Location

# 1. Start Backend (FastAPI)
if (Test-Path "$root\backend") {
    Write-Host "[1/2] 📦 Starting Backend (FastAPI) in a new window..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; if (Test-Path '.\.venv\Scripts\python.exe') { .\.venv\Scripts\python.exe main.py } else { python main.py }" -Title "Z4-LAB Backend"
} else {
    Write-Warning "Backend directory not found!"
}

# 2. Start Frontend (Next.js)
if (Test-Path "$root\frontend") {
    Write-Host "[2/2] 🎨 Starting Frontend (Next.js) in a new window..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev" -Title "Z4-LAB Frontend"
} else {
    Write-Warning "Frontend directory not found!"
}

Write-Host ""
Write-Host "✅ Setup Complete!" -ForegroundColor Yellow
Write-Host "------------------------------------------"
Write-Host "🔗 Backend Docs: http://localhost:8000/docs"
Write-Host "🔗 Frontend:     http://localhost:3000"
Write-Host "------------------------------------------"
Write-Host "Keep the new windows open to maintain the servers."
