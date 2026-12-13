# Fix formatting for compressed TSX files
$files = Get-ChildItem -Recurse -Path "src" -Filter "*.tsx" -File

foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName -Raw
    
    # Skip if file is already formatted (more than 10 lines)
    $lineCount = ($content -split "`n").Count
    if ($lineCount -gt 10) {
        continue
    }
    
    # Add newlines after common patterns
    $content = $content -replace ';\s*import\s', ";`nimport "
    $content = $content -replace ';\s*export\s', ";`nexport "
    $content = $content -replace '}\s*export\s', "}`nexport "
    $content = $content -replace ';\s*const\s', ";`nconst "
    $content = $content -replace ';\s*function\s', ";`nfunction "
    $content = $content -replace '}\s*function\s', "}`nfunction "
    $content = $content -replace ';\s*return\s*\(', ";`nreturn ("
    $content = $content -replace '}\s*return\s*\(', "}`nreturn ("
    
    Set-Content -Path $file.FullName -Value $content -NoNewline
    Write-Host "Fixed: $($file.Name)" -ForegroundColor Green
}

Write-Host "Formatting fixes applied!"
