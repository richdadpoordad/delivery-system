# Berry Delivery - Complete Deployment Guide
## Vercel (Frontend) + Render (Backend)

**Last Updated**: December 14, 2026  
**Deployment Time**: ~20 minutes  
**Cost**: Free tier available for both platforms

---

## 📋 Prerequisites

Before deploying, ensure you have:

1. ✅ GitHub account with repository access
2. ✅ Vercel account (sign up at vercel.com)
3. ✅ Render account (sign up at render.com)
4. ✅ Neon PostgreSQL database (or create new one)
5. ✅ Redis instance (optional, can use Render Redis)
6. ✅ OpenAI API key (for AI features)
7. ✅ Chapa payment credentials

---

## 🎯 Deployment Overview

```
┌─────────────────┐
│  GitHub Repo    │
└────────┬────────┘
         │
    ┌────┴─────────────────┐
    │                      │
    ▼                      ▼
┌─────────┐          ┌──────────┐
│ Vercel  │◄────────►│  Render  │
│Frontend │   CORS   │ Backend  │
└────┬────┘          └─────┬────┘
     │                     │
     │                     ▼
     │              ┌──────────────┐
     │              │  Neon DB     │
     │              │  PostgreSQL  │
     │              └──────────────┘
     │
     ▼
┌─────────┐
│ Users   │
└─────────┘
```

---

## 🚀 STEP 1: Deploy Backend to Render

### 1.1 Create Render Account
1. Go to https://render.com
2. Sign up with GitHub
3. Authorize Render to access your repositories

### 1.2 Create New Web Service
1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repository: `richdadpoordad/delivery-system`
3. Click **"Connect"**

### 1.3 Configure Backend Service

**Basic Settings**:
- **Name**: `berry-delivery-backend`
- **Region**: Ohio (US East) *(closest to Neon)*
- **Branch**: `main`
- **Root Directory**: `backend`
- **Environment**: Node
- **Build Command**: 
  ```bash
  npm install && npx prisma generate && npm run build
  ```
- **Start Command**: 
  ```bash
  npm start
  ```

**Instance Type**:
- Choose **Starter** ($7/month) or **Free** (slower, spins down after 15min inactivity)

### 1.4 Add Environment Variables

Click **"Advanced"** → **"Add Environment Variable"**

#### Required Variables:

```bash
# Node Environment
NODE_ENV=production
PORT=4000

# Database (from Neon dashboard)
DATABASE_URL=postgresql://user:password@host/db?sslmode=require
DIRECT_URL=postgresql://user:password@host/db?sslmode=require

# Redis (optional - create on Render or use Upstash)
REDIS_URL=redis://default:password@redis-host:port

# JWT Secrets (generate secure random strings)
JWT_SECRET=<generate-64-char-random-string>
REFRESH_TOKEN_SECRET=<generate-64-char-random-string>

# URLs (update after deployment)
FRONTEND_URL=https://berry-delivery.vercel.app
WEBHOOK_BASE_URL=https://berry-delivery-backend.onrender.com

# AI Configuration
AI_PROVIDER=openai
OPENAI_API_KEY=sk-proj-your-key-here
OPENAI_CHAT_MODEL=gpt-4o
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
AI_MAX_TOKENS=1000
AI_TIMEOUT_MS=30000
AI_USER_MONTHLY_BUDGET=10.0
AI_MODERATION_ENABLED=true
AI_CHATBOT_ENABLED=true
AI_SEMANTIC_SEARCH_ENABLED=true
AI_RECOMMENDATIONS_ENABLED=true
AI_SENTIMENT_ANALYSIS_ENABLED=true

# Payment Gateway
CHAPA_SECRET_KEY=CHASECK-your-key-here
CHAPA_WEBHOOK_SECRET=whsec_your-secret

# Google OAuth
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-secret
GOOGLE_CALLBACK_URL=https://berry-delivery.vercel.app/api/auth/google-callback

# Email (Brevo)
BREVO_API_KEY=your-brevo-key
EMAIL_FROM=Berry Delivery <noreply@berrydelivery.com>

# Image Upload (Cloudinary)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Optional: Image Search
PIXABAY_API_KEY=your-pixabay-key
```

#### How to Generate JWT Secrets:
```bash
# PowerShell (Windows)
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 64 | % {[char]$_})

# Or online: https://generate-secret.vercel.app/64
```

### 1.5 Deploy Backend
1. Click **"Create Web Service"**
2. Wait for deployment (~5 minutes)
3. ✅ Check health endpoint: `https://your-backend.onrender.com/health`

**Expected Response**:
```json
{
  "status": "ok",
  "database": "connected",
  "redis": "connected",
  "timestamp": "2026-12-14T..."
}
```

### 1.6 Run Database Migrations

After backend deploys, open **Render Shell**:
1. Go to your backend service
2. Click **"Shell"** tab
3. Run migrations:
```bash
npx prisma migrate deploy
```

**Optional**: Seed database:
```bash
npm run db:seed
```

---

## 🌐 STEP 2: Deploy Frontend to Vercel

### 2.1 Create Vercel Account
1. Go to https://vercel.com
2. Sign up with GitHub
3. Authorize Vercel to access repositories

### 2.2 Import Project
1. Click **"Add New..."** → **"Project"**
2. Select `richdadpoordad/delivery-system`
3. Click **"Import"**

### 2.3 Configure Frontend

**Framework Preset**: Next.js  
**Root Directory**: `frontend`  
**Build Command**: `npm run build` *(auto-detected)*  
**Output Directory**: `.next` *(auto-detected)*  
**Install Command**: `npm install` *(auto-detected)*

### 2.4 Add Environment Variables

Click **"Environment Variables"**

```bash
# Backend API URL (use your Render backend URL)
NEXT_PUBLIC_API_URL=https://berry-delivery-backend.onrender.com

# Frontend URL (will be auto-generated by Vercel)
NEXT_PUBLIC_FRONTEND_URL=https://berry-delivery.vercel.app
```

**Note**: After first deployment, update `NEXT_PUBLIC_FRONTEND_URL` with your actual Vercel URL.

### 2.5 Deploy Frontend
1. Click **"Deploy"**
2. Wait for deployment (~3 minutes)
3. ✅ Your site is live!

**Vercel will give you a URL like**:
- `https://berry-delivery.vercel.app` (custom domain)
- `https://berry-delivery-username.vercel.app` (auto-generated)

---

## 🔧 STEP 3: Post-Deployment Configuration

### 3.1 Update Backend CORS

Go back to **Render backend** → **Environment** → Update:
```bash
FRONTEND_URL=https://berry-delivery.vercel.app
```

Then **redeploy** backend (Manual Deploy button).

### 3.2 Update Frontend API URL

If your Render URL changed, update in **Vercel**:
1. Go to Project Settings → Environment Variables
2. Update `NEXT_PUBLIC_API_URL`
3. Click **"Redeploy"**

### 3.3 Configure Google OAuth Redirect

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Edit your OAuth 2.0 Client ID
3. Add **Authorized redirect URIs**:
   ```
   https://berry-delivery.vercel.app/api/auth/google-callback
   ```
4. Save changes

### 3.4 Configure Chapa Webhook

1. Go to [Chapa Dashboard](https://dashboard.chapa.co/webhooks)
2. Add webhook URL:
   ```
   https://berry-delivery-backend.onrender.com/api/payments/webhook/chapa
   ```
3. Copy webhook signing secret
4. Add to Render environment variables: `CHAPA_WEBHOOK_SECRET`

---

## ✅ STEP 4: Verification Checklist

### Backend Health Check
```bash
curl https://berry-delivery-backend.onrender.com/health
```

**Expected**: Status 200 with database "connected"

### Frontend Health Check
```bash
curl https://berry-delivery.vercel.app
```

**Expected**: Status 200 with HTML response

### Test API Connection
1. Open frontend: `https://berry-delivery.vercel.app`
2. Try to register/login
3. Check browser console for errors

### Test Features
- ✅ User registration works
- ✅ Login returns JWT token
- ✅ Products load
- ✅ Cart functionality works
- ✅ Order placement succeeds
- ✅ Payment redirects to Chapa
- ✅ AI chat responds (if API key added)

---

## 🐛 Troubleshooting

### Issue 1: CORS Errors
**Symptom**: "CORS policy blocked" in browser console  
**Fix**: 
1. Check `FRONTEND_URL` in Render backend matches exact Vercel URL
2. Ensure no trailing slash
3. Redeploy backend after changes

### Issue 2: Database Connection Failed
**Symptom**: Health endpoint shows "database": "disconnected"  
**Fix**:
1. Verify `DATABASE_URL` and `DIRECT_URL` in Render
2. Check Neon database is active (not paused)
3. Ensure IP is whitelisted in Neon (or allow all)

### Issue 3: 503 Render Cold Start
**Symptom**: First request takes 30+ seconds  
**Fix**: This is normal on Free tier. Upgrade to Starter ($7/mo) for instant response.

### Issue 4: AI Features Not Working
**Symptom**: AI endpoints return 503 "AI currently disabled"  
**Fix**:
1. Verify `OPENAI_API_KEY` is set in Render
2. Check key is valid: https://platform.openai.com/api-keys
3. Restart backend service

### Issue 5: Images Not Uploading
**Symptom**: Image upload fails  
**Fix**:
1. Verify Cloudinary credentials in Render
2. Check Cloudinary account is active
3. Ensure upload preset is configured

### Issue 6: Payment Webhook Not Working
**Symptom**: Orders stuck in "PENDING" after payment  
**Fix**:
1. Verify webhook URL in Chapa dashboard
2. Check `CHAPA_WEBHOOK_SECRET` matches
3. Test webhook: https://dashboard.chapa.co/webhooks/test

---

## 📊 Monitoring & Logs

### View Backend Logs
1. Go to Render dashboard
2. Select `berry-delivery-backend`
3. Click **"Logs"** tab
4. Real-time logs appear here

### View Frontend Logs
1. Go to Vercel dashboard
2. Select project
3. Click **"Deployments"** → Select latest
4. Click **"View Function Logs"**

### Database Monitoring
1. Go to Neon dashboard
2. Check **"Operations"** tab
3. Monitor query performance

---

## 💰 Cost Breakdown

| Service | Free Tier | Paid Plan |
|---------|-----------|-----------|
| **Vercel** | Hobby (Free) - 100GB bandwidth | Pro $20/mo - Unlimited |
| **Render** | Free (spins down) | Starter $7/mo (always on) |
| **Neon DB** | Free - 500 hours/mo | Pro $19/mo - Always on |
| **Redis** | Upstash Free - 10K req/day | Pro $10/mo |
| **OpenAI** | Pay-as-you-go | ~$5-10/mo for MVP |

**Total**: Free tier = $0/mo, Production = ~$56/mo

---

## 🔐 Security Checklist

- ✅ All secrets in environment variables (not in code)
- ✅ JWT secrets are random 64+ characters
- ✅ CORS limited to production domains
- ✅ Rate limiting enabled
- ✅ HTTPS enforced (automatic on Vercel/Render)
- ✅ Database uses SSL connections
- ✅ `.env` file not in git
- ✅ API keys rotated regularly

---

## 🚀 Custom Domain Setup (Optional)

### Add Custom Domain to Vercel
1. Go to Project Settings → Domains
2. Add domain: `www.berrydelivery.com`
3. Configure DNS:
   ```
   CNAME www -> cname.vercel-dns.com
   ```

### Add Custom Domain to Render
1. Go to Service Settings → Custom Domain
2. Add domain: `api.berrydelivery.com`
3. Configure DNS:
   ```
   CNAME api -> berry-delivery-backend.onrender.com
   ```

---

## 📈 Performance Optimization

### Enable Caching
1. Add Redis to Render
2. Update `REDIS_URL` environment variable
3. Redeploy

### Database Optimization
1. Run in Render Shell:
```bash
npm run db:optimize  # Creates indexes
```

### Frontend Optimization
- ✅ Already uses Next.js SSR/SSG
- ✅ Images optimized with Next/Image
- ✅ Fonts optimized with display: swap

---

## 🔄 CI/CD - Automatic Deployments

Both Vercel and Render support automatic deployments:

**Vercel** (Frontend):
- ✅ Auto-deploys on push to `main`
- ✅ Preview deployments for PRs
- ✅ Rollback available

**Render** (Backend):
- ✅ Auto-deploys on push to `main`
- ✅ Manual deploy button available
- ✅ Rollback to previous deploys

---

## 📱 Mobile App Deployment (Future)

Your backend is ready for mobile apps:
1. Use same API endpoints
2. Store JWT token in secure storage
3. CORS already configured for mobile

---

## 🎉 Deployment Complete!

Your Berry Delivery system is now live:

🌐 **Frontend**: https://berry-delivery.vercel.app  
🔧 **Backend**: https://berry-delivery-backend.onrender.com  
📊 **Health**: https://berry-delivery-backend.onrender.com/health  

---

## 📞 Support

For deployment issues:
- **Vercel Docs**: https://vercel.com/docs
- **Render Docs**: https://render.com/docs
- **GitHub Issues**: Create issue in your repository

---

**Status**: ✅ PRODUCTION READY  
**Deployment Time**: 20 minutes  
**Uptime Target**: 99.9%

*Last Updated: December 14, 2026*
