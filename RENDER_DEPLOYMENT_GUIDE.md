# 🚀 Berry Delivery - Render Deployment Guide

## 📋 Prerequisites

1. **GitHub Account** with repository: `https://github.com/richdadpoordad/delivery-system`
2. **Render Account**: Sign up at https://render.com
3. **Neon Database** (PostgreSQL): https://neon.tech (Free tier available)
4. **OpenAI API Key** (Optional): For AI features

---

## 🎯 Quick Deploy (5 Minutes)

### Step 1: Create Neon Database

1. Go to https://neon.tech and sign up
2. Create a new project: `berry-delivery`
3. Copy the connection string (it looks like):
   ```
   postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
4. Keep this handy - you'll need it!

### Step 2: Deploy to Render

1. Go to https://dashboard.render.com
2. Click **"New" → "Blueprint"**
3. Connect your GitHub repo: `richdadpoordad/delivery-system`
4. Render will automatically detect `render.yaml`
5. Click **"Apply"**

### Step 3: Configure Environment Variables

Render will create the service. Now add these **required** environment variables:

#### Go to: Dashboard → berry-delivery-backend → Environment

**Required Variables:**

```bash
# Database (from Neon)
DATABASE_URL=postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
DIRECT_URL=postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require

# JWT Secrets (generate random strings)
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
REFRESH_TOKEN_SECRET=your-super-secret-refresh-token-min-32-chars

# Frontend URL (you'll get this from Vercel)
FRONTEND_URL=https://your-app.vercel.app

# Webhook URL (your Render backend URL)
WEBHOOK_BASE_URL=https://berry-delivery-backend.onrender.com

# Email (Brevo/Sendinblue - free tier available)
BREVO_API_KEY=your-brevo-api-key
EMAIL_USER=your-email@example.com
EMAIL_PASSWORD=your-email-app-password
EMAIL_FROM=Berry Delivery <noreply@berrydelivery.com>
ADMIN_EMAIL=admin@berrydelivery.com

# Payment (Chapa - Ethiopian payment gateway)
CHAPA_SECRET_KEY=your-chapa-secret-key
CHAPA_WEBHOOK_SECRET=your-chapa-webhook-secret

# AI Features (optional but recommended)
OPENAI_API_KEY=sk-...your-openai-api-key

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=https://berry-delivery-backend.onrender.com/api/auth/google/callback

# Cloudinary (for image uploads - optional)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

### Step 4: Generate Secrets

**Generate JWT secrets** (use any of these methods):

**Method 1 - Node.js:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Method 2 - PowerShell:**
```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | % {[char]$_})
```

**Method 3 - Online:** https://generate-secret.vercel.app/32

### Step 5: Deploy Frontend to Vercel

1. Go to https://vercel.com
2. Click **"New Project"**
3. Import from GitHub: `richdadpoordad/delivery-system`
4. **Framework Preset:** Next.js
5. **Root Directory:** `frontend`
6. Add environment variable:
   ```
   NEXT_PUBLIC_API_URL=https://berry-delivery-backend.onrender.com
   ```
7. Click **"Deploy"**

### Step 6: Update Frontend URL

After Vercel deploys:
1. Copy your Vercel URL (e.g., `https://berry-delivery.vercel.app`)
2. Go back to Render dashboard
3. Update `FRONTEND_URL` environment variable with your Vercel URL
4. Render will automatically redeploy

---

## ✅ Verification

### Check Backend Health

```bash
curl https://berry-delivery-backend.onrender.com/health
```

**Expected response:**
```json
{
  "status": "ok",
  "database": "connected",
  "redis": "skipped",
  "timestamp": "2024-..."
}
```

### Check Frontend

Visit your Vercel URL: `https://your-app.vercel.app`

You should see the Berry Delivery landing page!

---

## 🔧 Configuration Details

### Database Setup (Neon)

Your Neon database URL format:
```
postgresql://[user]:[password]@[host]/[database]?sslmode=require
```

**Important:** Use the **pooled connection string** for best performance!

### Environment Variable Checklist

- [ ] `DATABASE_URL` - Neon PostgreSQL connection
- [ ] `DIRECT_URL` - Same as DATABASE_URL for Neon
- [ ] `JWT_SECRET` - 32+ character random string
- [ ] `REFRESH_TOKEN_SECRET` - Different 32+ character string
- [ ] `FRONTEND_URL` - Your Vercel deployment URL
- [ ] `WEBHOOK_BASE_URL` - Your Render backend URL
- [ ] `BREVO_API_KEY` - From Brevo dashboard
- [ ] `EMAIL_USER` - Your email address
- [ ] `EMAIL_PASSWORD` - Email app password
- [ ] `EMAIL_FROM` - Sender email
- [ ] `ADMIN_EMAIL` - Admin contact email
- [ ] `CHAPA_SECRET_KEY` - From Chapa dashboard
- [ ] `CHAPA_WEBHOOK_SECRET` - From Chapa dashboard
- [ ] `OPENAI_API_KEY` - (Optional) From OpenAI

### Free Tier Services

**All these services have free tiers!**

1. **Render** - 750 hours/month free
   - https://render.com/pricing

2. **Vercel** - Unlimited deployments
   - https://vercel.com/pricing

3. **Neon** - 0.5GB storage free
   - https://neon.tech/pricing

4. **Brevo** - 300 emails/day free
   - https://www.brevo.com/pricing

5. **OpenAI** - $5 free credit
   - https://platform.openai.com/signup

6. **Cloudinary** - 25GB free storage
   - https://cloudinary.com/pricing

---

## 🚨 Troubleshooting

### "Couldn't find package.json"

**Fixed!** The updated `render.yaml` now uses `rootDir: backend`.

### Database Connection Failed

1. Check `DATABASE_URL` is correct
2. Ensure it ends with `?sslmode=require`
3. Verify Neon database is running
4. Check Neon dashboard for connection details

### Frontend Can't Connect to Backend

1. Check `NEXT_PUBLIC_API_URL` in Vercel
2. Verify CORS is configured (should work automatically)
3. Check backend is running: `curl [backend-url]/health`

### Migrations Not Running

Render automatically runs `npx prisma migrate deploy` on each deployment.

If you need to run manually:
1. Go to Render Dashboard
2. Click on your service
3. Go to "Shell" tab
4. Run:
   ```bash
   npx prisma migrate deploy
   ```

### AI Features Not Working

1. Check `OPENAI_API_KEY` is set
2. Verify you have OpenAI credits
3. Check backend logs for errors

---

## 📊 Monitoring

### Render Dashboard

- **Logs**: Real-time application logs
- **Metrics**: CPU, memory, request count
- **Events**: Deploy history

### Health Check Endpoint

```bash
# Check system health
curl https://your-backend.onrender.com/health

# Check AI features
curl https://your-backend.onrender.com/api/ai/advanced/health \
  -H "Authorization: Bearer YOUR_JWT"
```

---

## 🔄 Automatic Deployments

### GitHub → Render (Backend)

**Already configured!** Every push to `main` branch automatically deploys to Render.

### GitHub → Vercel (Frontend)

Vercel automatically deploys:
- **Production**: Push to `main` branch
- **Preview**: Any pull request

---

## 🎉 You're Done!

Your Berry Delivery system is now live:

- **Backend API**: https://berry-delivery-backend.onrender.com
- **Frontend**: https://your-app.vercel.app
- **Health Check**: https://berry-delivery-backend.onrender.com/health

### Next Steps

1. **Test the system**: Create an account, place an order
2. **Configure payments**: Add Chapa credentials
3. **Set up email**: Configure Brevo
4. **Enable AI features**: Add OpenAI API key
5. **Custom domain**: Add your domain in Vercel/Render settings

---

## 📝 Notes

- **Cold starts**: Free tier services sleep after inactivity (first request may be slow)
- **Database**: Neon free tier has 0.5GB limit (plenty for starting)
- **Scaling**: Upgrade to paid tiers when needed
- **Monitoring**: Check Render/Vercel dashboards regularly

---

## 🆘 Support

**Issues with deployment?**

1. Check Render logs: Dashboard → Service → Logs
2. Check Vercel logs: Dashboard → Project → Deployments
3. GitHub Issues: https://github.com/richdadpoordad/delivery-system/issues

**Common fixes:**
- Clear cache and redeploy
- Check all environment variables are set
- Verify database connection string
- Review application logs

---

## 🔐 Security Checklist

- [ ] Strong JWT secrets (32+ characters)
- [ ] Database credentials are secret
- [ ] API keys are not in git repository
- [ ] CORS configured for your frontend URL only
- [ ] Environment variables are set correctly
- [ ] No secrets in logs or error messages

---

**Enjoy your deployed Berry Delivery system!** 🍇🚀
