# 🚀 Complete Deployment Setup Guide - Berry Delivery System

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Step 1: Deploy Backend to Render](#step-1-deploy-backend-to-render)
3. [Step 2: Deploy Frontend to Vercel](#step-2-deploy-frontend-to-vercel)
4. [Step 3: Update Environment Variables](#step-3-update-environment-variables)
5. [Step 4: Configure Google OAuth](#step-4-configure-google-oauth)
6. [Step 5: Test Deployment](#step-5-test-deployment)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

✅ GitHub account with repository: `https://github.com/richdadpoordad/delivery-system`
✅ Vercel account: `https://vercel.com`
✅ Render account: `https://render.com`
✅ All environment variables ready (see below)

---

## 🔧 Step 1: Deploy Backend to Render

### 1.1 Create New Web Service

1. Go to: **https://dashboard.render.com**
2. Click **"New +"** → **"Web Service"**
3. Connect GitHub repository: `richdadpoordad/delivery-system`
4. Configure:
   - **Name**: `berry-delivery-backend`
   - **Region**: Choose closest to your users (US East recommended)
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npx prisma generate && npx prisma migrate deploy`
   - **Start Command**: `npm start`
   - **Plan**: Free (or Starter for better performance)

### 1.2 Add Environment Variables

Click **"Advanced"** → **"Add Environment Variable"**

Add these **15 REQUIRED** variables:

```bash
# Core Configuration
NODE_ENV=production
PORT=10000

# Database (Neon PostgreSQL)
DATABASE_URL=postgresql://neondb_owner:npg_Vh7LgE5drQCa@ep-lively-night-b4w90e4g-pooler.c-6.us-east-2.aws.neon.tech/neondb?sslmode=require
DIRECT_URL=postgresql://neondb_owner:npg_Vh7LgE5drQCa@ep-lively-night-b4w90e4g.c-6.us-east-2.aws.neon.tech/neondb?sslmode=require

# JWT Secrets
JWT_SECRET=c9842a8b3e944755a9b702ec4489fa6e45d8b7cf7a41285038ec8b44917f6920
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_SECRET=a72e811bc4028479e19034d612e4b017834cf81035629f1238dc81427bc5491a
REFRESH_TOKEN_EXPIRES_IN=30d

# URLs (UPDATE AFTER DEPLOYMENT)
FRONTEND_URL=https://YOUR-APP.vercel.app
WEBHOOK_BASE_URL=https://berry-delivery-backend.onrender.com

# Google OAuth
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID_HERE
GOOGLE_CLIENT_SECRET=YOUR_GOOGLE_CLIENT_SECRET_HERE
GOOGLE_CALLBACK_URL=https://YOUR-APP.vercel.app/api/auth/google-callback

# Cloudinary (Image Uploads)
CLOUDINARY_CLOUD_NAME=YOUR_CLOUD_NAME
CLOUDINARY_API_KEY=YOUR_API_KEY
CLOUDINARY_API_SECRET=YOUR_API_SECRET

# Email (Brevo)
BREVO_API_KEY=YOUR_BREVO_API_KEY_HERE
BREVO_SMTP_SERVER=smtp-relay.brevo.com
BREVO_SMTP_PORT=587
BREVO_USER=YOUR_BREVO_USER_HERE
BREVO_SMTP_KEY=YOUR_BREVO_SMTP_KEY_HERE
BREVO_SENDER_NAME=Delivery_system
EMAIL_HOST=smtp-relay.brevo.com
EMAIL_PORT=587
EMAIL_USER=YOUR_EMAIL_HERE
EMAIL_PASSWORD=YOUR_EMAIL_PASSWORD_HERE
EMAIL_FROM=Berry Delivery <YOUR_EMAIL_HERE>

# Admin
ADMIN_EMAIL=YOUR_ADMIN_EMAIL_HERE
OTP_EXPIRES_IN_SECONDS=300

# Optional - Add if needed
REDIS_URL=
CHAPA_SECRET_KEY=
```

⚠️ **IMPORTANT**: Replace all `YOUR_*_HERE` placeholders with your actual credentials from your `.env` file!

### 1.3 Deploy

1. Click **"Create Web Service"**
2. Wait 5-10 minutes for build and deploy
3. ✅ **Copy your backend URL**: `https://berry-delivery-backend.onrender.com`

---

## 🌐 Step 2: Deploy Frontend to Vercel

### 2.1 Create New Project

1. Go to: **https://vercel.com/dashboard**
2. Click **"Add New..."** → **"Project"**
3. Import repository: `richdadpoordad/delivery-system`
4. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
   - **Install Command**: `npm install`

### 2.2 Add Environment Variables

Click **"Environment Variables"** section

Add these **3 REQUIRED** variables:

```bash
NODE_ENV=production

NEXT_PUBLIC_API_URL=https://berry-delivery-backend.onrender.com

NEXT_PUBLIC_FRONTEND_URL=https://YOUR-APP.vercel.app
```

⚠️ **Note**: Leave `NEXT_PUBLIC_FRONTEND_URL` as placeholder for now.

### 2.3 Deploy

1. Click **"Deploy"**
2. Wait 2-3 minutes for build
3. ✅ **Copy your Vercel URL**: `https://berry-delivery-xxxx.vercel.app`

---

## 🔄 Step 3: Update Environment Variables

### 3.1 Update Vercel Variables

1. Go to Vercel Dashboard → Your Project → **Settings** → **Environment Variables**
2. Edit `NEXT_PUBLIC_FRONTEND_URL`:
   ```
   NEXT_PUBLIC_FRONTEND_URL=https://berry-delivery-xxxx.vercel.app
   ```
3. Click **"Save"**
4. Go to **Deployments** tab
5. Click **"..."** menu on latest deployment → **"Redeploy"**

### 3.2 Update Render Variables

1. Go to Render Dashboard → Your Service → **Environment**
2. Edit these variables:
   ```
   FRONTEND_URL=https://berry-delivery-xxxx.vercel.app
   WEBHOOK_BASE_URL=https://berry-delivery-backend.onrender.com
   GOOGLE_CALLBACK_URL=https://berry-delivery-xxxx.vercel.app/api/auth/google-callback
   ```
3. Click **"Save Changes"**
4. Service will auto-redeploy

---

## 🔐 Step 4: Configure Google OAuth

### 4.1 Update Redirect URIs

1. Go to: **https://console.cloud.google.com/apis/credentials**
2. Click on your OAuth 2.0 Client ID
3. Under **"Authorized redirect URIs"**, add:
   ```
   https://berry-delivery-xxxx.vercel.app/api/auth/google-callback
   ```
4. Click **"Save"**

### 4.2 Configure CORS in Google Console

1. In the same OAuth client settings
2. Under **"Authorized JavaScript origins"**, add:
   ```
   https://berry-delivery-xxxx.vercel.app
   https://berry-delivery-backend.onrender.com
   ```
3. Click **"Save"**

---

## ✅ Step 5: Test Deployment

### 5.1 Test Frontend

Visit: `https://berry-delivery-xxxx.vercel.app`

✓ Landing page loads
✓ Styling looks correct
✓ No console errors
✓ Mobile responsive header stays sticky

### 5.2 Test Registration

1. Click **"Get Started"** or **"Register"**
2. Fill in registration form
3. Submit → Should receive OTP email
4. Enter OTP → Should complete registration

### 5.3 Test Google OAuth

1. Click **"Continue with Google"**
2. Select Google account
3. Should redirect to dashboard selection
4. Complete profile → Should access dashboard

### 5.4 Test API Connection

Open browser DevTools (F12) → Network tab:

✓ API calls go to: `https://berry-delivery-backend.onrender.com`
✓ No CORS errors
✓ Status 200 or 201 responses
✓ Cookies are set properly

### 5.5 Test Dashboards

**Customer Dashboard:**
- Browse products
- Add to cart
- View orders
- Mobile navigation works

**Vendor Dashboard:**
- View stats
- Manage orders
- Manage products

**Admin Dashboard:**
- View users
- Change roles
- Manage system

---

## 🐛 Troubleshooting

### Issue: "API call failed" or CORS error

**Solution:**
1. Check `NEXT_PUBLIC_API_URL` in Vercel matches your Render URL
2. Verify `FRONTEND_URL` in Render matches your Vercel URL
3. Check browser console for exact error message
4. Verify backend is running: Visit `https://berry-delivery-backend.onrender.com/health`

### Issue: Google OAuth fails

**Solution:**
1. Verify `GOOGLE_CALLBACK_URL` matches: `https://YOUR-APP.vercel.app/api/auth/google-callback`
2. Check Google Console has correct redirect URI
3. Ensure frontend URL has no trailing slash
4. Test in incognito mode (clear cookies)

### Issue: OTP emails not sending

**Solution:**
1. Check Brevo API key is correct
2. Verify `ADMIN_EMAIL` exists in Render
3. Check email spam folder
4. Test Brevo dashboard: https://app.brevo.com

### Issue: Database connection failed

**Solution:**
1. Verify `DATABASE_URL` is correct in Render
2. Check Neon database is active: https://neon.tech/dashboard
3. Run migrations: Render → Manual Deploy → Add command: `npm run migrate`

### Issue: Images not uploading

**Solution:**
1. Verify Cloudinary credentials in Render
2. Check Cloudinary dashboard: https://cloudinary.com/console
3. Ensure upload folder permissions are correct

### Issue: Frontend loads but no data

**Solution:**
1. Check Network tab → API calls
2. Verify backend URL is correct
3. Check backend logs in Render dashboard
4. Test API directly: `https://berry-delivery-backend.onrender.com/health`

### Issue: "Service Unavailable" on first load

**Solution:**
Render free tier spins down after 15 minutes of inactivity.
- First load takes 30-60 seconds to wake up
- Upgrade to Starter plan ($7/month) for always-on service
- Or keep hitting the URL to prevent spin-down

---

## 📊 Deployment Checklist

### Before Deployment
- [x] All code committed to GitHub
- [x] Environment variables documented
- [x] Database migrations created
- [x] Build tested locally

### Render Backend
- [ ] Service created
- [ ] Environment variables added
- [ ] Build completed successfully
- [ ] Backend URL copied
- [ ] Health check passes: `/health`

### Vercel Frontend
- [ ] Project created
- [ ] Environment variables added
- [ ] Build completed successfully
- [ ] Frontend URL copied
- [ ] Homepage loads

### Post-Deployment
- [ ] Updated FRONTEND_URL in Render
- [ ] Updated NEXT_PUBLIC_FRONTEND_URL in Vercel
- [ ] Updated Google OAuth redirect URIs
- [ ] Redeployed both services
- [ ] Tested registration flow
- [ ] Tested Google OAuth
- [ ] Tested API connections
- [ ] Tested mobile responsiveness
- [ ] Checked for console errors

---

## 🎯 Quick Reference URLs

| Service | URL |
|---------|-----|
| **Frontend** | https://berry-delivery-xxxx.vercel.app |
| **Backend** | https://berry-delivery-backend.onrender.com |
| **Backend Health** | https://berry-delivery-backend.onrender.com/health |
| **Vercel Dashboard** | https://vercel.com/dashboard |
| **Render Dashboard** | https://dashboard.render.com |
| **Google Console** | https://console.cloud.google.com/apis/credentials |
| **Neon Database** | https://neon.tech/dashboard |
| **Brevo Email** | https://app.brevo.com |
| **Cloudinary** | https://cloudinary.com/console |

---

## 📞 Support

If you encounter issues:

1. Check deployment logs in Vercel/Render dashboards
2. Review browser console for errors
3. Test API endpoints directly with Postman/curl
4. Verify all environment variables are correct
5. Check GitHub Actions for CI/CD errors

---

## ✨ Success Indicators

Your deployment is successful when:

✅ Frontend loads at your Vercel URL
✅ Backend health check returns 200 OK
✅ Registration sends OTP emails
✅ Google OAuth login works
✅ API calls succeed without CORS errors
✅ All three dashboards load correctly
✅ Mobile navigation works smoothly
✅ Images upload to Cloudinary
✅ Database queries execute properly
✅ No console errors on any page

---

**Deployment Date**: November 4, 2026  
**Version**: 1.0.0  
**Status**: 🟢 Ready for Production
