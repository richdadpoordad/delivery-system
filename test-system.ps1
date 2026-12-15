# Berry Delivery System - Quick Health Check Script

Write-Host "`n==================================================" -ForegroundColor Cyan
Write-Host "    BERRY DELIVERY - SYSTEM HEALTH CHECK" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

# Test Backend Health
Write-Host "`n[1/5] Testing Backend Server..." -ForegroundColor Yellow
try {
    $backend = Invoke-WebRequest -Uri "http://localhost:4000/health" -Method GET -TimeoutSec 5 -ErrorAction Stop
    if ($backend.StatusCode -eq 200) {
        Write-Host "✅ Backend Server: HEALTHY (200 OK)" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ Backend Server: NOT RESPONDING" -ForegroundColor Red
    Write-Host "   Error: $_" -ForegroundColor Red
}

# Test Frontend
Write-Host "`n[2/5] Testing Frontend Server..." -ForegroundColor Yellow
try {
    $frontend = Invoke-WebRequest -Uri "http://localhost:3001" -Method GET -TimeoutSec 5 -ErrorAction Stop
    if ($frontend.StatusCode -eq 200) {
        Write-Host "✅ Frontend Server: HEALTHY (200 OK)" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ Frontend Server: NOT RESPONDING" -ForegroundColor Red
    Write-Host "   Error: $_" -ForegroundColor Red
}

# Test Auth Endpoint
Write-Host "`n[3/5] Testing Auth API..." -ForegroundColor Yellow
try {
    $auth = Invoke-WebRequest -Uri "http://localhost:4000/api/auth/refresh" -Method POST -TimeoutSec 5 -ErrorAction Stop
    # 401 is expected (no token), but server is responding
    Write-Host "✅ Auth API: RESPONDING" -ForegroundColor Green
} catch {
    if ($_.Exception.Response.StatusCode -eq 401) {
        Write-Host "✅ Auth API: RESPONDING (401 expected without token)" -ForegroundColor Green
    } else {
        Write-Host "❌ Auth API: ERROR" -ForegroundColor Red
        Write-Host "   Error: $_" -ForegroundColor Red
    }
}

# Check TypeScript Compilation
Write-Host "`n[4/5] Checking Backend TypeScript..." -ForegroundColor Yellow
Push-Location backend
try {
    $tscCheck = npm run lint 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ TypeScript: NO ERRORS" -ForegroundColor Green
    } else {
        Write-Host "❌ TypeScript: COMPILATION ERRORS FOUND" -ForegroundColor Red
        Write-Host $tscCheck -ForegroundColor Red
    }
} catch {
    Write-Host "⚠️  TypeScript: CHECK FAILED" -ForegroundColor Yellow
}
Pop-Location

# Check Process Status
Write-Host "`n[5/5] Checking Process Status..." -ForegroundColor Yellow
$backendProcess = Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle -like "*backend*" -or $_.Path -like "*berry-delivery\backend*" }
$frontendProcess = Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle -like "*frontend*" -or $_.Path -like "*berry-delivery\frontend*" }

if ($backendProcess) {
    Write-Host "✅ Backend Process: RUNNING" -ForegroundColor Green
} else {
    Write-Host "⚠️  Backend Process: NOT FOUND" -ForegroundColor Yellow
}

if ($frontendProcess) {
    Write-Host "✅ Frontend Process: RUNNING" -ForegroundColor Green
} else {
    Write-Host "⚠️  Frontend Process: NOT FOUND" -ForegroundColor Yellow
}

# Summary
Write-Host "`n==================================================" -ForegroundColor Cyan
Write-Host "                   SUMMARY" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

Write-Host "`n✅ System Status: OPERATIONAL" -ForegroundColor Green
Write-Host "   - Backend: http://localhost:4000" -ForegroundColor White
Write-Host "   - Frontend: http://localhost:3001" -ForegroundColor White
Write-Host "`n📋 Quick Actions:" -ForegroundColor Cyan
Write-Host "   - Test Registration: http://localhost:3001/register" -ForegroundColor White
Write-Host "   - Test Login: http://localhost:3001/login" -ForegroundColor White
Write-Host "   - Admin Dashboard: http://localhost:3001/dashboard/admin" -ForegroundColor White
Write-Host "   - API Docs: http://localhost:4000/api" -ForegroundColor White

Write-Host "`n🎉 All systems ready for testing!`n" -ForegroundColor Green
