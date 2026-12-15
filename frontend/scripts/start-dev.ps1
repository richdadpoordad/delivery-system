# Kill any process using port 3001
Write-Host "🔍 Checking for processes on port 3001..." -ForegroundColor Cyan

$port = 3001
$connections = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue

if ($connections) {
    $pids = $connections | Select-Object -ExpandProperty OwningProcess -Unique
    
    foreach ($pid in $pids) {
        Write-Host "🔪 Killing process $pid using port $port..." -ForegroundColor Yellow
        Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
        Start-Sleep -Milliseconds 500
    }
    
    Write-Host "✅ Port $port is now free!" -ForegroundColor Green
} else {
    Write-Host "✅ Port $port is already free!" -ForegroundColor Green
}

# Clean dev cache
Write-Host "`n🧹 Cleaning development cache..." -ForegroundColor Cyan
node scripts/clean-dev.js

# Start Next.js dev server
Write-Host "`n🚀 Starting Next.js development server on port $port..." -ForegroundColor Green
npm run dev -- -p $port
