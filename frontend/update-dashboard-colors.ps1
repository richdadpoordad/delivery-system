# Script to update all dashboard pages to use emerald/teal color scheme (matching landing page)

$pages = @(
    "src/app/dashboard/customer/browse/page.tsx",
    "src/app/dashboard/customer/cart/page.tsx",
    "src/app/dashboard/customer/orders/page.tsx",
    "src/app/dashboard/customer/tracking/page.tsx",
    "src/app/dashboard/customer/notifications/page.tsx",
    "src/app/dashboard/customer/search/page.tsx",
    "src/app/dashboard/customer/reorder/page.tsx",
    "src/app/dashboard/customer/rewards/page.tsx",
    "src/app/dashboard/customer/wallet/page.tsx",
    "src/app/dashboard/customer/settings/page.tsx",
    "src/app/dashboard/customer/help/page.tsx",
    "src/app/dashboard/customer/favorites/page.tsx",
    "src/app/dashboard/customer/offers/page.tsx",
    "src/app/dashboard/customer/addresses/page.tsx",
    "src/app/dashboard/customer/payments/page.tsx",
    "src/app/dashboard/customer/profile/page.tsx",
    "src/app/dashboard/customer/reviews/page.tsx",
    "src/app/dashboard/customer/checkout/page.tsx",
    "src/app/dashboard/customer/messages/page.tsx",
    "src/app/dashboard/customer/page.tsx"
)

Write-Host "Starting color scheme update..." -ForegroundColor Cyan
$filesUpdated = 0

foreach ($page in $pages) {
    if (Test-Path $page) {
        $content = Get-Content $page -Raw
        $originalContent = $content
        
        # Replace purple gradient backgrounds
        $content = $content -replace 'from-\[#342e7c\] via-\[#453e98\] to-\[#2c2766\]', 'from-emerald-50 via-teal-50 to-cyan-50'
        
        # Replace purple gradients
        $content = $content -replace 'from-purple-600 to-indigo-600', 'from-emerald-600 to-teal-600'
        $content = $content -replace 'from-indigo-600 to-purple-600', 'from-emerald-600 to-teal-600'
        
        # Replace purple solid colors
        $content = $content -replace 'bg-purple-600', 'bg-emerald-600'
        $content = $content -replace 'bg-purple-500', 'bg-emerald-500'
        $content = $content -replace 'bg-purple-100', 'bg-emerald-100'
        $content = $content -replace 'bg-purple-50', 'bg-emerald-50'
        $content = $content -replace 'text-purple-600', 'text-emerald-600'
        $content = $content -replace 'text-purple-500', 'text-emerald-500'
        $content = $content -replace 'border-purple-500', 'border-emerald-500'
        $content = $content -replace 'border-purple-300', 'border-emerald-300'
        $content = $content -replace 'border-purple-200', 'border-emerald-200'
        
        # Replace purple hover states
        $content = $content -replace 'hover:bg-purple-700', 'hover:bg-emerald-700'
        $content = $content -replace 'hover:border-purple-300', 'hover:border-emerald-300'
        
        # Replace purple focus states
        $content = $content -replace 'focus:border-purple-500', 'focus:border-emerald-500'
        $content = $content -replace 'focus:ring-purple-500', 'focus:ring-emerald-500'
        
        # Replace indigo colors
        $content = $content -replace 'bg-indigo-600', 'bg-teal-600'
        $content = $content -replace 'bg-indigo-500', 'bg-teal-500'
        $content = $content -replace 'bg-indigo-100', 'bg-teal-100'
        $content = $content -replace 'text-indigo-600', 'text-teal-600'
        
        # Replace pink/rose colors
        $content = $content -replace 'from-pink-600 to-rose-600', 'from-emerald-600 to-teal-600'
        $content = $content -replace 'from-pink-500 to-rose-600', 'from-emerald-500 to-teal-600'
        $content = $content -replace 'bg-pink-600', 'bg-emerald-600'
        $content = $content -replace 'bg-pink-100', 'bg-emerald-100'
        $content = $content -replace 'text-pink-600', 'text-emerald-600'
        
        # Replace shadow colors
        $content = $content -replace 'shadow-purple-200', 'shadow-emerald-200'
        $content = $content -replace 'shadow-pink-200', 'shadow-emerald-200'
        
        if ($content -ne $originalContent) {
            Set-Content -Path $page -Value $content -NoNewline
            Write-Host "✓ Updated: $page" -ForegroundColor Green
            $filesUpdated++
        } else {
            Write-Host "- No changes: $page" -ForegroundColor Yellow
        }
    } else {
        Write-Host "✗ Not found: $page" -ForegroundColor Red
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "✓ Updated $filesUpdated files" -ForegroundColor Green
Write-Host "All dashboard pages now use emerald/teal color scheme!" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan
