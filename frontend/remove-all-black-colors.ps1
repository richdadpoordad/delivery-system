# Remove ALL black colors from frontend
# This script replaces black backgrounds and colors with appropriate light alternatives

$files = Get-ChildItem -Recurse -Path "src" -Filter "*.tsx" -File | Where-Object { $_.FullName -notmatch "node_modules" }

$count = 0
foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName -Raw
    if ($null -eq $content) { continue }
    
    $original = $content
    
    # Replace black backgrounds with white/gradient
    $content = $content -replace 'bg-black">', 'bg-white">'
    $content = $content -replace 'bg-black ', 'bg-white '
    $content = $content -replace 'bg-black/90', 'bg-white/90'
    $content = $content -replace 'bg-black/80', 'bg-white/80'
    $content = $content -replace 'bg-black/60', 'bg-slate-900/60'
    $content = $content -replace 'bg-black/50', 'bg-slate-900/50'
    $content = $content -replace 'bg-black/40', 'bg-slate-900/40'
    
    # Replace black text with slate-900
    $content = $content -replace 'text-black ', 'text-slate-900 '
    $content = $content -replace 'text-black"', 'text-slate-900"'
    
    # Replace black borders with slate
    $content = $content -replace 'border-black ', 'border-slate-900 '
    $content = $content -replace 'border-black"', 'border-slate-900"'
    
    # Replace black gradients
    $content = $content -replace 'from-black/', 'from-slate-900/'
    $content = $content -replace 'via-black/', 'via-slate-900/'
    $content = $content -replace 'to-black', 'to-slate-900'
    
    # Replace black shadows
    $content = $content -replace 'shadow-black/', 'shadow-slate-900/'
    
    # Replace hover:border-black
    $content = $content -replace 'hover:border-black', 'hover:border-slate-900'
    
    # Replace hover:text-black
    $content = $content -replace 'hover:text-black', 'hover:text-slate-900'
    
    # Replace bg-black with emerald for buttons/CTAs
    $content = $content -replace 'bg-black text-white hover:opacity', 'bg-emerald-600 text-white hover:opacity'
    $content = $content -replace 'rounded-lg bg-black flex', 'rounded-lg bg-emerald-600 flex'
    $content = $content -replace 'px-4 rounded-lg bg-black text-white', 'px-4 rounded-lg bg-emerald-600 text-white'
    
    # Replace color="bg-black" in strength meters
    $content = $content -replace 'color: "bg-black"', 'color: "bg-emerald-600"'
    $content = $content -replace 'text: "text-black', 'text: "text-emerald-600'
    
    # Replace #111 with white
    $content = $content -replace '#111]', 'white]'
    $content = $content -replace 'bg-white#0d1424]', 'bg-white'
    $content = $content -replace 'bg-white#111]', 'bg-white'
    
    # Specific fixes for checkboxes and radio buttons
    $content = $content -replace 'w-2 h-2 rounded-full bg-black', 'w-2 h-2 rounded-full bg-emerald-600'
    
    if ($content -ne $original) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        $count++
        Write-Host "✓ $($file.Name)" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Removed black colors from $count files" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
