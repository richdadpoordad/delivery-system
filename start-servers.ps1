# Berry Delivery - Start Development Servers
# PowerShell script to start both backend and frontend

Write-Host "🚀 Starting Berry Delivery Development Servers..." -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
if (-not (Test-Path "backend") -or -not (Test-Path "frontend")) {
    Write-Host "❌ Error: Run this script from the berry-delivery root directory" -ForegroundColor Red
    Write-Host "   Current directory: $PWD" -ForegroundColor Yellow
    pause
    exit 1
}

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  Warning: .env file not found in root directory" -ForegroundColor Yellow
    Write-Host "   Make sure your environment variables are configured" -ForegroundColor Yellow
    Write-Host ""
}

# Check if backend dependencies are installed
if (-not (Test-Path "backend/node_modules")) {
    Write-Host "📦 Installing backend dependencies..." -ForegroundColor Yellow
    Set-Location backend
    npm install
    Set-Location ..
}

# Check if frontend dependencies are installed
if (-not (Test-Path "frontend/node_modules")) {
    Write-Host "📦 Installing frontend dependencies..." -ForegroundColor Yellow
    Set-Location frontend
    npm install
    Set-Location ..
}

Write-Host "Starting servers..." -ForegroundColor Green
Write-Host ""
Write-Host "Backend will start on:  http://localhost:4000" -ForegroundColor Cyan
Write-Host "Frontend will start on: http://localhost:3001" -ForegroundColor Cyan
Write-Host ""
Write-Host "💡 Tip: Close the terminal windows to stop the servers" -ForegroundColor Gray
Write-Host ""

# Start backend in new terminal
Write-Host "▶️  Starting backend server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host '🔧 Backend Server' -ForegroundColor Cyan; cd '$PWD/backend'; npm run dev"

# Wait 5 seconds for backend to initialize
Write-Host "   Waiting for backend to initialize..." -ForegroundColor Gray
Start-Sleep -Seconds 5

# Start frontend in new terminal  
Write-Host "▶️  Starting frontend server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host '🎨 Frontend Server' -ForegroundColor Cyan; cd '$PWD/frontend'; npm run dev"

Write-Host ""
Write-Host "✅ Servers are starting!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Wait ~10 seconds for both servers to fully start" -ForegroundColor White
Write-Host "  2. Check backend terminal for: '🚀 Berry Delivery API running...'" -ForegroundColor White
Write-Host "  3. Check frontend terminal for: '✓ Ready in...'" -ForegroundColor White
Write-Host "  4. Open your browser: http://localhost:3001" -ForegroundColor White
Write-Host ""
Write-Host "Press Enter to open the application in your browser..." -ForegroundColor Yellow
pause

# Open browser
Start-Process "http://localhost:3001"

Write-Host ""
Write-Host "✨ Happy coding!" -ForegroundColor Magenta
