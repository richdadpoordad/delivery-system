# Google OAuth Debugging Guide

## Current Configuration

**What redirect URI your app sends to Google:**
```
http://localhost:3001/api/auth/google-callback
```

**What you need in Google Cloud Console:**
```
Authorized redirect URIs:
✅ http://localhost:3001/api/auth/google-callback
```

## Quick Checklist

- [ ] Added `http://localhost:3001/api/auth/google-callback` to Google Cloud Console
- [ ] Clicked "SAVE" in Google Cloud Console
- [ ] Waited 1-2 minutes for changes to propagate
- [ ] Restarted backend server (`cd backend && npm run dev`)
- [ ] Tested Google login/register on frontend

## How to Check Google Cloud Console

1. **Open:** https://console.cloud.google.com/apis/credentials
2. **Click** on your OAuth 2.0 Client ID (starts with `112218200445-...`)
3. **Scroll down** to "Authorized redirect URIs"
4. **Verify** you see: `http://localhost:3001/api/auth/google-callback`
5. **Click SAVE** if you made changes

## How to Debug in Browser

### Method 1: Check Network Tab
1. Open DevTools (F12)
2. Go to Network tab
3. Click "Continue with Google" on login/register page
4. Find the request to `localhost:4000/api/auth/google?type=...`
5. Check the response - it should return an `authUrl` like:
   ```json
   {
     "success": true,
     "authUrl": "https://accounts.google.com/o/oauth2/v2/auth?client_id=...&redirect_uri=http%3A%2F%2Flocalhost%3A3001%2Fapi%2Fauth%2Fgoogle-callback&..."
   }
   ```
6. The `redirect_uri` parameter should be `http://localhost:3001/api/auth/google-callback`

### Method 2: Check Console Logs
1. Open DevTools Console (F12)
2. Click "Continue with Google"
3. Look for any error messages

### Method 3: Check Backend Logs
1. Look at your backend terminal where `npm run dev` is running
2. You should see logs when requests come in

## Common Issues

### Issue 1: "redirect_uri_mismatch" Error
**Cause:** The redirect URI in your code doesn't match Google Cloud Console.

**Solution:**
1. Add `http://localhost:3001/api/auth/google-callback` to Google Cloud Console
2. Remove any old URIs like `http://localhost:4000/api/auth/google/callback`
3. Wait 1-2 minutes and try again

### Issue 2: "Invalid auth type" Error
**Cause:** The backend didn't receive `type=login` or `type=register` in query params.

**Solution:** Check that frontend is calling:
- Login: `${API}/api/auth/google?type=login`
- Register: `${API}/api/auth/google?type=register`

### Issue 3: "Google OAuth is not configured" Error
**Cause:** Backend can't find valid Google credentials in `.env`.

**Solution:**
1. Check `.env` has `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
2. Restart backend server: `cd backend && npm run dev`

### Issue 4: Infinite redirect loop
**Cause:** Frontend callback route is not working.

**Solution:**
1. Verify file exists: `frontend/src/app/api/auth/google-callback/route.ts`
2. Restart frontend: `cd frontend && npm run dev`

## Flow Diagram

```
┌─────────────┐
│   User      │
│ clicks      │
│ "Continue   │
│ with Google"│
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────────────────────┐
│ Frontend (login/register page)                      │
│ Calls: http://localhost:4000/api/auth/google?type=  │
└──────┬──────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────┐
│ Backend Auth Controller                             │
│ Returns Google OAuth URL with redirect_uri:         │
│ http://localhost:3001/api/auth/google-callback      │
└──────┬──────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────┐
│ Browser redirects to Google                         │
│ User authorizes app                                 │
└──────┬──────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────┐
│ Google redirects back to:                           │
│ http://localhost:3001/api/auth/google-callback      │
│ with ?code=... and ?state=...                       │
└──────┬──────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────┐
│ Frontend API Route Handler                          │
│ /api/auth/google-callback/route.ts                  │
│ Exchanges code with backend                         │
└──────┬──────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────┐
│ Backend validates code, creates/logs in user        │
│ Returns JWT tokens                                  │
└──────┬──────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────┐
│ Frontend stores tokens, redirects to dashboard      │
└─────────────────────────────────────────────────────┘
```

## Testing Commands

### Backend (Terminal 1)
```bash
cd backend
npm run dev
```

### Frontend (Terminal 2)
```bash
cd frontend
npm run dev
```

### Test URLs
- Frontend: http://localhost:3001
- Login: http://localhost:3001/login
- Register: http://localhost:3001/register
- Backend API: http://localhost:4000

## Expected Behavior

### Success Flow:
1. ✅ Click "Continue with Google"
2. ✅ Redirects to Google sign-in page
3. ✅ Select Google account
4. ✅ Redirects back to your app
5. ✅ Shows loading state
6. ✅ Redirects to dashboard (customer/driver)

### Error Flow:
1. ❌ Click "Continue with Google"
2. ❌ Shows Google error page: "Error 400: redirect_uri_mismatch"
3. ❌ Message: "The redirect URI in the request did not match a registered redirect URI"

**If you see the error flow:** Follow the fix guide above to add the correct redirect URI to Google Cloud Console.

## Need More Help?

1. Check Google OAuth documentation: https://developers.google.com/identity/protocols/oauth2
2. Verify your OAuth 2.0 Client ID settings in Google Cloud Console
3. Make sure both frontend and backend servers are running
4. Clear browser cache and cookies
5. Try in incognito/private browsing mode

## Production Deployment

When deploying to production, add your production domain to Google Cloud Console:

```
https://yourdomain.com/api/auth/google-callback
```

Also update your `.env` or environment variables:
```bash
FRONTEND_URL="https://yourdomain.com"
NEXT_PUBLIC_FRONTEND_URL="https://yourdomain.com"
```
