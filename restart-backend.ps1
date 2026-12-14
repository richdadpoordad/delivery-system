# Restart Backend Server - Clean Restart
# This kills old Node processes and starts fresh

Write-Host "🔄 Restarting Backend Server..." -ForegroundColor Cyan
Write-Host ""

# Navigate to backend directory
$backendPath = Join-Path $PSScriptRoot "backend"

if (-not (Test-Path $backendPath)) {
    Write-Host "❌ Error: backend directory not found" -ForegroundColor Red
    Write-Host "   Make sure you're running this from the berry-delivery root" -ForegroundColor Yellow
    pause
    exit 1
}

# Step 1: Find and kill old backend processes
Write-Host "Step 1: Stopping old Node.js processes..." -ForegroundColor Yellow

$nodeProcesses = Get-Process -Name node -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "   Found $($nodeProcesses.Count) Node.js process(es)" -ForegroundColor Gray
    
    foreach ($proc in $nodeProcesses) {
        try {
            Write-Host "   Stopping process $($proc.Id)..." -ForegroundColor Gray
            Stop-Process -Id $proc.Id -Force -ErrorAction Stop
        } catch {
            Write-Host "   ⚠️  Could not stop process $($proc.Id)" -ForegroundColor Yellow
        }
    }
    
    # Wait for processes to fully terminate
    Start-Sleep -Seconds 2
    Write-Host "   ✅ Old processes stopped" -ForegroundColor Green
} else {
    Write-Host "   No Node.js processes found" -ForegroundColor Gray
}

Write-Host ""

# Step 2: Check if ports are free
Write-Host "Step 2: Checking if port 4000 is free..." -ForegroundColor Yellow

$port4000 = Get-NetTCPConnection -LocalPort 4000 -ErrorAction SilentlyContinue
if ($port4000) {
    Write-Host "   ⚠️  Port 4000 is still in use" -ForegroundColor Yellow
    Write-Host "   Waiting 3 seconds for port to be released..." -ForegroundColor Gray
    Start-Sleep -Seconds 3
    
    $port4000Check = Get-NetTCPConnection -LocalPort 4000 -ErrorAction SilentlyContinue
    if ($port4000Check) {
        Write-Host "   ❌ Port 4000 is still in use. Manual cleanup needed." -ForegroundColor Red
        Write-Host ""
        Write-Host "   Run this command to find and kill the process:" -ForegroundColor Yellow
        Write-Host "   netstat -ano | findstr :4000" -ForegroundColor White
        Write-Host "   taskkill /PID <PID> /F" -ForegroundColor White
        pause
        exit 1
    }
}

Write-Host "   ✅ Port 4000 is free" -ForegroundColor Green
Write-Host ""

# Step 3: Start backend server in new window
Write-Host "Step 3: Starting backend server..." -ForegroundColor Yellow

# Start backend in a new PowerShell window
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Write-Host '🔧 Backend Server - Berry Delivery' -ForegroundColor Cyan; " +
    "Write-Host '================================' -ForegroundColor Cyan; " +
    "Write-Host ''; " +
    "cd '$backendPath'; " +
    "Write-Host 'Starting server...' -ForegroundColor Yellow; " +
    "Write-Host ''; " +
    "npm run dev"
)

Write-Host "   ✅ Backend server starting in new window" -ForegroundColor Green
Write-Host ""

# Step 4: Wait and verify
Write-Host "Step 4: Waiting for backend to start..." -ForegroundColor Yellow
Write-Host "   This usually takes 5-10 seconds" -ForegroundColor Gray

for ($i = 10; $i -gt 0; $i--) {
    Write-Host "   Waiting... $i seconds" -ForegroundColor Gray
    Start-Sleep -Seconds 1
}

Write-Host ""

# Check if backend is responding
Write-Host "Step 5: Checking backend health..." -ForegroundColor Yellow

try {
    $response = Invoke-WebRequest -Uri "http://localhost:4000/health" -Method GET -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
    
    if ($response.StatusCode -eq 200) {
        Write-Host "   ✅ Backend is responding!" -ForegroundColor Green
        $healthData = $response.Content | ConvertFrom-Json
        Write-Host ""
        Write-Host "   Health Check:" -ForegroundColor Cyan
        Write-Host "   - Status: $($healthData.status)" -ForegroundColor White
        Write-Host "   - Database: $($healthData.database)" -ForegroundColor White
        Write-Host "   - Redis: $($healthData.redis)" -ForegroundColor White
        Write-Host ""
    } else {
        Write-Host "   ⚠️  Backend returned status $($response.StatusCode)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   ⚠️  Backend not responding yet" -ForegroundColor Yellow
    Write-Host "   This is normal if the server is still starting" -ForegroundColor Gray
    Write-Host "   Check the backend terminal window for startup messages" -ForegroundColor Gray
    Write-Host ""
}

# Final instructions
Write-Host "✅ Backend Restart Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Check the backend terminal window" -ForegroundColor White
Write-Host "     Should see: '🚀 Berry Delivery API running on http://localhost:4000'" -ForegroundColor White
Write-Host ""
Write-Host "  2. Open your browser and clear cache:" -ForegroundColor White
Write-Host "     - Press F12 (DevTools)" -ForegroundColor White
Write-Host "     - Go to Application tab" -ForegroundColor White
Write-Host "     - Click 'Clear site data'" -ForegroundColor White
Write-Host "     - Close DevTools" -ForegroundColor White
Write-Host "     - Hard reload: Ctrl+Shift+R" -ForegroundColor White
Write-Host ""
Write-Host "  3. Test your app at: http://localhost:3001" -ForegroundColor White
Write-Host ""
Write-Host "🎯 CORS errors should now be gone!" -ForegroundColor Magenta
Write-Host ""

pause
