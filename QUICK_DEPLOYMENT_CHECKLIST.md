# ✅ Quick Deployment Checklist - Berry Delivery

## ⚡ Pre-Flight Check

Run this command first:
```powershell
.\verify-env-setup.ps1
```

✅ All required variables configured?  
✅ GitHub repository up to date?  
✅ Local development works?

---

## 🚀 Deployment Steps (5 Steps)

### 1️⃣ Deploy Backend to Render (10 minutes)

1. **Go to**: https://dashboard.render.com
2. **Click**: "New +" → "Web Service"
3. **Connect**: GitHub `richdadpoordad/delivery-system`
4. **Configure**:
   - Name: `berry-delivery-backend`
   - Root Directory: `backend`
   - Build: `npm install && npx prisma generate && npx prisma migrate deploy`
   - Start: `npm start`
5. **Add 15 environment variables** (copy from your `.env`)
6. **Deploy** and wait 5-10 minutes
7. ✅ **Copy backend URL**: `https://berry-delivery-backend.onrender.com`

---

### 2️⃣ Deploy Frontend to Vercel (3 minutes)

1. **Go to**: https://vercel.com/dashboard
2. **Click**: "Add New..." → "Project"
3. **Import**: `richdadpoordad/delivery-system`
4. **Configure**:
   - Root Directory: `frontend`
   - Build: `npm run build`
5. **Add 3 environment variables**:
   ```
   NODE_ENV=production
   NEXT_PUBLIC_API_URL=https://berry-delivery-backend.onrender.com
   NEXT_PUBLIC_FRONTEND_URL=https://YOUR-APP.vercel.app
   ```
6. **Deploy** and wait 2-3 minutes
7. ✅ **Copy frontend URL**: `https://berry-delivery-xxxx.vercel.app`

---

### 3️⃣ Update Environment Variables (2 minutes)

**In Vercel:**
- Edit `NEXT_PUBLIC_FRONTEND_URL` → Use actual Vercel URL
- **Redeploy**

**In Render:**
- Edit `FRONTEND_URL` → Use actual Vercel URL
- Edit `WEBHOOK_BASE_URL` → Use actual Render URL
- Edit `GOOGLE_CALLBACK_URL` → Use actual Vercel URL + `/api/auth/google-callback`
- **Save** (auto-redeploys)

---

### 4️⃣ Update Google OAuth (1 minute)

1. **Go to**: https://console.cloud.google.com/apis/credentials
2. **Edit** OAuth 2.0 Client ID
3. **Add redirect URI**:
   ```
   https://berry-delivery-xxxx.vercel.app/api/auth/google-callback
   ```
4. **Save**

---

### 5️⃣ Test Deployment (5 minutes)

**Visit frontend**: `https://berry-delivery-xxxx.vercel.app`

✅ Landing page loads  
✅ No console errors (F12)  
✅ Register with email → OTP received  
✅ Login with Google → Works  
✅ Dashboard loads  
✅ Mobile navigation works  
✅ API calls succeed (check Network tab)

---

## 🎯 Environment Variables Quick Reference

### Render Backend (15 required)
```
✓ NODE_ENV
✓ PORT
✓ DATABASE_URL
✓ DIRECT_URL
✓ JWT_SECRET
✓ JWT_EXPIRES_IN
✓ REFRESH_TOKEN_SECRET
✓ REFRESH_TOKEN_EXPIRES_IN
✓ FRONTEND_URL
✓ WEBHOOK_BASE_URL
✓ GOOGLE_CLIENT_ID
✓ GOOGLE_CLIENT_SECRET
✓ GOOGLE_CALLBACK_URL
✓ CLOUDINARY_CLOUD_NAME
✓ CLOUDINARY_API_KEY
✓ CLOUDINARY_API_SECRET
✓ BREVO_API_KEY
✓ EMAIL_HOST
✓ EMAIL_USER
✓ EMAIL_PASSWORD
✓ EMAIL_FROM
✓ ADMIN_EMAIL
✓ OTP_EXPIRES_IN_SECONDS
```

### Vercel Frontend (3 required)
```
✓ NODE_ENV
✓ NEXT_PUBLIC_API_URL
✓ NEXT_PUBLIC_FRONTEND_URL
```

---

## 🐛 Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| CORS error | Check `FRONTEND_URL` in Render = Vercel URL |
| Google OAuth fails | Verify callback URL in Google Console |
| OTP not sent | Check `BREVO_API_KEY` in Render |
| "Service Unavailable" | Render free tier waking up (wait 60s) |
| Build fails | Check logs in Render/Vercel dashboard |
| API calls fail | Verify `NEXT_PUBLIC_API_URL` = Render URL |

---

## 📞 Need Help?

1. ✅ Read: `DEPLOYMENT_SETUP_COMPLETE.md` (detailed guide)
2. ✅ Run: `.\verify-env-setup.ps1` (check variables)
3. ✅ Check: Render/Vercel dashboards for logs
4. ✅ Test: Backend health at `/health` endpoint

---

## ⏱️ Total Time: ~20 minutes

- Backend deploy: 10 min
- Frontend deploy: 3 min
- Update variables: 2 min
- Google OAuth: 1 min
- Testing: 5 min

---

**Last Updated**: November 4, 2026  
**Status**: ✅ Ready for deployment
