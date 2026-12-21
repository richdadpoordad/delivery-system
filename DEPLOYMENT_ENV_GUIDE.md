# 🚀 DEPLOYMENT ENVIRONMENT VARIABLES GUIDE

## Production Deployment Configuration

When deploying to production, use these environment variables in your hosting platforms.

---

## 📋 Vercel (Frontend Deployment)

### Environment Variables to Set:

```env
# Backend API URL (from Render deployment)
NEXT_PUBLIC_API_URL=https://your-backend-name.onrender.com

# Frontend URL (your Vercel domain)
NEXT_PUBLIC_FRONTEND_URL=https://berry-delivery.vercel.app
```

### How to Set in Vercel:
1. Go to: https://vercel.com/dashboard
2. Select your project
3. Go to: Settings → Environment Variables
4. Add each variable above
5. Deploy or redeploy

---

## 🖥️ Render (Backend Deployment)

### Environment Variables to Set:

Copy ALL variables from your root `.env` file, specifically:

```env
# Application
NODE_ENV=production
PORT=4000

# Database (use your production Neon DB URL)
DATABASE_URL=postgresql://...
DIRECT_URL=postgresql://...

# Authentication
JWT_SECRET=your_production_jwt_secret
REFRESH_TOKEN_SECRET=your_production_refresh_secret
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_EXPIRES_IN=30d

# Email (Brevo)
BREVO_API_KEY=xkeysib-...
BREVO_FROM_EMAIL=tolefayiss@gmail.com
BREVO_FROM_NAME=Delivery System
BREVO_SMTP_SERVER=smtp-relay.brevo.com
BREVO_SMTP_PORT=587
BREVO_SMTP_USER=9be07b001@smtp-brevo.com
BREVO_SMTP_KEY=xsmtpsib-...

# Resend (Fallback)
RESEND_API_KEY=re_...
EMAIL_FROM=Delivery System <onboarding@resend.dev>

# OTP
OTP_SECRET=your_production_otp_secret
OTP_EXPIRES_IN_SECONDS=600

# URLs
FRONTEND_URL=https://berry-delivery.vercel.app
WEBHOOK_BASE_URL=https://your-backend-name.onrender.com

# Redis (use production Redis URL if available)
REDIS_URL=redis://...

# Payment (Chapa)
CHAPA_SECRET_KEY=CHAPA_LIVE_...
CHAPA_WEBHOOK_SECRET=your_webhook_secret

# Cloudinary
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# AI (Optional)
AI_ENABLED=false
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

# Google OAuth
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_CALLBACK_URL=https://berry-delivery.vercel.app/api/auth/google-callback
```

### How to Set in Render:
1. Go to: https://dashboard.render.com/
2. Select your backend service
3. Go to: Environment
4. Add each variable above
5. Click "Save Changes"

---

## ⚠️ Important Notes

### Security:
- **Never commit production secrets** to Git
- **Use different secrets** for production vs development
- **Rotate secrets** regularly

### Database:
- Use **production Neon database** URL (not development)
- Enable SSL mode: `?sslmode=require`

### URLs:
- Update **FRONTEND_URL** to your Vercel domain
- Update **NEXT_PUBLIC_API_URL** to your Render backend URL
- Update **GOOGLE_CALLBACK_URL** to your production frontend

### Secrets Generation:
```bash
# Generate production JWT secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate production refresh token secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate production OTP secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 🔍 Verification Checklist

After deployment, verify:

- [ ] Backend health check: `https://your-backend.onrender.com/health`
- [ ] Frontend loads: `https://berry-delivery.vercel.app`
- [ ] Database connection works
- [ ] Email sending works (register a test user)
- [ ] Authentication works (login/logout)
- [ ] API calls from frontend to backend work
- [ ] Payment integration works (if enabled)

---

## 📝 Local vs Production

| Variable | Local (Development) | Production |
|----------|-------------------|------------|
| NODE_ENV | development | production |
| DATABASE_URL | Dev Neon DB | Prod Neon DB |
| FRONTEND_URL | http://localhost:3001 | https://berry-delivery.vercel.app |
| NEXT_PUBLIC_API_URL | http://localhost:4000 | https://backend.onrender.com |
| JWT_SECRET | Dev secret | **Different** prod secret |
| AI_ENABLED | false | false (for performance) |

---

**Keep this guide for deployment reference!**
