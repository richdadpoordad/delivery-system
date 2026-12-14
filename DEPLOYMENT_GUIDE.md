# 🚀 Berry Delivery - Automatic Deployment Guide

Complete guide to deploy your Berry Delivery system with automatic CI/CD pipeline.

## 📋 Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Quick Start](#quick-start)
4. [Backend Deployment (Render)](#backend-deployment-render)
5. [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
6. [Database Setup (Neon)](#database-setup-neon)
7. [GitHub Actions CI/CD](#github-actions-cicd)
8. [Post-Deployment Configuration](#post-deployment-configuration)
9. [Monitoring & Logs](#monitoring--logs)
10. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

**Architecture:**
- **Frontend**: Next.js → Vercel (Auto-deploy on push to main)
- **Backend**: Node.js/Express → Render (Auto-deploy on push to main)
- **Database**: PostgreSQL → Neon (Serverless)
- **CI/CD**: GitHub Actions
- **Email**: Brevo API + SMTP
- **Storage**: Cloudinary (Images)

**Deployment Flow:**
```
Push to main → GitHub Actions runs tests → Backend deploys to Render → Frontend deploys to Vercel → Done! ✅
```

---

## ✅ Prerequisites

### Required Accounts (All Free Tier)
- [x] GitHub account (for code hosting)
- [ ] Render account (backend hosting) - https://render.com
- [ ] Vercel account (frontend hosting) - https://vercel.com
- [ ] Neon account (database) - https://neon.tech
- [ ] Brevo account (email service) - https://brevo.com
- [ ] Cloudinary account (image storage) - https://cloudinary.com
- [ ] Google Cloud Console (OAuth) - https://console.cloud.google.com

### Local Requirements
- Node.js 20+
- Git installed
- GitHub repository access

---

## 🚀 Quick Start (10 Minutes)

### Step 1: Push to GitHub
```powershell
# From project root
git add .
git commit -m "feat: ready for production deployment"
git push origin main
```

### Step 2: Deploy Backend to Render
1. Go to https://render.com
2. Click "New +" → "Web Service"
3. Connect your GitHub repository: `richdadpoordad/delivery-system`
4. Configure:
   - **Name**: `berry-delivery-backend`
   - **Region**: Oregon (Free)
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: Node
   - **Build Command**: `npm ci && npm run build || echo "No build"`
   - **Start Command**: `npm start`
5. Add environment variables (see below)
6. Click "Create Web Service"

### Step 3: Deploy Frontend to Vercel
1. Go to https://vercel.com
2. Click "Add New" → "Project"
3. Import `richdadpoordad/delivery-system`
4. Configure:
   - **Framework**: Next.js
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
5. Add environment variable:
   - `NEXT_PUBLIC_API_URL`: `https://berry-delivery-backend.onrender.com`
6. Click "Deploy"

### Step 4: Setup Auto-Deploy
GitHub Actions are already configured! Every push to `main` will:
1. Run tests and linting
2. Trigger Render backend deployment
3. Trigger Vercel frontend deployment

---

## 🖥️ Backend Deployment (Render)

### Environment Variables for Render

Copy these into Render's Environment Variables section:

#### 🔐 Core (Required)
```bash
NODE_ENV=production
PORT=10000
```

#### 🗄️ Database (Required)
```bash
# Get from Neon dashboard: https://neon.tech/dashboard
DATABASE_URL=postgresql://user:password@host/database?sslmode=require
DIRECT_URL=postgresql://user:password@host/database?sslmode=require
```

#### 🔑 JWT Authentication (Required)
```bash
# Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=your_generated_secret_here
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_SECRET=your_another_generated_secret_here
REFRESH_TOKEN_EXPIRES_IN=30d
```

#### 🌐 URLs (Required - Update After Deployment)
```bash
FRONTEND_URL=https://your-app.vercel.app
WEBHOOK_BASE_URL=https://berry-delivery-backend.onrender.com
```

#### 🔵 Google OAuth (Required)
```bash
# Get from: https://console.cloud.google.com/apis/credentials
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=https://your-app.vercel.app/api/auth/google-callback
```

#### 📧 Email - Brevo (Required)
```bash
# Get from: https://app.brevo.com/settings/keys/api
BREVO_API_KEY=xkeysib-your-brevo-api-key-here
EMAIL_HOST=smtp-relay.brevo.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-brevo-smtp-password
EMAIL_FROM=Berry Delivery <your-email@gmail.com>
```

#### ☁️ Cloudinary (Required)
```bash
# Get from: https://cloudinary.com/console
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

#### ⚙️ Other Settings (Required)
```bash
ADMIN_EMAIL=your-admin-email@gmail.com
OTP_EXPIRES_IN_SECONDS=300
```

#### 📮 Redis (Optional)
```bash
REDIS_URL=
# Leave empty for in-memory fallback (fine for small apps)
# For production: https://upstash.com or https://redis.com
```

### Render Deployment Steps

1. **Create Web Service**
   ```
   Dashboard → New + → Web Service → Connect GitHub
   ```

2. **Configure Service**
   - Name: `berry-delivery-backend`
   - Region: Oregon (Free)
   - Branch: `main`
   - Root Directory: `backend`
   - Build: `npm ci && npm run build || echo "No build"`
   - Start: `npm start`

3. **Add Environment Variables**
   - Copy all variables above
   - Paste into "Environment" section

4. **Enable Auto-Deploy**
   - Settings → Build & Deploy → Auto-Deploy: ON
   - Every push to `main` auto-deploys

5. **Get Deploy Hook** (for GitHub Actions)
   ```
   Settings → Deploy Hooks → Create Hook
   Copy URL and add to GitHub Secrets as RENDER_DEPLOY_HOOK
   ```

---

## 🌐 Frontend Deployment (Vercel)

### Environment Variables for Vercel

```bash
NEXT_PUBLIC_API_URL=https://berry-delivery-backend.onrender.com
```

### Vercel Deployment Steps

1. **Import Project**
   ```
   Dashboard → Add New → Project → Import from GitHub
   ```

2. **Configure Project**
   - Framework: Next.js (auto-detected)
   - Root Directory: `frontend`
   - Build Command: `npm run build` (auto-detected)
   - Output Directory: `.next` (auto-detected)
   - Install Command: `npm ci`

3. **Add Environment Variable**
   ```
   Settings → Environment Variables
   Add: NEXT_PUBLIC_API_URL = https://berry-delivery-backend.onrender.com
   ```

4. **Configure Domains**
   - Vercel provides: `your-app.vercel.app`
   - Custom domain: Settings → Domains → Add

5. **Enable Auto-Deploy**
   - Settings → Git → Production Branch: `main`
   - Auto-deploys on every push

---

## 🗄️ Database Setup (Neon)

### Create Neon Database

1. **Sign up**: https://neon.tech
2. **Create Project**
   - Name: `berry-delivery`
   - Region: US East (closest to Render Oregon)
   - PostgreSQL version: 15+

3. **Get Connection Strings**
   ```
   Dashboard → Connection Details → Copy both:
   - Connection string (for DATABASE_URL)
   - Direct connection (for DIRECT_URL)
   ```

4. **Run Migrations** (from local)
   ```powershell
   cd backend
   npm run prisma:migrate
   npm run prisma:seed
   ```

5. **Verify Database**
   ```
   Neon Console → Tables → Should see: User, Product, Order, etc.
   ```

---

## ⚙️ GitHub Actions CI/CD

### Already Configured! ✅

Two workflows are set up:

#### 1. **CI Pipeline** (`.github/workflows/ci.yml`)
Runs on every push and PR:
- Linting (backend + frontend)
- Tests (backend + frontend)
- Builds (backend + frontend)

#### 2. **Deployment Pipeline** (`.github/workflows/deploy.yml`)
Runs on push to `main`:
- Tests & builds
- Triggers Render backend deployment
- Triggers Vercel frontend deployment
- Posts deployment summary

### Setup GitHub Secrets

Add these secrets to your GitHub repository:

```
Settings → Secrets and variables → Actions → New repository secret
```

**Required Secret:**
- `RENDER_DEPLOY_HOOK`: Get from Render Settings → Deploy Hooks

**How to Get Render Deploy Hook:**
1. Go to your Render service
2. Settings → Deploy Hooks
3. Create Deploy Hook
4. Copy the URL
5. Add to GitHub as `RENDER_DEPLOY_HOOK`

### Manual Deployment

Trigger manual deployment:
```
GitHub → Actions → Deploy to Production → Run workflow
```

---

## 🔧 Post-Deployment Configuration

### 1. Update Google OAuth

After deployment, update redirect URIs:

1. Go to: https://console.cloud.google.com/apis/credentials
2. Select your OAuth 2.0 Client ID
3. Add Authorized redirect URIs:
   ```
   https://your-app.vercel.app/api/auth/google-callback
   ```
4. Save changes

### 2. Update Render Environment Variables

After Vercel deployment, update in Render:
```bash
FRONTEND_URL=https://your-app.vercel.app
GOOGLE_CALLBACK_URL=https://your-app.vercel.app/api/auth/google-callback
```

### 3. Update Vercel Environment Variable

After Render deployment, update in Vercel:
```bash
NEXT_PUBLIC_API_URL=https://berry-delivery-backend.onrender.com
```

### 4. Test Production App

1. **Frontend**: https://your-app.vercel.app
2. **Backend Health**: https://berry-delivery-backend.onrender.com/health
3. **Backend API**: https://berry-delivery-backend.onrender.com/api

### 5. Setup Cloudinary

1. Go to: https://cloudinary.com/console
2. Get credentials:
   - Cloud Name
   - API Key
   - API Secret
3. Add to Render environment variables

---

## 📊 Monitoring & Logs

### Render Logs
```
Render Dashboard → Your Service → Logs
```

**Live Logs:**
- Real-time server output
- Error tracking
- Performance metrics

### Vercel Logs
```
Vercel Dashboard → Your Project → Deployments → View Function Logs
```

**Deployment Logs:**
- Build logs
- Runtime logs
- Edge function logs

### GitHub Actions Logs
```
GitHub → Actions → Select workflow run
```

**CI/CD Logs:**
- Test results
- Build output
- Deployment status

### Application Monitoring

**Backend Health Check:**
```bash
curl https://berry-delivery-backend.onrender.com/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-12-14T12:00:00.000Z",
  "uptime": 3600,
  "database": "connected",
  "redis": "in-memory-fallback"
}
```

---

## 🐛 Troubleshooting

### Backend Issues

#### Issue: Render build fails
```bash
# Check build logs in Render Dashboard
# Common fixes:
1. Verify package.json scripts
2. Check Node version compatibility
3. Ensure all dependencies in package.json
```

#### Issue: Database connection error
```bash
# Verify DATABASE_URL in Render env vars
# Check Neon database is active
# Ensure SSL mode: ?sslmode=require
```

#### Issue: Email not sending
```bash
# Verify BREVO_API_KEY is correct
# Check Brevo dashboard for logs
# Verify sender email is verified in Brevo
```

### Frontend Issues

#### Issue: Vercel build fails
```bash
# Check Vercel build logs
# Common fixes:
1. Verify NEXT_PUBLIC_API_URL is set
2. Check for TypeScript errors
3. Ensure all dependencies installed
```

#### Issue: API calls fail (CORS)
```bash
# Verify FRONTEND_URL in Render matches Vercel URL
# Check NEXT_PUBLIC_API_URL in Vercel
# Ensure backend CORS allows frontend origin
```

#### Issue: Google OAuth fails
```bash
# Update Google Console redirect URIs
# Verify GOOGLE_CLIENT_ID matches
# Check GOOGLE_CALLBACK_URL is correct Vercel URL
```

### Database Issues

#### Issue: Migrations not applied
```bash
# Run from local with production DATABASE_URL:
cd backend
npx prisma migrate deploy
npx prisma generate
```

#### Issue: Database connection timeout
```bash
# Neon databases auto-sleep after 5 min inactivity
# First request wakes it up (may take 2-3 seconds)
# Consider keeping alive with cron job
```

### CI/CD Issues

#### Issue: GitHub Actions fail
```bash
# Check Actions tab for error details
# Common fixes:
1. Verify RENDER_DEPLOY_HOOK secret is set
2. Check test scripts in package.json
3. Ensure build commands are correct
```

#### Issue: Deploy hook not triggering
```bash
# Verify secret is correct
# Check Render deploy hook URL is active
# Try manual deployment from Render dashboard
```

---

## 🎉 Success Checklist

After deployment, verify:

- [ ] Backend health check responds: `https://berry-delivery-backend.onrender.com/health`
- [ ] Frontend loads: `https://your-app.vercel.app`
- [ ] Registration works (email OTP sent)
- [ ] Login works (JWT tokens set)
- [ ] Google OAuth works
- [ ] Product catalog loads
- [ ] Image uploads work (Cloudinary)
- [ ] GitHub Actions green ✅
- [ ] Automatic deployments working

---

## 📚 Additional Resources

### Documentation
- [Render Docs](https://render.com/docs)
- [Vercel Docs](https://vercel.com/docs)
- [Neon Docs](https://neon.tech/docs)
- [GitHub Actions Docs](https://docs.github.com/actions)
- [Brevo API Docs](https://developers.brevo.com)

### Support
- Render Support: https://render.com/support
- Vercel Support: https://vercel.com/support
- Neon Support: https://neon.tech/docs/introduction/support

### Monitoring Tools
- [Uptime Robot](https://uptimerobot.com) - Free uptime monitoring
- [Better Stack](https://betterstack.com) - Log management
- [Sentry](https://sentry.io) - Error tracking

---

## 🔄 Deployment Workflow

```
┌─────────────────────────────────────────────────────────┐
│ 1. Developer pushes code to main branch                │
└────────────────┬────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────┐
│ 2. GitHub Actions triggers CI/CD pipeline              │
│    - Runs linting                                       │
│    - Runs tests                                         │
│    - Builds applications                                │
└────────────────┬────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────┐
│ 3. If tests pass, trigger deployments                  │
│    - Backend: POST to Render deploy hook               │
│    - Frontend: Vercel auto-detects push                │
└────────────────┬────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────┐
│ 4. Render builds and deploys backend                   │
│    - npm ci && npm run build                           │
│    - npm start                                         │
│    - Health check passes                               │
└────────────────┬────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────┐
│ 5. Vercel builds and deploys frontend                  │
│    - npm ci                                            │
│    - npm run build                                     │
│    - Deploy to edge network                            │
└────────────────┬────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────┐
│ 6. Both deployments complete                           │
│    ✅ Backend live on Render                           │
│    ✅ Frontend live on Vercel                          │
│    ✅ Users see updated app instantly                  │
└─────────────────────────────────────────────────────────┘
```

---

## 🎯 Next Steps

After successful deployment:

1. **Monitor Performance**
   - Check Render metrics
   - Monitor Vercel analytics
   - Review error logs daily

2. **Setup Custom Domain**
   - Buy domain from Namecheap/GoDaddy
   - Add to Vercel (frontend)
   - Update all OAuth redirects

3. **Enable Production Features**
   - Setup Redis (Upstash free tier)
   - Enable payment gateways (Chapa/Stripe)
   - Add SMS notifications (optional)

4. **Security Hardening**
   - Enable Vercel password protection (optional)
   - Add rate limiting (already implemented)
   - Setup SSL certificates (auto by Render/Vercel)

5. **Scaling**
   - Upgrade Render plan if needed ($7/month for more resources)
   - Enable Vercel caching
   - Optimize database queries

---

**🎉 Congratulations! Your Berry Delivery system is now production-ready with automatic deployments!**

Every push to `main` will automatically deploy to both Render and Vercel. Happy deploying! 🚀
