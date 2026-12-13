# Remove ONLY dark: classes without destroying formatting
$files = Get-ChildItem -Recurse -Path "src" -Filter "*.tsx" -File | Where-Object { $_.FullName -notmatch "node_modules" }

$totalModified = 0

foreach ($file in $files) {
    $lines = Get-Content -Path $file.FullName
    $modified = $false
    
    for ($i = 0; $i -lt $lines.Count; $i++) {
        $originalLine = $lines[$i]
        $newLine = $originalLine
        
        # Remove dark: utility classes (matches dark:text-white, dark:bg-slate-900/50, etc.)
        while ($newLine -match '(\s+)dark:[a-zA-Z0-9_\-\/\[\]\.]+') {
            $newLine = $newLine -replace '(\s+)dark:[a-zA-Z0-9_\-\/\[\]\.]+', ''
            $modified = $true
        }
        
        # Clean up double spaces that might remain
        $newLine = $newLine -replace '\s{2,}', ' '
        
        # Update line if changed
        if ($newLine -ne $originalLine) {
            $lines[$i] = $newLine
        }
    }
    
    if ($modified) {
        Set-Content -Path $file.FullName -Value $lines
        $totalModified++
        Write-Host "✓ $($file.Name)" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "========================================"
Write-Host "Dark classes removed from $totalModified files" -ForegroundColor Cyan
Write-Host "========================================"
