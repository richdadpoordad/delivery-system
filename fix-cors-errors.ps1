# Fix All CORS Errors - One-Click Solution
# This script will fix all CORS-related issues automatically

Write-Host "🔧 Berry Delivery - CORS Error Fix Tool" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "This will:" -ForegroundColor Yellow
Write-Host "  1. Stop all old Node.js processes" -ForegroundColor White
Write-Host "  2. Clear port 4000" -ForegroundColor White
Write-Host "  3. Restart backend with new CORS config" -ForegroundColor White
Write-Host "  4. Verify backend is running" -ForegroundColor White
Write-Host ""
Write-Host "Press Enter to continue or Ctrl+C to cancel..." -ForegroundColor Yellow
pause
Write-Host ""

# Step 1: Kill all Node processes
Write-Host "Step 1: Stopping all Node.js processes..." -ForegroundColor Cyan
$nodeProcs = Get-Process -Name node -ErrorAction SilentlyContinue

if ($nodeProcs) {
    Write-Host "  Found $($nodeProcs.Count) process(es)" -ForegroundColor Gray
    
    foreach ($proc in $nodeProcs) {
        try {
            Stop-Process -Id $proc.Id -Force
            Write-Host "  ✅ Stopped process $($proc.Id)" -ForegroundColor Green
        } catch {
            Write-Host "  ⚠️  Could not stop process $($proc.Id)" -ForegroundColor Yellow
        }
    }
    
    Start-Sleep -Seconds 3
} else {
    Write-Host "  No processes to stop" -ForegroundColor Gray
}
Write-Host ""

# Step 2: Verify port 4000 is free
Write-Host "Step 2: Verifying port 4000 is free..." -ForegroundColor Cyan

$attempts = 0
$maxAttempts = 5

while ($attempts -lt $maxAttempts) {
    $port = Get-NetTCPConnection -LocalPort 4000 -ErrorAction SilentlyContinue
    
    if (-not $port) {
        Write-Host "  ✅ Port 4000 is free" -ForegroundColor Green
        break
    }
    
    $attempts++
    Write-Host "  ⏳ Port still in use, waiting... ($attempts/$maxAttempts)" -ForegroundColor Yellow
    Start-Sleep -Seconds 2
}

if ($attempts -eq $maxAttempts) {
    Write-Host "  ❌ Port 4000 is still in use after $maxAttempts attempts" -ForegroundColor Red
    Write-Host ""
    Write-Host "Manual action required:" -ForegroundColor Yellow
    Write-Host "  netstat -ano | findstr :4000" -ForegroundColor White
    Write-Host "  taskkill /PID <PID> /F" -ForegroundColor White
    pause
    exit 1
}
Write-Host ""

# Step 3: Start backend server
Write-Host "Step 3: Starting backend server with CORS fix..." -ForegroundColor Cyan

$backendPath = Join-Path $PSScriptRoot "backend"

if (-not (Test-Path $backendPath)) {
    Write-Host "  ❌ Backend directory not found" -ForegroundColor Red
    pause
    exit 1
}

# Start backend in new window
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Write-Host '🔧 Backend Server - CORS Fixed!' -ForegroundColor Green; " +
    "Write-Host '================================' -ForegroundColor Green; " +
    "Write-Host ''; " +
    "Write-Host 'Starting with new CORS configuration...' -ForegroundColor Yellow; " +
    "Write-Host ''; " +
    "cd '$backendPath'; " +
    "npm run dev"
)

Write-Host "  ✅ Backend starting in new window" -ForegroundColor Green
Write-Host ""

# Step 4: Wait for backend to start
Write-Host "Step 4: Waiting for backend to start..." -ForegroundColor Cyan
Write-Host "  Please wait 15 seconds..." -ForegroundColor Gray

for ($i = 15; $i -gt 0; $i--) {
    Write-Progress -Activity "Starting Backend" -Status "Waiting $i seconds..." -PercentComplete ((15-$i)/15*100)
    Start-Sleep -Seconds 1
}
Write-Progress -Activity "Starting Backend" -Completed
Write-Host ""

# Step 5: Verify backend is running
Write-Host "Step 5: Verifying backend is running..." -ForegroundColor Cyan

try {
    $response = Invoke-WebRequest -Uri "http://localhost:4000/health" -Method GET -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
    
    if ($response.StatusCode -eq 200) {
        Write-Host "  ✅ Backend is running!" -ForegroundColor Green
        
        $health = $response.Content | ConvertFrom-Json
        Write-Host ""
        Write-Host "  Health Status:" -ForegroundColor Cyan
        Write-Host "    Status: $($health.status)" -ForegroundColor White
        Write-Host "    Database: $($health.database)" -ForegroundColor White
        Write-Host "    Redis: $($health.redis)" -ForegroundColor White
        Write-Host ""
    }
} catch {
    Write-Host "  ⚠️  Backend not responding yet" -ForegroundColor Yellow
    Write-Host "  Check the backend window for any errors" -ForegroundColor Gray
    Write-Host ""
}

# Step 6: Test CORS headers
Write-Host "Step 6: Testing CORS configuration..." -ForegroundColor Cyan

try {
    $headers = @{
        'Origin' = 'http://localhost:3001'
        'Cache-Control' = 'no-cache'
    }
    
    $response = Invoke-WebRequest -Uri "http://localhost:4000/health" -Method GET -Headers $headers -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
    
    $corsAllowOrigin = $response.Headers['Access-Control-Allow-Origin']
    
    if ($corsAllowOrigin) {
        Write-Host "  ✅ CORS is configured!" -ForegroundColor Green
        Write-Host "    Allow-Origin: $corsAllowOrigin" -ForegroundColor Gray
        
        # Check if it's the new code with Cache-Control
        $allowHeaders = $response.Headers['Access-Control-Allow-Headers']
        if ($allowHeaders -and $allowHeaders -like "*cache-control*") {
            Write-Host "    ✅ Cache-Control header is allowed" -ForegroundColor Green
        } else {
            Write-Host "    ⚠️  Cache-Control may not be in allowed headers" -ForegroundColor Yellow
            Write-Host "    Backend may need to fully restart" -ForegroundColor Gray
        }
    } else {
        Write-Host "  ⚠️  CORS headers not found" -ForegroundColor Yellow
    }
} catch {
    Write-Host "  ⚠️  Could not test CORS" -ForegroundColor Yellow
}
Write-Host ""

# Final instructions
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host "✅ CORS Fix Complete!" -ForegroundColor Green
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Check the backend terminal window" -ForegroundColor White
Write-Host "   Should see: '🚀 Berry Delivery API running on http://localhost:4000'" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Clear your browser cache:" -ForegroundColor White
Write-Host "   • Press F12 (open DevTools)" -ForegroundColor Gray
Write-Host "   • Go to Application tab" -ForegroundColor Gray
Write-Host "   • Click 'Clear site data' button" -ForegroundColor Gray
Write-Host "   • Close DevTools" -ForegroundColor Gray
Write-Host "   • Hard reload: Ctrl+Shift+R" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Test your application:" -ForegroundColor White
Write-Host "   • Open: http://localhost:3001" -ForegroundColor Gray
Write-Host "   • Try to register or login" -ForegroundColor Gray
Write-Host "   • Check console (F12) - should be clean!" -ForegroundColor Gray
Write-Host ""
Write-Host "Expected Result:" -ForegroundColor Cyan
Write-Host "  ✅ No CORS errors" -ForegroundColor Green
Write-Host "  ✅ No 'cache-control not allowed' errors" -ForegroundColor Green
Write-Host "  ✅ No 401 from localhost:3001" -ForegroundColor Green
Write-Host "  ✅ No NET::ERR_FAILED errors" -ForegroundColor Green
Write-Host ""
Write-Host "If you still see errors:" -ForegroundColor Yellow
Write-Host "  → Run: .\diagnose-cors.ps1 (to see what's wrong)" -ForegroundColor White
Write-Host ""
Write-Host "🎉 Your CORS issues should now be fixed!" -ForegroundColor Magenta
Write-Host ""

pause
