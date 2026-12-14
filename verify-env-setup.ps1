# ================================================================
# Berry Delivery - Environment Variables Verification Script
# ================================================================

Write-Host "`n================================================================" -ForegroundColor Cyan
Write-Host "VERIFYING ENVIRONMENT SETUP FOR DEPLOYMENT" -ForegroundColor Cyan
Write-Host "================================================================`n" -ForegroundColor Cyan

$errors = 0
$warnings = 0

# Check if .env file exists
if (Test-Path ".env") {
    Write-Host "✅ .env file found" -ForegroundColor Green
} else {
    Write-Host "❌ .env file NOT found!" -ForegroundColor Red
    $errors++
}

# Load .env file
$envVars = @{}
if (Test-Path ".env") {
    Get-Content ".env" | ForEach-Object {
        if ($_ -match '^\s*([^#][^=]+)=(.*)$') {
            $key = $matches[1].Trim()
            $value = $matches[2].Trim().Trim('"')
            $envVars[$key] = $value
        }
    }
}

Write-Host "`n----------------------------------------------------------------" -ForegroundColor Cyan
Write-Host "REQUIRED VARIABLES CHECK" -ForegroundColor Cyan
Write-Host "----------------------------------------------------------------`n" -ForegroundColor Cyan

# Define required variables
$requiredVars = @(
    @{Name="DATABASE_URL"; Description="Neon PostgreSQL Connection"},
    @{Name="DIRECT_URL"; Description="Neon Direct Connection"},
    @{Name="JWT_SECRET"; Description="JWT Authentication Secret"},
    @{Name="REFRESH_TOKEN_SECRET"; Description="Refresh Token Secret"},
    @{Name="GOOGLE_CLIENT_ID"; Description="Google OAuth Client ID"},
    @{Name="GOOGLE_CLIENT_SECRET"; Description="Google OAuth Secret"},
    @{Name="CLOUDINARY_CLOUD_NAME"; Description="Cloudinary Cloud Name"},
    @{Name="CLOUDINARY_API_KEY"; Description="Cloudinary API Key"},
    @{Name="CLOUDINARY_API_SECRET"; Description="Cloudinary API Secret"},
    @{Name="BREVO_API_KEY"; Description="Brevo Email API Key"},
    @{Name="EMAIL_HOST"; Description="Email SMTP Host"},
    @{Name="EMAIL_USER"; Description="Email User"},
    @{Name="EMAIL_PASSWORD"; Description="Email Password"},
    @{Name="ADMIN_EMAIL"; Description="Admin Email Address"}
)

foreach ($var in $requiredVars) {
    $value = $envVars[$var.Name]
    if ([string]::IsNullOrWhiteSpace($value) -or $value -like "*YOUR*" -or $value -like "*your-*") {
        Write-Host "❌ $($var.Name)" -ForegroundColor Red
        Write-Host "   Description: $($var.Description)" -ForegroundColor Gray
        Write-Host "   Status: NOT SET or using placeholder" -ForegroundColor Red
        $errors++
    } else {
        Write-Host "✅ $($var.Name)" -ForegroundColor Green
        Write-Host "   Description: $($var.Description)" -ForegroundColor Gray
        Write-Host "   Value: $($value.Substring(0, [Math]::Min(30, $value.Length)))..." -ForegroundColor Gray
    }
    Write-Host ""
}

Write-Host "`n----------------------------------------------------------------" -ForegroundColor Cyan
Write-Host "OPTIONAL VARIABLES CHECK" -ForegroundColor Cyan
Write-Host "----------------------------------------------------------------`n" -ForegroundColor Cyan

$optionalVars = @(
    @{Name="REDIS_URL"; Description="Redis Cache (Optional)"},
    @{Name="CHAPA_SECRET_KEY"; Description="Chapa Payment Gateway"},
    @{Name="STRIPE_SECRET_KEY"; Description="Stripe Payments"},
    @{Name="TWILIO_ACCOUNT_SID"; Description="Twilio SMS"}
)

foreach ($var in $optionalVars) {
    $value = $envVars[$var.Name]
    if ([string]::IsNullOrWhiteSpace($value)) {
        Write-Host "⚪ $($var.Name)" -ForegroundColor Yellow
        Write-Host "   Description: $($var.Description)" -ForegroundColor Gray
        Write-Host "   Status: Not configured (optional)" -ForegroundColor Yellow
        $warnings++
    } else {
        Write-Host "✅ $($var.Name)" -ForegroundColor Green
        Write-Host "   Description: $($var.Description)" -ForegroundColor Gray
        Write-Host "   Value: Configured" -ForegroundColor Green
    }
    Write-Host ""
}

Write-Host "`n----------------------------------------------------------------" -ForegroundColor Cyan
Write-Host "URL CONFIGURATION" -ForegroundColor Cyan
Write-Host "----------------------------------------------------------------`n" -ForegroundColor Cyan

# Check URLs
$devFrontend = $envVars["NEXT_PUBLIC_FRONTEND_URL"]
$devBackend = $envVars["NEXT_PUBLIC_API_URL"]

Write-Host "Development URLs:" -ForegroundColor White
Write-Host "  Frontend: $devFrontend" -ForegroundColor Gray
Write-Host "  Backend:  $devBackend" -ForegroundColor Gray
Write-Host ""

Write-Host "⚠️  FOR DEPLOYMENT, YOU NEED TO:" -ForegroundColor Yellow
Write-Host "  1. Deploy backend to Render first" -ForegroundColor Gray
Write-Host "  2. Copy backend URL (e.g., https://berry-delivery-backend.onrender.com)" -ForegroundColor Gray
Write-Host "  3. Deploy frontend to Vercel" -ForegroundColor Gray
Write-Host "  4. Copy frontend URL (e.g., https://berry-delivery-xxxx.vercel.app)" -ForegroundColor Gray
Write-Host "  5. Update environment variables in both services" -ForegroundColor Gray
Write-Host ""

Write-Host "`n----------------------------------------------------------------" -ForegroundColor Cyan
Write-Host "SUMMARY" -ForegroundColor Cyan
Write-Host "----------------------------------------------------------------`n" -ForegroundColor Cyan

$total = $requiredVars.Count
$configured = $total - $errors

if ($errors -eq 0) {
    Write-Host "✅ ALL REQUIRED VARIABLES CONFIGURED!" -ForegroundColor Green
    Write-Host "   Ready for deployment: $configured/$total variables set" -ForegroundColor Green
} else {
    Write-Host "❌ MISSING REQUIRED VARIABLES!" -ForegroundColor Red
    Write-Host "   Configured: $configured/$total" -ForegroundColor Red
    Write-Host "   Missing: $errors" -ForegroundColor Red
}

if ($warnings -gt 0) {
    Write-Host "⚠️  Optional variables not configured: $warnings" -ForegroundColor Yellow
    Write-Host "   These are optional and can be added later if needed" -ForegroundColor Gray
}

Write-Host "`n----------------------------------------------------------------" -ForegroundColor Cyan
Write-Host "NEXT STEPS" -ForegroundColor Cyan
Write-Host "----------------------------------------------------------------`n" -ForegroundColor Cyan

if ($errors -eq 0) {
    Write-Host "✅ You're ready to deploy!" -ForegroundColor Green
    Write-Host ""
    Write-Host "1. Read: DEPLOYMENT_SETUP_COMPLETE.md" -ForegroundColor White
    Write-Host "2. Deploy backend to Render" -ForegroundColor White
    Write-Host "3. Deploy frontend to Vercel" -ForegroundColor White
    Write-Host "4. Update URLs in both services" -ForegroundColor White
    Write-Host "5. Test your deployment" -ForegroundColor White
} else {
    Write-Host "❌ Fix missing variables first!" -ForegroundColor Red
    Write-Host ""
    Write-Host "1. Check your .env file" -ForegroundColor White
    Write-Host "2. Update missing variables" -ForegroundColor White
    Write-Host "3. Run this script again: .\verify-env-setup.ps1" -ForegroundColor White
    Write-Host "4. See: ENVIRONMENT_VARIABLES_COMPLETE.md for details" -ForegroundColor White
}

Write-Host "`n================================================================`n" -ForegroundColor Cyan

# Exit with error code if there are errors
if ($errors -gt 0) {
    exit 1
}
