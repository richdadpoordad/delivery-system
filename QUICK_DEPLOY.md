# 🚀 Quick Deploy - 5 Minutes to Production

**Last Updated**: December 14, 2026

---

## ⚡ Fast Track Deployment

### 1️⃣ Deploy Backend to Render (3 mins)

1. **Go to**: https://render.com/deploy
2. **Connect GitHub**: Select `richdadpoordad/delivery-system`
3. **Click**: "Create Web Service"
4. **Config**:
   - Root Directory: `backend`
   - Build Command: `npm install && npx prisma generate && npm run build`
   - Start Command: `npm start`
   - Instance: Choose **Starter ($7/mo)** for production

5. **Add Env Vars** (required minimum):
   ```bash
   NODE_ENV=production
   DATABASE_URL=<your-neon-url>
   DIRECT_URL=<your-neon-url>
   JWT_SECRET=<generate-random-64-chars>
   REFRESH_TOKEN_SECRET=<generate-random-64-chars>
   FRONTEND_URL=https://berry-delivery.vercel.app
   OPENAI_API_KEY=<your-openai-key>
   ```

6. **Click**: "Create Web Service"
7. **Wait**: 3-5 minutes for deployment
8. **Copy**: Your backend URL (e.g., `https://berry-delivery-xyz.onrender.com`)

---

### 2️⃣ Deploy Frontend to Vercel (2 mins)

1. **Go to**: https://vercel.com/new
2. **Import**: `richdadpoordad/delivery-system`
3. **Config**:
   - Root Directory: `frontend`
   - Framework: Next.js (auto-detected)

4. **Add Env Vars**:
   ```bash
   NEXT_PUBLIC_API_URL=<your-render-backend-url>
   NEXT_PUBLIC_FRONTEND_URL=https://berry-delivery.vercel.app
   ```

5. **Click**: "Deploy"
6. **Wait**: 2-3 minutes
7. **Done**: Your site is live! 🎉

---

### 3️⃣ Post-Deploy (30 seconds)

1. **Update Backend CORS**:
   - Go to Render → Environment
   - Update `FRONTEND_URL` with actual Vercel URL
   - Click "Manual Deploy"

2. **Run Migrations**:
   - Go to Render → Shell
   - Run: `npx prisma migrate deploy`

---

## ✅ Verification

Test your deployment:

```bash
# Backend health
curl https://your-backend.onrender.com/health

# Frontend
open https://your-site.vercel.app
```

---

## 🔑 Generate JWT Secrets

**PowerShell** (Windows):
```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 64 | % {[char]$_})
```

**Online**: https://generate-secret.vercel.app/64

---

## 📋 Required Services

Before deploying, have these ready:

| Service | Purpose | Cost | Signup |
|---------|---------|------|--------|
| **Neon** | PostgreSQL | Free | https://neon.tech |
| **OpenAI** | AI Features | ~$5/mo | https://platform.openai.com |
| **Chapa** | Payments | Free + % | https://dashboard.chapa.co |
| **Cloudinary** | Images | Free | https://cloudinary.com |

---

## 🎯 Minimal Env Vars for MVP

**Backend** (8 required):
```bash
NODE_ENV=production
DATABASE_URL=<neon-url>
DIRECT_URL=<neon-url>
JWT_SECRET=<random-64-chars>
REFRESH_TOKEN_SECRET=<random-64-chars>
FRONTEND_URL=<vercel-url>
OPENAI_API_KEY=<openai-key>
CHAPA_SECRET_KEY=<chapa-key>
```

**Frontend** (2 required):
```bash
NEXT_PUBLIC_API_URL=<render-url>
NEXT_PUBLIC_FRONTEND_URL=<vercel-url>
```

---

## 🐛 Common Issues

**Issue**: CORS Error  
**Fix**: Update `FRONTEND_URL` in Render, redeploy

**Issue**: Database connection failed  
**Fix**: Check Neon is active, verify DATABASE_URL

**Issue**: AI not working  
**Fix**: Add valid `OPENAI_API_KEY` in Render

---

## 📞 Need Help?

See full guide: [`DEPLOYMENT_INSTRUCTIONS.md`](./DEPLOYMENT_INSTRUCTIONS.md)

---

**Time to Production**: 5 minutes  
**Cost**: $7/month minimum  
**Difficulty**: Easy 🟢

*You got this!* 🚀
