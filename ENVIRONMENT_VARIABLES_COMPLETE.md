# Berry Delivery System - Complete Environment Variables Reference

## 📊 Quick Reference Table

| Category | Variable | Type | Priority | Required | Default | Description |
|----------|----------|------|----------|----------|---------|-------------|
| **Core** | `NODE_ENV` | String | 🔴 Critical | ✅ | `development` | Environment mode |
| **Core** | `PORT` | Number | 🔴 Critical | ✅ | `4000` | Backend API port |
| **Core** | `DATABASE_URL` | String | 🔴 Critical | ✅ | - | PostgreSQL connection (pooled) |
| **Core** | `DIRECT_URL` | String | 🔴 Critical | ✅ | - | PostgreSQL direct (migrations) |
| **Core** | `JWT_SECRET` | String | 🔴 Critical | ✅ | - | Access token secret (min 32 chars) |
| **Core** | `JWT_EXPIRES_IN` | String | 🟡 High | ⚠️ | `15m` | Access token expiry |
| **Core** | `REFRESH_TOKEN_SECRET` | String | 🔴 Critical | ✅ | - | Refresh token secret (≠ JWT_SECRET) |
| **Core** | `REFRESH_TOKEN_EXPIRES_IN` | String | 🟡 High | ⚠️ | `30d` | Refresh token expiry |
| **Cache** | `REDIS_URL` | String | 🟡 High | ⚠️ | `redis://localhost:6379` | Redis connection (has memory fallback) |
| **Email** | `RESEND_API_KEY` | String | 🟡 High | ⚠️ | - | Resend API (port 443 HTTPS) - **Recommended** |
| **Email** | `BREVO_API_KEY` | String | 🟡 High | ⚠️ | - | Brevo API (alternative) |
| **Email** | `EMAIL_HOST` | String | 🟡 High | ⚠️ | `smtp.gmail.com` | SMTP host (Gmail fallback) |
| **Email** | `EMAIL_PORT` | String | 🟡 High | ⚠️ | `587` | SMTP port |
| **Email** | `EMAIL_USER` | String | 🟡 High | ⚠️ | - | SMTP username / Gmail address |
| **Email** | `EMAIL_PASSWORD` | String | 🟡 High | ⚠️ | - | SMTP password / Gmail App Password |
| **Email** | `EMAIL_FROM` | String | 🟢 Medium | ❌ | Auto | Email sender name & address |
| **OAuth** | `GOOGLE_CLIENT_ID` | String | 🟢 Medium | ❌ | - | Google OAuth Client ID |
| **OAuth** | `GOOGLE_CLIENT_SECRET` | String | 🟢 Medium | ❌ | - | Google OAuth Client Secret |
| **OAuth** | `GOOGLE_CALLBACK_URL` | String | 🟢 Medium | ❌ | Auto | Google OAuth callback URL |
| **Storage** | `CLOUDINARY_CLOUD_NAME` | String | 🟢 Medium | ❌ | - | Cloudinary cloud name |
| **Storage** | `CLOUDINARY_API_KEY` | String | 🟢 Medium | ❌ | - | Cloudinary API key |
| **Storage** | `CLOUDINARY_API_SECRET` | String | 🟢 Medium | ❌ | - | Cloudinary API secret |
| **URLs** | `NEXT_PUBLIC_API_URL` | String | 🔴 Critical | ✅ | `http://localhost:4000` | Public backend API URL |
| **URLs** | `NEXT_PUBLIC_FRONTEND_URL` | String | 🔴 Critical | ✅ | `http://localhost:3001` | Public frontend URL |
| **URLs** | `FRONTEND_URL` | String | 🟡 High | ⚠️ | `http://localhost:3001` | Internal frontend URL |
| **URLs** | `WEBHOOK_BASE_URL` | String | 🟡 High | ⚠️ | `http://localhost:4000` | Webhook base URL |
| **SMS** | `GEEZ_SMS_TOKEN` | String | 🔵 Low | ❌ | - | Geez SMS API token (Ethiopian) |
| **SMS** | `GEEZ_SMS_SENDER_ID` | String | 🔵 Low | ❌ | `BerryDelivery` | SMS sender ID |
| **SMS** | `TWILIO_ACCOUNT_SID` | String | 🔵 Low | ❌ | - | Twilio Account SID |
| **SMS** | `TWILIO_AUTH_TOKEN` | String | 🔵 Low | ❌ | - | Twilio Auth Token |
| **SMS** | `TWILIO_PHONE_NUMBER` | String | 🔵 Low | ❌ | - | Twilio phone number |
| **SMS** | `ETHIO_TELECOM_SMS_API_KEY` | String | 🔵 Low | ❌ | - | Ethio Telecom API key |
| **Payment** | `CHAPA_SECRET_KEY` | String | 🟢 Medium | ❌ | - | Chapa payment gateway secret |
| **Payment** | `CHAPA_WEBHOOK_SECRET` | String | 🟢 Medium | ❌ | - | Chapa webhook secret |
| **Payment** | `STRIPE_SECRET_KEY` | String | 🔵 Low | ❌ | - | Stripe secret key |
| **Payment** | `TELEBIRR_APP_ID` | String | 🔵 Low | ❌ | - | Telebirr app ID |
| **Payment** | `TELEBIRR_APP_KEY` | String | 🔵 Low | ❌ | - | Telebirr app key |
| **Payment** | `TELEBIRR_SHORT_CODE` | String | 🔵 Low | ❌ | - | Telebirr short code |
| **Payment** | `CBE_MERCHANT_ID` | String | 🔵 Low | ❌ | - | CBE merchant ID |
| **Payment** | `CBE_API_KEY` | String | 🔵 Low | ❌ | - | CBE API key |
| **Config** | `OTP_EXPIRES_IN_SECONDS` | Number | 🟢 Medium | ❌ | `300` | OTP expiry (5 minutes) |
| **Config** | `ADMIN_EMAIL` | String | 🟢 Medium | ❌ | - | Super admin email |

---

## 🎯 Minimum Setup (3 Variables)

To start the system, you **MUST** have:

```bash
DATABASE_URL="postgresql://user:pass@host:5432/db?sslmode=require"
JWT_SECRET="your-32-char-secret-generated-with-openssl-rand-hex-32"
REFRESH_TOKEN_SECRET="different-32-char-secret-not-same-as-jwt"
```

---

## 🌟 Professional Setup (10 Variables)

For a production-ready system, add:

```bash
# Above 3 + these 7:
REDIS_URL="redis://localhost:6379"
RESEND_API_KEY="re_your_key_here"  # or EMAIL_* variables
GOOGLE_CLIENT_ID="xxx.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-xxx"
CLOUDINARY_CLOUD_NAME="your-cloud"
CLOUDINARY_API_KEY="123456789"
CLOUDINARY_API_SECRET="your-secret"
```

---

## 🚀 Complete Setup (25+ Variables)

For full enterprise features, include all variables from the table above.

---

## 📝 Setup Priority Guide

### **Phase 1: Core (Start Development)** - 5 mins
1. Database (Neon.tech free tier)
2. JWT secrets (generate with OpenSSL)
3. URLs (localhost for dev)

### **Phase 2: Authentication (Working Login)** - 15 mins
4. Email service (Resend recommended)
5. Redis (optional, has fallback)
6. Google OAuth (optional)

### **Phase 3: Features (Full System)** - 30 mins
7. Cloudinary (image uploads)
8. Payment gateway (Chapa for Ethiopian market)
9. SMS service (Geez SMS for Ethiopia)

### **Phase 4: Production (Deploy)** - 1 hour
10. All secrets rotated for production
11. Environment variables in Vercel/Render
12. Domain URLs updated
13. Google OAuth production redirect URIs

---

## 🔐 Security Checklist

- [ ] Generated secrets with `openssl rand -hex 32` (not weak passwords)
- [ ] JWT_SECRET ≠ REFRESH_TOKEN_SECRET (different secrets!)
- [ ] Gmail App Password generated (not regular password)
- [ ] `.env` added to `.gitignore`
- [ ] Different secrets for dev/staging/production
- [ ] Production secrets stored in password manager
- [ ] No secrets committed to Git (check with `git log -p | grep JWT_SECRET`)
- [ ] Environment variables validated before deploy

---

## 📚 External Resources

| Service | Purpose | Free Tier | Get It |
|---------|---------|-----------|--------|
| **Neon** | PostgreSQL Database | 10 projects, 3GB each | [neon.tech](https://neon.tech) |
| **Resend** | Email API (HTTPS) | 3,000 emails/month | [resend.com/api-keys](https://resend.com/api-keys) |
| **Brevo** | Email API (alternative) | 300 emails/day | [app.brevo.com/settings/keys/api](https://app.brevo.com/settings/keys/api) |
| **Upstash** | Redis Cache | 10K commands/day | [upstash.com](https://upstash.com) |
| **Google** | OAuth Login | Unlimited | [console.cloud.google.com](https://console.cloud.google.com) |
| **Cloudinary** | Image Storage | 25GB storage, 25GB bandwidth | [cloudinary.com](https://cloudinary.com) |
| **Chapa** | Ethiopian Payments | Test mode free | [chapa.co](https://chapa.co) |
| **Twilio** | International SMS | $15.50 trial credit | [twilio.com/console](https://twilio.com/console) |

---

## 🆘 Common Issues

### "Missing required environment variable: JWT_SECRET"
```bash
# Generate secure secret:
openssl rand -hex 32

# Add to .env:
JWT_SECRET="paste-generated-secret-here"
```

### "Email service not configured"
```bash
# Quick fix: Use Resend (easiest)
RESEND_API_KEY="re_your_key_from_resend_dashboard"

# OR Gmail (needs App Password, not regular password!)
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="your-email@gmail.com"
EMAIL_PASSWORD="xxxx xxxx xxxx xxxx"  # 16-char from myaccount.google.com/apppasswords
```

### "Invalid or expired refresh token"
```bash
# JWT_SECRET and REFRESH_TOKEN_SECRET must be DIFFERENT!
# Generate two different secrets:
openssl rand -hex 32  # Use for JWT_SECRET
openssl rand -hex 32  # Use for REFRESH_TOKEN_SECRET (different!)
```

### "Database connection timeout"
```bash
# Check DATABASE_URL format:
# Correct: postgresql://user:pass@host:5432/dbname?sslmode=require
# Wrong: Missing ?sslmode=require for Neon
```

---

## 📦 Deployment

### **Vercel (Frontend)**
Add in Vercel dashboard → Settings → Environment Variables:
```
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://your-backend.onrender.com
NEXT_PUBLIC_FRONTEND_URL=https://your-app.vercel.app
```

### **Render (Backend)**
Add all variables from production template. See `RENDER_ENV_VARIABLES.txt` for complete list with actual values.

---

## ✅ Validation Command

```bash
# Check all mandatory variables are set:
node -e "
const required = ['DATABASE_URL', 'JWT_SECRET', 'REFRESH_TOKEN_SECRET'];
const missing = required.filter(key => !process.env[key]);
if (missing.length) {
  console.error('❌ Missing:', missing.join(', '));
  process.exit(1);
} else {
  console.log('✅ All mandatory variables set!');
}
"
```

---

**Complete Guide**: See artifact above for detailed setup instructions, examples, and troubleshooting.

**Files**:
- `.env` - Main environment file (project root)
- `.env.example` - Template for team members
- `RENDER_ENV_VARIABLES.txt` - Production values (gitignored)
- `ENVIRONMENT_VARIABLES_COMPLETE.md` - This file

**Last Updated**: November 4, 2024
