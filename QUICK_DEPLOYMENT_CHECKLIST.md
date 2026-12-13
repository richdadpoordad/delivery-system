# ✅ Quick Deployment Checklist

## 🚀 Push to GitHub (Do This First!)

```bash
git push origin main
```

> ⚠️ **If you don't have a GitHub remote:**
> 1. Create new repository at https://github.com/new
> 2. Run: `git remote add origin https://github.com/YOUR_USERNAME/berry-delivery.git`
> 3. Run: `git push -u origin main`

---

## 📋 Deployment Order

### 1️⃣ Deploy Backend First (Render)
- [ ] Go to https://render.com/dashboard
- [ ] Click "New +" → "Web Service"
- [ ] Connect GitHub repository: `berry-delivery`
- [ ] Configure:
  - **Root Directory:** `backend`
  - **Build Command:** `npm install && npx prisma generate && npx prisma migrate deploy`
  - **Start Command:** `npm run start`
- [ ] Copy ALL environment variables from `RENDER_ENV_VARIABLES.txt`
- [ ] Click "Create Web Service"
- [ ] ⏰ Wait 5-10 minutes for deployment
- [ ] ✅ Copy your Render URL (e.g., `https://berry-delivery-backend.onrender.com`)

### 2️⃣ Deploy Frontend (Vercel)
- [ ] Go to https://vercel.com/dashboard
- [ ] Click "Add New..." → "Project"
- [ ] Import GitHub repository: `berry-delivery`
- [ ] Configure:
  - **Framework:** Next.js
  - **Root Directory:** `frontend`
  - **Build Command:** `npm run build`
- [ ] Add environment variables from `VERCEL_ENV_VARIABLES.txt`:
  ```
  NODE_ENV=production
  NEXT_PUBLIC_API_URL=<YOUR_RENDER_URL_HERE>
  NEXT_PUBLIC_FRONTEND_URL=<AUTO_GENERATED_BY_VERCEL>
  ```
- [ ] Click "Deploy"
- [ ] ⏰ Wait 2-3 minutes
- [ ] ✅ Copy your Vercel URL (e.g., `https://berry-delivery.vercel.app`)

### 3️⃣ Update URLs (Critical!)
- [ ] Update Render environment variables:
  - `FRONTEND_URL` = your Vercel URL
  - `WEBHOOK_BASE_URL` = your Render URL
  - `GOOGLE_CALLBACK_URL` = `https://YOUR-VERCEL-URL/api/auth/google-callback`
- [ ] Update Vercel environment variables:
  - `NEXT_PUBLIC_FRONTEND_URL` = your Vercel URL
  - `NEXT_PUBLIC_API_URL` = your Render URL
- [ ] Redeploy both services

### 4️⃣ Update Google OAuth
- [ ] Go to https://console.cloud.google.com/apis/credentials
- [ ] Edit your OAuth 2.0 Client ID
- [ ] Add authorized redirect URI:
  ```
  https://YOUR-VERCEL-URL/api/auth/google-callback
  ```
- [ ] Save changes

---

## 🧪 Testing

### Backend Health Check
```
Visit: https://YOUR-RENDER-URL/health
Expected: {"status":"healthy"}
```

### Frontend Load
```
Visit: https://YOUR-VERCEL-URL
Expected: Landing page loads with no errors
```

### Authentication Test
1. Register with email (check Render logs for OTP)
2. Login with Google OAuth
3. Access customer dashboard

---

## 📁 Important Files Reference

- `DEPLOYMENT_GUIDE.md` - Full deployment instructions (read first!)
- `RENDER_ENV_VARIABLES.txt` - Backend environment variables (15 required)
- `VERCEL_ENV_VARIABLES.txt` - Frontend environment variables (3 required)
- `vercel.json` - Vercel deployment configuration
- `render.yaml` - Render deployment configuration

---

## ⚡ Quick Links

- **Render Dashboard:** https://render.com/dashboard
- **Vercel Dashboard:** https://vercel.com/dashboard
- **Google OAuth Console:** https://console.cloud.google.com/apis/credentials
- **Neon Database:** https://neon.tech (already configured)
- **Cloudinary:** https://cloudinary.com/console (already configured)

---

## 🆘 Need Help?

1. Read `DEPLOYMENT_GUIDE.md` for detailed instructions
2. Check troubleshooting section in deployment guide
3. View logs:
   - Render: Dashboard → Your Service → Logs
   - Vercel: Dashboard → Your Project → Deployments → Click deployment

---

## 💰 Cost

**Total Monthly Cost: $0** 🎉

All services using free tiers:
- Vercel (Frontend): Free
- Render (Backend): Free
- Neon (Database): Free
- Cloudinary (Images): Free

> ⚠️ **Note:** Render free tier sleeps after 15min inactivity.
> First request takes ~30 seconds to wake up.

---

## ✅ Success Checklist

- [ ] Code pushed to GitHub
- [ ] Backend deployed on Render
- [ ] Frontend deployed on Vercel
- [ ] URLs updated in both platforms
- [ ] Google OAuth redirect URIs updated
- [ ] Backend health check passes
- [ ] Frontend loads without errors
- [ ] Email registration works
- [ ] Google OAuth login works
- [ ] Dashboard pages accessible

---

🎉 **Ready to deploy? Start with:** `git push origin main`
