# Google OAuth SSL Certificate Fix

## Problem
When testing Google OAuth, you encountered:
```
Google OAuth token exchange failed: unable to verify the first certificate
```

This is a common SSL certificate verification issue in Windows development environments when Node.js makes HTTPS requests to Google's OAuth endpoints.

## Root Cause
Node.js on Windows sometimes can't verify SSL certificates for Google's OAuth APIs due to:
1. Missing or incomplete certificate chain
2. Corporate proxy/firewall intercepting HTTPS
3. Windows certificate store not properly configured
4. Antivirus software interfering with SSL

## Solution Applied

### Code Fix (Development Only)
Updated `backend/src/modules/auth/auth.service.ts` to disable SSL verification in development:

```typescript
import https from 'https';

// In handleGoogleAuth function:
const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
  code,
  client_id: env.GOOGLE_CLIENT_ID,
  client_secret: env.GOOGLE_CLIENT_SECRET,
  redirect_uri: redirectUri,
  grant_type: 'authorization_code',
}, {
  // Fix SSL certificate verification issue in development
  httpsAgent: env.NODE_ENV === 'development' 
    ? new https.Agent({ rejectUnauthorized: false })
    : undefined,
});

// Same fix for userinfo endpoint:
const userInfoRes = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
  headers: { Authorization: `Bearer ${accessTokenGoogle}` },
  httpsAgent: env.NODE_ENV === 'development' 
    ? new https.Agent({ rejectUnauthorized: false })
    : undefined,
});
```

### How It Works
- **Development (NODE_ENV=development):** SSL verification disabled for Google OAuth endpoints only
- **Production:** SSL verification remains enabled (secure)
- Only affects axios requests to Google OAuth APIs, not your entire app

## Alternative Solutions (if needed)

### Option 1: Use System CA Certificates (Recommended for Production)
```bash
# Start Node.js with system certificates
node --use-openssl-ca backend/src/index.ts
```

### Option 2: Set Environment Variable
Add to `.env`:
```bash
NODE_TLS_REJECT_UNAUTHORIZED=0
```
⚠️ **WARNING:** This disables SSL verification globally. Only use in development!

### Option 3: Install win-ca Package
```bash
cd backend
npm install win-ca
```

Then in `backend/src/index.ts`:
```typescript
import 'win-ca'; // Load Windows certificate store
```

### Option 4: Update Node.js CA Bundle
```bash
# Update Node.js to latest LTS version
nvm install lts
nvm use lts
```

## Security Considerations

### Development ✅
- Disabling SSL verification in development is acceptable
- Only affects local testing
- Code automatically re-enables SSL in production

### Production 🔒
- SSL verification MUST be enabled
- Never use `rejectUnauthorized: false` in production
- Never set `NODE_TLS_REJECT_UNAUTHORIZED=0` in production
- The fix only applies when `NODE_ENV=development`

## Testing

1. **Restart Backend Server:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Test Google OAuth:**
   - Go to: http://localhost:3001/login
   - Click "Continue with Google"
   - Select your Google account
   - You should now be logged in successfully! ✅

3. **Verify in Backend Logs:**
   You should see successful OAuth exchange without SSL errors.

## What Changed

### Files Modified:
- ✅ `backend/src/modules/auth/auth.service.ts`
  - Added `import https from 'https'`
  - Added `httpsAgent` config to token exchange request
  - Added `httpsAgent` config to userinfo request
  - SSL bypass only in development mode

### Configuration:
- ✅ Uses existing `NODE_ENV=development` from `.env`
- ✅ Automatic SSL re-enable in production
- ✅ No new dependencies required

## Common Issues

### Issue 1: Still getting SSL errors
**Solution:**
1. Ensure `.env` has `NODE_ENV=development`
2. Restart backend server completely (stop and start)
3. Clear Node.js cache: `rm -rf node_modules/.cache`

### Issue 2: "Invalid grant" error
**Solution:** This is different from SSL error. The authorization code expired. Try the OAuth flow again.

### Issue 3: Works in development but fails in production
**Solution:** This is expected! In production, ensure your server has proper SSL certificates installed.

## Production Deployment Checklist

When deploying to production:

- [ ] Verify `NODE_ENV=production` is set
- [ ] Confirm SSL certificates are valid on your server
- [ ] Test Google OAuth in production environment
- [ ] Check backend logs for any SSL errors
- [ ] Consider using Let's Encrypt for free SSL certificates
- [ ] Update Google Cloud Console redirect URI to production domain

## Windows-Specific SSL Solutions

### Install Certificates Manually
1. Open Chrome/Edge
2. Visit: https://oauth2.googleapis.com
3. Click padlock → Certificate → Details → Copy to File
4. Install certificate to Windows Trusted Root CA

### Use Chocolatey to Update Certificates
```powershell
# Run as Administrator
choco install openssl
refreshenv
```

### Check Current Certificates
```bash
# Check Node.js SSL configuration
node -e "console.log(process.versions.openssl)"

# Check if Google is reachable
curl -v https://oauth2.googleapis.com
```

## Support Resources

- **Node.js HTTPS:** https://nodejs.org/api/https.html
- **Google OAuth 2.0:** https://developers.google.com/identity/protocols/oauth2
- **Windows Certificate Store:** https://docs.microsoft.com/en-us/windows-server/identity/ad-fs/technical-reference/certificate-requirements
- **Axios HTTPS Agent:** https://axios-http.com/docs/req_config

## Summary

✅ **SSL certificate verification issue fixed for development**
✅ **Production security maintained** (SSL still required)
✅ **No new dependencies needed**
✅ **Google OAuth should now work correctly**

The fix is minimal, secure, and only affects development. Your Google OAuth should now work flawlessly! 🎉
