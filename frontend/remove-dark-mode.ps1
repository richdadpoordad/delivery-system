# Remove Dark Mode Classes from Frontend
# This script removes all dark: classes and dark mode specific code

$files = Get-ChildItem -Recurse -Path "src" -Filter "*.tsx" -File | Where-Object { $_.FullName -notmatch "node_modules" }

$totalFiles = 0
$modifiedFiles = 0

foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName -Raw -ErrorAction SilentlyContinue
    
    if ($null -eq $content -or $content.Length -eq 0) {
        continue
    }
    
    $totalFiles++
    $originalContent = $content
    
    # Pattern 1: Remove dark: classes in classNames (most common)
    # Matches: dark:text-white, dark:bg-slate-900, etc.
    $content = $content -replace '\s+dark:[a-zA-Z0-9_\-\/\[\]\.]+', ''
    
    # Pattern 2: Remove dark mode in conditional classes with cn()
    # Clean up multiple spaces and newlines that might remain
    $content = $content -replace '\s{2,}', ' '
    $content = $content -replace '``\s+', '``'
    
    # Pattern 3: Clean up empty string literals in classNames
    $content = $content -replace 'className="\s+"', 'className="'
    $content = $content -replace "className='\s+'", "className='"
    $content = $content -replace 'className=\{cn\(\s*,', 'className={cn('
    $content = $content -replace ',\s*,', ','
    $content = $content -replace '\(\s*,', '('
    $content = $content -replace ',\s*\)', ')'
    
    # Check if content was modified
    if ($content -ne $originalContent) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        $modifiedFiles++
        Write-Host "Modified: $($file.Name)" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "========================================"
Write-Host "Dark Mode Removal Complete!" -ForegroundColor Green
Write-Host "Total files scanned: $totalFiles"
Write-Host "Files modified: $modifiedFiles"
Write-Host "========================================"
Write-Host ""
