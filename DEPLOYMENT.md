# 🚀 Berry Delivery - Deployment Guide

This guide explains how to deploy the Berry Delivery system to **Render** (backend) and **Vercel** (frontend) with automatic deployments on every push to the main branch.

---

## 📋 Prerequisites

- GitHub repository connected to Render and Vercel
- Neon PostgreSQL database account
- Brevo email service account
- Google OAuth credentials (optional)
- Chapa payment gateway account (optional)
- Cloudinary account (optional)

---

## 🔧 Step 1: Deploy Backend on Render

### 1.1 Create Render Account

1. Go to [render.com](https://render.com)
2. Sign up and connect your GitHub account

### 1.2 Create Web Service

1. Click **"New +"** → **"Web Service"**
2. Select repository: `richdadpoordad/delivery-system`
3. Configure the service:

| Setting | Value |
|---------|-------|
| **Name** | `berry-delivery-backend` |
| **Root Directory** | `backend` |
| **Runtime** | `Node` |
| **Build Command** | `npm install && npx prisma@5.22.0 generate && npm run build` |
| **Start Command** | `npm start` |
| **Health Check Path** | `/health` |
| **Plan** | Starter (Free) |
| **Region** | Oregon (or closest to your users) |

### 1.3 Add Environment Variables

Add the following environment variables in Render Dashboard:

#### **Required for Basic Functionality**

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `production` |
| `PORT` | Backend port | `4000` |
| `DATABASE_URL` | Neon PostgreSQL pooled connection | `postgresql://user:pass@ep-xxx.aws.neon.tech/db?sslmode=require` |
| `DIRECT_URL` | Neon PostgreSQL direct connection | `postgresql://user:pass@ep-xxx.aws.neon.tech/db?sslmode=require` |
| `JWT_SECRET` | JWT signing secret | Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `REFRESH_TOKEN_SECRET` | Refresh token secret | Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `FRONTEND_URL` | Frontend URL (add after Vercel deploy) | `https://your-app.vercel.app` |
| `WEBHOOK_BASE_URL` | Backend URL (add after Render deploy) | `https://berry-delivery-backend.onrender.com` |

#### **Email Configuration (Brevo)**

| Variable | Description | Example |
|----------|-------------|---------|
| `BREVO_API_KEY` | Brevo API key | `xkeysib-xxxxx` |
| `BREVO_USER` | Brevo SMTP user | `your@email.com` |
| `BREVO_SMTP_KEY` | Brevo SMTP key | `xsmtpsib-xxxxx` |
| `BREVO_SENDER_EMAIL` | Sender email | `noreply@berrydelivery.com` |
| `EMAIL_USER` | Email user | `your@email.com` |
| `EMAIL_PASSWORD` | Email password | `your-brevo-key` |
| `EMAIL_FROM` | From address | `Berry Delivery <noreply@berrydelivery.com>` |

#### **Google OAuth (Optional)**

| Variable | Description | Example |
|----------|-------------|---------|
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | `xxxxx.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Google OAuth secret | `GOCSPX-xxxxx` |

#### **Payment Gateway (Chapa)**

| Variable | Description | Example |
|----------|-------------|---------|
| `CHAPA_SECRET_KEY` | Chapa secret key | `CHASECK-xxxxx` |
| `CHAPA_WEBHOOK_SECRET` | Chapa webhook secret | `your-webhook-secret` |

#### **Image Upload (Cloudinary)**

| Variable | Description | Example |
|----------|-------------|---------|
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your-cloud-name` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `123456789` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your-secret-key` |

#### **SMS Configuration (Optional)**

| Variable | Description | Example |
|----------|-------------|---------|
| `TWILIO_ACCOUNT_SID` | Twilio account SID | `ACxxxxx` |
| `TWILIO_AUTH_TOKEN` | Twilio auth token | `your-token` |
| `TWILIO_PHONE_NUMBER` | Twilio phone number | `+1234567890` |
| `GEEZ_SMS_TOKEN` | Geez SMS token | `your-token` |
| `ETHIO_TELECOM_SMS_API_KEY` | Ethio Telecom API key | `your-key` |

#### **Local Payment Methods (Optional)**

| Variable | Description | Example |
|----------|-------------|---------|
| `TELEBIRR_APP_ID` | Telebirr app ID | `your-app-id` |
| `TELEBIRR_APP_KEY` | Telebirr app key | `your-app-key` |
| `TELEBIRR_SHORT_CODE` | Telebirr short code | `1234` |
| `CBE_MERCHANT_ID` | CBE merchant ID | `your-merchant-id` |
| `CBE_API_KEY` | CBE API key | `your-api-key` |

### 1.4 Deploy

Click **"Create Web Service"**. Render will:
1. Clone your repository
2. Install dependencies
3. Generate Prisma client
4. Build TypeScript
5. Start the server
6. Run health checks

**Save the backend URL**: `https://berry-delivery-backend.onrender.com`

---

## 🌐 Step 2: Deploy Frontend on Vercel

### 2.1 Create Vercel Account

1. Go to [vercel.com](https://vercel.com)
2. Sign up and connect your GitHub account

### 2.2 Create Project

1. Click **"Add New..."** → **"Project"**
2. Import repository: `richdadpoordad/delivery-system`
3. Configure the project:

| Setting | Value |
|---------|-------|
| **Framework Preset** | Next.js |
| **Root Directory** | `frontend` |
| **Build Command** | `npm run build` |
| **Output Directory** | `.next` |
| **Install Command** | `npm install` |

### 2.3 Add Environment Variables

Add the following environment variables in Vercel Dashboard:

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `https://berry-delivery-backend.onrender.com` |
| `NEXT_PUBLIC_FRONTEND_URL` | Frontend URL (auto-filled) | `https://your-app.vercel.app` |

### 2.4 Deploy

Click **"Deploy"**. Vercel will:
1. Clone your repository
2. Install dependencies
3. Build Next.js application
4. Deploy to edge network

**Save the frontend URL**: `https://your-app.vercel.app`

---

## 🔄 Step 3: Update Environment Variables

### 3.1 Update Render Backend

After Vercel deployment, update these environment variables in Render:

1. Go to Render Dashboard → `berry-delivery-backend`
2. Click **"Environment"**
3. Update:
   - `FRONTEND_URL` = Your Vercel frontend URL
   - `WEBHOOK_BASE_URL` = Your Render backend URL
4. Click **"Save Changes"** (this triggers a redeploy)

### 3.2 Update Vercel Frontend

After Render deployment, update this environment variable in Vercel:

1. Go to Vercel Dashboard → Your project
2. Click **"Settings"** → **"Environment Variables"**
3. Update:
   - `NEXT_PUBLIC_API_URL` = Your Render backend URL
4. Click **"Save"** (this triggers a redeploy)

---

## ✅ Step 4: Verify Deployment

### 4.1 Check Backend Health

```bash
curl https://berry-delivery-backend.onrender.com/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 4.2 Check Frontend

Open your Vercel URL in a browser and verify:
- Landing page loads
- Login/Register pages work
- Dashboard pages load (after authentication)

### 4.3 Test API Proxy

```bash
curl https://your-app.vercel.app/backend-api/health
```

Should proxy to the backend health endpoint.

---

## 🔄 Automatic Deployment

Once configured, both platforms will automatically deploy on every push to the `main` branch:

```
Git Push to GitHub (main)
    ↓
GitHub Actions CI runs (lint, test, build)
    ↓
Render auto-deploys backend
    ↓
Vercel auto-deploys frontend
    ↓
✅ Both services live and updated
```

---

## 🐛 Troubleshooting

### Backend Deployment Fails

1. **Build Error**: Check build logs in Render
2. **Database Connection**: Verify `DATABASE_URL` and `DIRECT_URL`
3. **Prisma Generation**: Ensure Prisma version matches package.json
4. **Port Conflict**: Ensure `PORT` is set to `4000`

### Frontend Deployment Fails

1. **Build Error**: Check build logs in Vercel
2. **API Proxy**: Verify `NEXT_PUBLIC_API_URL` is correct
3. **Environment Variables**: Ensure all required variables are set
4. **Next.js Version**: Ensure Next.js version is compatible

### Health Check Fails

1. Ensure `/health` endpoint exists in backend
2. Check backend is listening on correct port
3. Verify firewall rules allow health checks

### Database Connection Issues

1. Verify Neon database is active
2. Check connection string format
3. Ensure SSL mode is enabled
4. Test connection locally first

---

## 📝 Environment Variables Quick Reference

### Render (Backend) - Required
- ✅ `DATABASE_URL`
- ✅ `DIRECT_URL`
- ✅ `JWT_SECRET`
- ✅ `REFRESH_TOKEN_SECRET`
- ✅ `FRONTEND_URL` (add after Vercel deploy)
- ✅ `WEBHOOK_BASE_URL` (add after Render deploy)

### Vercel (Frontend) - Required
- ✅ `NEXT_PUBLIC_API_URL` (add after Render deploy)
- ✅ `NEXT_PUBLIC_FRONTEND_URL` (auto-filled)

### Optional Services
- 📧 Email: Brevo credentials
- 🔐 OAuth: Google credentials
- 💳 Payment: Chapa credentials
- 📷 Images: Cloudinary credentials
- 📱 SMS: Twilio/Geez credentials
- 💰 Local Payment: Telebirr/CBE credentials

---

## 🎉 Done!

Your Berry Delivery system is now deployed with automatic deployments on every push to GitHub!

For any issues, check the deployment logs in Render and Vercel dashboards.
