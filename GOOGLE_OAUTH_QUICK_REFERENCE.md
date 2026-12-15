# Google OAuth - Quick Reference Card

## 🎯 What Was Fixed
**Error**: "unable to verify the first certificate" during Google OAuth login/register
**Solution**: SSL certificate verification handling updated in `backend/src/modules/auth/auth.service.ts`

## 🚀 Test Now

### Login Flow:
```
http://localhost:3001/login → Click "Continue with Google" → Select Account → ✅ Logged In
```

### Register Flow:
```
http://localhost:3001/register → Click "Continue with Google" → Select Account → Choose Role → ✅ Registered
```

## ✅ Success Checklist

- [ ] No SSL certificate errors in browser console
- [ ] No "unable to verify the first certificate" in backend logs
- [ ] User redirected successfully after Google auth
- [ ] User profile data synced from Google (name, email, avatar)
- [ ] Auth cookies set properly
- [ ] Dashboard loads with correct user data

## 🔍 Quick Debug Commands

### Check if servers are running:
```powershell
# Backend should respond:
curl http://localhost:4000/health

# Frontend should be accessible:
# Open http://localhost:3001 in browser
```

### Check backend logs for OAuth:
```powershell
# Look for these success messages:
# [Google OAuth] Token exchange successful
# [Google OAuth] UserInfo fetched successfully
```

### Check browser for cookies:
```javascript
// In browser console:
document.cookie
// Should see: access_token and refresh_token
```

## 🛠️ If Issues Occur

### Restart backend:
```powershell
cd backend
# Press Ctrl+C to stop, then:
npm run dev
```

### Try secure mode:
```powershell
cd backend
npm run dev:secure
```

### Clear browser cache:
```
1. Open DevTools (F12)
2. Right-click refresh button
3. Click "Empty Cache and Hard Reload"
4. Clear cookies for localhost
```

## 📋 Configuration Checklist

### .env file must have:
```env
GOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-secret
NODE_ENV=development  # or leave empty
FRONTEND_URL=http://localhost:3001
WEBHOOK_BASE_URL=http://localhost:4000
```

### Google Cloud Console must have:
```
Authorized redirect URIs:
✓ http://localhost:3001/api/auth/google-callback
✓ http://localhost:4000/api/auth/google/callback
```

## 🔒 Security Status

| Environment | SSL Verification | Status |
|------------|------------------|--------|
| Development | Disabled | ✅ Safe for local testing |
| Production | Enabled | ✅ Full security |

## 📞 Support

If OAuth still fails after trying everything:

1. Check `.env` has valid Google credentials
2. Verify Google Cloud Console redirect URIs
3. Check backend logs for specific error messages
4. Clear all browser cookies and localStorage
5. Try different Google account
6. Check firewall/antivirus blocking HTTPS requests

## 📄 Full Documentation

- Detailed fix explanation: `GOOGLE_OAUTH_SSL_FIX.md`
- Testing guide: `TEST_GOOGLE_OAUTH.md`
- Environment template: `.env.example`

## 🎉 Expected Outcome

After fix:
- ✅ "Continue with Google" works on login page
- ✅ "Continue with Google" works on register page
- ✅ No SSL errors anywhere
- ✅ Users can authenticate seamlessly with Google
- ✅ Profile data syncs from Google automatically

---

**Status**: ✅ Fix applied and backend restarted  
**Next**: Test the OAuth flow on login and register pages  
**Servers**: Both frontend and backend running  
