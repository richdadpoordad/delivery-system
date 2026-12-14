# CORS Diagnostic Tool
# Checks all common CORS and connection issues

Write-Host "🔍 Berry Delivery - CORS Diagnostic Tool" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$issues = @()
$checks = 0
$passed = 0

# Check 1: Backend process running
Write-Host "Check 1: Backend Process..." -ForegroundColor Yellow
$checks++

$nodeProcs = Get-Process -Name node -ErrorAction SilentlyContinue
if ($nodeProcs) {
    Write-Host "  ✅ Node.js is running ($($nodeProcs.Count) process(es))" -ForegroundColor Green
    $passed++
    
    foreach ($proc in $nodeProcs) {
        $uptime = (Get-Date) - $proc.StartTime
        Write-Host "     Process $($proc.Id): Running for $([math]::Round($uptime.TotalMinutes, 1)) minutes" -ForegroundColor Gray
    }
} else {
    Write-Host "  ❌ No Node.js processes found" -ForegroundColor Red
    $issues += "Backend server not running"
}
Write-Host ""

# Check 2: Port 4000 listening
Write-Host "Check 2: Backend Port (4000)..." -ForegroundColor Yellow
$checks++

$port4000 = Get-NetTCPConnection -LocalPort 4000 -State Listen -ErrorAction SilentlyContinue
if ($port4000) {
    Write-Host "  ✅ Port 4000 is listening" -ForegroundColor Green
    $passed++
} else {
    Write-Host "  ❌ Port 4000 is not listening" -ForegroundColor Red
    $issues += "Backend not listening on port 4000"
}
Write-Host ""

# Check 3: Backend HTTP response
Write-Host "Check 3: Backend HTTP Response..." -ForegroundColor Yellow
$checks++

try {
    $response = Invoke-WebRequest -Uri "http://localhost:4000/health" -Method GET -TimeoutSec 3 -UseBasicParsing -ErrorAction Stop
    
    if ($response.StatusCode -eq 200) {
        Write-Host "  ✅ Backend is responding (200 OK)" -ForegroundColor Green
        $passed++
        
        $health = $response.Content | ConvertFrom-Json
        Write-Host "     Status: $($health.status)" -ForegroundColor Gray
        Write-Host "     Database: $($health.database)" -ForegroundColor Gray
        Write-Host "     Redis: $($health.redis)" -ForegroundColor Gray
    } else {
        Write-Host "  ⚠️  Backend returned status $($response.StatusCode)" -ForegroundColor Yellow
        $issues += "Backend returned non-200 status"
    }
} catch {
    Write-Host "  ❌ Cannot reach backend: $($_.Exception.Message)" -ForegroundColor Red
    $issues += "Backend not reachable at http://localhost:4000"
}
Write-Host ""

# Check 4: CORS Headers
Write-Host "Check 4: CORS Headers..." -ForegroundColor Yellow
$checks++

try {
    $headers = @{
        'Origin' = 'http://localhost:3001'
        'Cache-Control' = 'no-cache'
    }
    
    $response = Invoke-WebRequest -Uri "http://localhost:4000/health" -Method GET -Headers $headers -TimeoutSec 3 -UseBasicParsing -ErrorAction Stop
    
    $corsHeader = $response.Headers['Access-Control-Allow-Origin']
    $allowHeadersHeader = $response.Headers['Access-Control-Allow-Headers']
    
    if ($corsHeader) {
        Write-Host "  ✅ CORS headers present" -ForegroundColor Green
        $passed++
        Write-Host "     Allow-Origin: $corsHeader" -ForegroundColor Gray
        
        if ($allowHeadersHeader) {
            Write-Host "     Allow-Headers: $allowHeadersHeader" -ForegroundColor Gray
            
            if ($allowHeadersHeader -like "*cache-control*") {
                Write-Host "     ✅ Cache-Control is allowed" -ForegroundColor Green
            } else {
                Write-Host "     ❌ Cache-Control NOT in allowed headers" -ForegroundColor Red
                $issues += "Cache-Control header not allowed by CORS"
            }
        }
    } else {
        Write-Host "  ⚠️  No CORS headers found" -ForegroundColor Yellow
        $issues += "CORS headers missing from response"
    }
} catch {
    Write-Host "  ❌ Cannot check CORS: $($_.Exception.Message)" -ForegroundColor Red
    $issues += "Cannot verify CORS configuration"
}
Write-Host ""

# Check 5: Frontend port
Write-Host "Check 5: Frontend Port (3001)..." -ForegroundColor Yellow
$checks++

$port3001 = Get-NetTCPConnection -LocalPort 3001 -State Listen -ErrorAction SilentlyContinue
if ($port3001) {
    Write-Host "  ✅ Port 3001 is listening (Frontend)" -ForegroundColor Green
    $passed++
} else {
    Write-Host "  ⚠️  Port 3001 is not listening" -ForegroundColor Yellow
    Write-Host "     Frontend may not be running" -ForegroundColor Gray
}
Write-Host ""

# Check 6: Environment variables
Write-Host "Check 6: Environment Variables..." -ForegroundColor Yellow
$checks++

$envPath = Join-Path $PSScriptRoot ".env"
if (Test-Path $envPath) {
    Write-Host "  ✅ .env file exists" -ForegroundColor Green
    $passed++
    
    $envContent = Get-Content $envPath -Raw
    
    # Check critical variables
    $criticalVars = @(
        'NEXT_PUBLIC_API_URL',
        'FRONTEND_URL',
        'DATABASE_URL',
        'JWT_SECRET',
        'GOOGLE_CLIENT_ID'
    )
    
    foreach ($var in $criticalVars) {
        if ($envContent -match "$var\s*=") {
            Write-Host "     ✅ $var is set" -ForegroundColor Gray
        } else {
            Write-Host "     ❌ $var is missing" -ForegroundColor Red
            $issues += "$var not found in .env"
        }
    }
} else {
    Write-Host "  ❌ .env file not found" -ForegroundColor Red
    $issues += ".env file missing"
}
Write-Host ""

# Check 7: Node modules installed
Write-Host "Check 7: Dependencies Installed..." -ForegroundColor Yellow
$checks++

$backendModules = Test-Path (Join-Path $PSScriptRoot "backend/node_modules")
$frontendModules = Test-Path (Join-Path $PSScriptRoot "frontend/node_modules")

if ($backendModules -and $frontendModules) {
    Write-Host "  ✅ Both backend and frontend dependencies installed" -ForegroundColor Green
    $passed++
} else {
    if (-not $backendModules) {
        Write-Host "  ❌ Backend node_modules missing" -ForegroundColor Red
        $issues += "Backend dependencies not installed"
    }
    if (-not $frontendModules) {
        Write-Host "  ❌ Frontend node_modules missing" -ForegroundColor Red
        $issues += "Frontend dependencies not installed"
    }
}
Write-Host ""

# Summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "📊 Diagnostic Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Passed: $passed / $checks checks" -ForegroundColor $(if ($passed -eq $checks) { "Green" } else { "Yellow" })
Write-Host ""

if ($issues.Count -eq 0) {
    Write-Host "✅ All checks passed! No issues found." -ForegroundColor Green
    Write-Host ""
    Write-Host "If you're still seeing CORS errors:" -ForegroundColor Yellow
    Write-Host "  1. Clear browser cache (Ctrl+Shift+Delete)" -ForegroundColor White
    Write-Host "  2. Hard reload the page (Ctrl+Shift+R)" -ForegroundColor White
    Write-Host "  3. Check browser console for specific error message" -ForegroundColor White
} else {
    Write-Host "❌ Issues Found:" -ForegroundColor Red
    Write-Host ""
    
    $issueNum = 1
    foreach ($issue in $issues) {
        Write-Host "  $issueNum. $issue" -ForegroundColor Red
        $issueNum++
    }
    
    Write-Host ""
    Write-Host "🔧 Recommended Actions:" -ForegroundColor Yellow
    Write-Host ""
    
    if ($issues -contains "Backend server not running" -or $issues -contains "Backend not listening on port 4000") {
        Write-Host "  → Start the backend server:" -ForegroundColor White
        Write-Host "     cd backend" -ForegroundColor Gray
        Write-Host "     npm run dev" -ForegroundColor Gray
        Write-Host ""
    }
    
    if ($issues -contains "Backend dependencies not installed") {
        Write-Host "  → Install backend dependencies:" -ForegroundColor White
        Write-Host "     cd backend" -ForegroundColor Gray
        Write-Host "     npm install" -ForegroundColor Gray
        Write-Host ""
    }
    
    if ($issues -contains "Frontend dependencies not installed") {
        Write-Host "  → Install frontend dependencies:" -ForegroundColor White
        Write-Host "     cd frontend" -ForegroundColor Gray
        Write-Host "     npm install" -ForegroundColor Gray
        Write-Host ""
    }
    
    if ($issues -contains "Cache-Control header not allowed by CORS") {
        Write-Host "  → Backend needs restart with new CORS config:" -ForegroundColor White
        Write-Host "     .\restart-backend.ps1" -ForegroundColor Gray
        Write-Host ""
    }
    
    if ($issues -contains ".env file missing") {
        Write-Host "  → Copy .env.example to .env and configure it" -ForegroundColor White
        Write-Host "     copy .env.example .env" -ForegroundColor Gray
        Write-Host ""
    }
}

Write-Host ""
Write-Host "Press Enter to exit..." -ForegroundColor Gray
pause
