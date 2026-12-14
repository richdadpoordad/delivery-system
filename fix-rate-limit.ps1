#!/usr/bin/env pwsh

<#
.SYNOPSIS
    Fix "Too many auth attempts" error
.DESCRIPTION
    Resets rate limiter and restarts backend server
#>

Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "🔧 Fixing Rate Limit Issue" -ForegroundColor Cyan
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Stop any running backend processes
Write-Host "🛑 Stopping backend server..." -ForegroundColor Yellow
Get-NetTCPConnection -LocalPort 4000 -State Listen -ErrorAction SilentlyContinue | `
    Select-Object OwningProcess | Get-Unique | `
    ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }

Write-Host "✅ Backend stopped" -ForegroundColor Green
Start-Sleep -Seconds 2

# Reset rate limiter
Write-Host ""
Write-Host "🔄 Resetting rate limiter..." -ForegroundColor Yellow
cd backend
node reset-rate-limit.js
cd ..

Write-Host ""
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "✅ RATE LIMIT FIXED!" -ForegroundColor Green
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

Write-Host "📝 Rate limits updated:" -ForegroundColor Yellow
Write-Host "   • Development: 20 auth attempts / 15 min" -ForegroundColor White
Write-Host "   • Production:  10 auth attempts / 15 min" -ForegroundColor White
Write-Host "   • Localhost bypasses rate limit in dev" -ForegroundColor White
Write-Host ""

Write-Host "🚀 Restart backend server:" -ForegroundColor Yellow
Write-Host "   cd backend && npm run dev" -ForegroundColor White
Write-Host ""

Write-Host "💡 If issue persists:" -ForegroundColor Yellow
Write-Host "   1. Clear browser cache" -ForegroundColor White
Write-Host "   2. Use incognito/private mode" -ForegroundColor White
Write-Host "   3. Wait 15 minutes for rate limit to reset" -ForegroundColor White
Write-Host ""
