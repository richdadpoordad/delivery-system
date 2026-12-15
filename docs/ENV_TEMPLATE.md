# 🔐 Environment Variables Template

Copy these to your Render dashboard under Environment tab.

---

## 🗄️ Database Configuration

```bash
# Get these from Neon.tech dashboard
DATABASE_URL=postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
DIRECT_URL=postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
```

**How to get:**
1. Go to https://neon.tech
2. Create project → Copy connection string
3. Use the **pooled connection** for both variables

---

## 🔑 JWT Secrets

```bash
# Generate using: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=REPLACE_WITH_32_CHAR_RANDOM_STRING
REFRESH_TOKEN_SECRET=REPLACE_WITH_DIFFERENT_32_CHAR_RANDOM_STRING
```

**Generate now:**
```bash
# Run this twice to get two different secrets
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 🌐 URLs Configuration

```bash
# Your Vercel frontend URL (get after deploying frontend)
FRONTEND_URL=https://your-app-name.vercel.app

# Your Render backend URL (this will be auto-generated)
WEBHOOK_BASE_URL=https://berry-delivery-backend.onrender.com
```

**Update after deployment!**

---

## 📧 Email Configuration (Brevo/Sendinblue)

```bash
# Get free API key from https://www.brevo.com
BREVO_API_KEY=xkeysib-your-brevo-api-key-here

# Your email credentials
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
EMAIL_FROM=Berry Delivery <noreply@berrydelivery.com>
ADMIN_EMAIL=admin@berrydelivery.com

# SMTP settings (default for Brevo)
EMAIL_HOST=smtp-relay.brevo.com
EMAIL_PORT=587
```

**How to get Brevo API key:**
1. Sign up at https://www.brevo.com (free tier: 300 emails/day)
2. Go to Settings → API Keys
3. Create new API key
4. Copy and paste above

---

## 💳 Payment Configuration (Chapa)

```bash
# Get from https://dashboard.chapa.co
CHAPA_SECRET_KEY=CHASECK_TEST-your-secret-key
CHAPA_WEBHOOK_SECRET=your-webhook-secret-key
```

**How to get:**
1. Sign up at https://chapa.co
2. Go to Settings → API Keys
3. Copy Test/Live keys
4. Set webhook URL: `https://your-backend.onrender.com/api/payments/webhook/chapa`

---

## 🤖 AI Configuration (Optional)

```bash
# Get from https://platform.openai.com/api-keys
AI_PROVIDER=openai
OPENAI_API_KEY=sk-proj-your-openai-api-key-here
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
```

**Cost estimate:** ~$10-30/month for AI features

**How to get:**
1. Go to https://platform.openai.com/signup
2. Add payment method ($5 free credit for new accounts)
3. Go to API Keys → Create new key
4. Copy and paste above

---

## 🔐 Google OAuth (Optional)

```bash
# Get from https://console.cloud.google.com
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_CALLBACK_URL=https://berry-delivery-backend.onrender.com/api/auth/google/callback
```

**How to get:**
1. Go to https://console.cloud.google.com
2. Create project → Enable Google+ API
3. Create OAuth 2.0 credentials
4. Add authorized redirect URI
5. Copy Client ID and Secret

---

## 🖼️ Cloudinary (Optional - for image uploads)

```bash
# Get from https://cloudinary.com (free tier: 25GB)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

**How to get:**
1. Sign up at https://cloudinary.com
2. Go to Dashboard
3. Copy Cloud Name, API Key, API Secret

---

## 🔧 System Configuration (Auto-set)

```bash
# These are automatically set by render.yaml
NODE_ENV=production
NODE_VERSION=20
PORT=10000
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_EXPIRES_IN=30d
OTP_EXPIRES_IN_SECONDS=300
REDIS_URL=
```

**Don't modify these unless you know what you're doing!**

---

## 📋 Complete Copy-Paste Template

Replace all `REPLACE_WITH_...` values:

```bash
# Database
DATABASE_URL=REPLACE_WITH_NEON_CONNECTION_STRING
DIRECT_URL=REPLACE_WITH_NEON_CONNECTION_STRING

# JWT
JWT_SECRET=REPLACE_WITH_32_CHAR_RANDOM_STRING
REFRESH_TOKEN_SECRET=REPLACE_WITH_DIFFERENT_32_CHAR_RANDOM_STRING

# URLs
FRONTEND_URL=https://your-app.vercel.app
WEBHOOK_BASE_URL=https://berry-delivery-backend.onrender.com

# Email (Brevo)
BREVO_API_KEY=REPLACE_WITH_BREVO_API_KEY
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=Berry Delivery <noreply@berrydelivery.com>
ADMIN_EMAIL=admin@berrydelivery.com
EMAIL_HOST=smtp-relay.brevo.com
EMAIL_PORT=587

# Payment (Chapa)
CHAPA_SECRET_KEY=REPLACE_WITH_CHAPA_SECRET
CHAPA_WEBHOOK_SECRET=REPLACE_WITH_CHAPA_WEBHOOK_SECRET

# AI (Optional)
AI_PROVIDER=openai
OPENAI_API_KEY=REPLACE_WITH_OPENAI_KEY
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small

# Google OAuth (Optional)
GOOGLE_CLIENT_ID=REPLACE_WITH_GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET=REPLACE_WITH_GOOGLE_CLIENT_SECRET
GOOGLE_CALLBACK_URL=https://berry-delivery-backend.onrender.com/api/auth/google/callback

# Cloudinary (Optional)
CLOUDINARY_CLOUD_NAME=REPLACE_WITH_CLOUDINARY_NAME
CLOUDINARY_API_KEY=REPLACE_WITH_CLOUDINARY_KEY
CLOUDINARY_API_SECRET=REPLACE_WITH_CLOUDINARY_SECRET

# System (Auto-set by Render)
NODE_ENV=production
NODE_VERSION=20
PORT=10000
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_EXPIRES_IN=30d
OTP_EXPIRES_IN_SECONDS=300
REDIS_URL=
```

---

## ✅ Minimum Required Variables

**To get started, you only need these 7 variables:**

```bash
DATABASE_URL=...        # From Neon
DIRECT_URL=...          # Same as DATABASE_URL
JWT_SECRET=...          # Generate random string
REFRESH_TOKEN_SECRET=...# Generate different random string
FRONTEND_URL=...        # From Vercel
BREVO_API_KEY=...       # From Brevo (free)
EMAIL_FROM=...          # Your sender email
```

**Everything else is optional for MVP!**

---

## 🚀 Quick Setup Script

Save this as `setup-env.js` and run it to generate secrets:

```javascript
const crypto = require('crypto');

console.log('🔐 Berry Delivery - Environment Variables Generator\n');
console.log('JWT_SECRET=' + crypto.randomBytes(32).toString('hex'));
console.log('REFRESH_TOKEN_SECRET=' + crypto.randomBytes(32).toString('hex'));
console.log('\n✅ Copy these to your Render environment variables!');
```

Run with:
```bash
node setup-env.js
```

---

## 📝 Notes

- **Never commit** `.env` file to git
- **Use Render dashboard** to set environment variables
- **Test locally** before deploying
- **Keep secrets safe** - don't share them
- **Rotate secrets** periodically for security

---

## 🆘 Need Help?

**Can't find a service?**
- Neon: https://neon.tech/docs
- Brevo: https://developers.brevo.com
- Chapa: https://developer.chapa.co/docs
- OpenAI: https://platform.openai.com/docs
- Cloudinary: https://cloudinary.com/documentation

**Still stuck?**
- Check the logs in Render dashboard
- Review `RENDER_DEPLOYMENT_GUIDE.md`
- Create an issue on GitHub
