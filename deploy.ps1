#!/usr/bin/env pwsh

<#
.SYNOPSIS
    Quick deployment script for Berry Delivery System
.DESCRIPTION
    Commits changes, pushes to GitHub, and triggers automatic deployment
.EXAMPLE
    .\deploy.ps1 "feat: add new feature"
#>

param(
    [Parameter(Mandatory=$false)]
    [string]$Message = "chore: deploy to production"
)

Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "🚀 Berry Delivery - Quick Deploy" -ForegroundColor Cyan
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
if (-not (Test-Path "package.json") -and -not (Test-Path "backend/package.json")) {
    Write-Host "❌ Error: Not in project root directory" -ForegroundColor Red
    exit 1
}

# Check git status
Write-Host "📊 Checking git status..." -ForegroundColor Yellow
git status --short

# Ask for confirmation
Write-Host ""
Write-Host "Commit message: $Message" -ForegroundColor Green
$confirm = Read-Host "Continue with deployment? (y/n)"

if ($confirm -ne "y") {
    Write-Host "❌ Deployment cancelled" -ForegroundColor Red
    exit 0
}

Write-Host ""
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "📦 Step 1/4: Staging changes..." -ForegroundColor Cyan
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan

# Add all changes
git add .

Write-Host "✅ Changes staged" -ForegroundColor Green
Write-Host ""

Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "💾 Step 2/4: Committing..." -ForegroundColor Cyan
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan

# Commit changes
git commit -m "$Message"

if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️ Nothing to commit or commit failed" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Pushing existing commits..." -ForegroundColor Yellow
}

Write-Host ""

Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "☁️  Step 3/4: Pushing to GitHub..." -ForegroundColor Cyan
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan

# Push to GitHub
git push origin main

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Push failed! Check your git credentials and connection" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Pushed to GitHub" -ForegroundColor Green
Write-Host ""

Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "🎯 Step 4/4: Triggering deployments..." -ForegroundColor Cyan
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan

Write-Host "⚡ GitHub Actions will now:" -ForegroundColor Yellow
Write-Host "  1. Run tests and linting" -ForegroundColor White
Write-Host "  2. Build backend and frontend" -ForegroundColor White
Write-Host "  3. Deploy backend to Render" -ForegroundColor White
Write-Host "  4. Deploy frontend to Vercel" -ForegroundColor White
Write-Host ""

Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "✅ DEPLOYMENT INITIATED!" -ForegroundColor Green
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

Write-Host "📊 Monitor deployment progress:" -ForegroundColor Yellow
Write-Host "  GitHub Actions: https://github.com/richdadpoordad/delivery-system/actions" -ForegroundColor White
Write-Host "  Render Dashboard: https://dashboard.render.com" -ForegroundColor White
Write-Host "  Vercel Dashboard: https://vercel.com/dashboard" -ForegroundColor White
Write-Host ""

Write-Host "⏱️  Estimated deployment time: 5-10 minutes" -ForegroundColor Cyan
Write-Host ""

Write-Host "🎉 Done! Your app will be live soon!" -ForegroundColor Green
Write-Host ""
