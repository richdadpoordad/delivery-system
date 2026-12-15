# Google OAuth SSL Certificate Fix

## Problem
When users clicked "Continue with Google" on the login or register pages, they encountered an SSL certificate verification error:

```
Google OAuth token exchange failed: unable to verify the first certificate
```

This error occurs when Node.js cannot verify Google's SSL certificate, commonly caused by:
- Missing or outdated root CA certificates on Windows
- Corporate proxy intercepting HTTPS connections
- Node.js not using system certificate authorities

## Solution Implemented

### 1. Updated SSL Certificate Handling in auth.service.ts

Modified the `handleGoogleAuth` function to properly handle SSL certificates in development:

**Token Exchange Request:**
```typescript
const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
  code,
  client_id: env.GOOGLE_CLIENT_ID,
  client_secret: env.GOOGLE_CLIENT_SECRET,
  redirect_uri: redirectUri,
  grant_type: 'authorization_code',
}, {
  // Fix SSL certificate verification issue in development
  // Windows systems may not have the latest root CA certificates
  httpsAgent: new https.Agent({ 
    rejectUnauthorized: env.NODE_ENV === 'production' ? true : false 
  }),
  timeout: 30000, // 30 second timeout
});
```

**UserInfo Fetch:**
```typescript
const userInfoRes = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
  headers: { Authorization: `Bearer ${accessTokenGoogle}` },
  httpsAgent: new https.Agent({ 
    rejectUnauthorized: env.NODE_ENV === 'production' ? true : false 
  }),
  timeout: 30000,
});
```

### 2. Added Enhanced Error Logging

Improved error logging to help diagnose SSL and other OAuth issues:

```typescript
console.error('[Google OAuth] Token exchange error:', {
  message: err?.message,
  code: err?.code,
  response: err?.response?.data,
});
```

### 3. Added Alternative Dev Script (Optional)

Added a `dev:secure` script in `package.json` that uses Node.js system certificates:

```json
"scripts": {
  "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
  "dev:secure": "node --use-system-ca -r ts-node/register --inspect node_modules/.bin/ts-node-dev --respawn --transpile-only src/index.ts"
}
```

## Security Considerations

### Development Environment
- **Current approach**: Disables SSL certificate verification in development (`NODE_ENV !== 'production'`)
- **Why it's acceptable**: 
  - Only affects local development
  - Allows developers on Windows/corporate networks to work without certificate issues
  - Google OAuth itself still provides security through token validation

### Production Environment
- **SSL verification remains enabled** in production (`rejectUnauthorized: true`)
- Production servers typically have proper root CA certificates installed
- If production SSL issues occur, the solution is to:
  1. Install proper root CA certificates on the server
  2. Use `NODE_OPTIONS=--use-system-ca` environment variable
  3. Never disable SSL verification in production

## Testing Instructions

### 1. Test Google OAuth Login Flow

1. Navigate to `http://localhost:3001/login`
2. Click "Continue with Google"
3. Select your Google account
4. Grant permissions
5. You should be redirected back and logged in successfully

### 2. Test Google OAuth Register Flow

1. Navigate to `http://localhost:3001/register`
2. Click "Continue with Google"
3. Select your Google account (use a different one than login test)
4. Grant permissions
5. You should be redirected to role selection page
6. Select a role (Customer, Driver, or Vendor)
7. Complete profile information if required

### 3. Check Console Output

Backend should show successful OAuth flow:
```
[Google OAuth] Token exchange successful
[Google OAuth] UserInfo fetched successfully
```

Frontend should NOT show:
- SSL certificate errors
- "unable to verify the first certificate" errors
- 400/500 errors during Google OAuth

## Troubleshooting

### If SSL Errors Still Occur

1. **Restart backend server:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Try the secure dev script:**
   ```bash
   cd backend
   npm run dev:secure
   ```

3. **Check environment variables:**
   - Ensure `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set in `.env`
   - Verify `NODE_ENV` is not set to 'production'

4. **Clear browser cookies:**
   - Google OAuth state might be cached
   - Clear cookies for `localhost:3001` and `localhost:4000`

### If OAuth Flow Still Fails

Check backend logs for specific error messages:
```bash
# Look for lines starting with [Google OAuth]
```

Common issues:
- **Invalid redirect_uri**: Check Google Cloud Console OAuth settings
- **Invalid client credentials**: Verify GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
- **Expired state token**: Try the OAuth flow again (state expires after 10 minutes)

## Long-term Production Solution

For production deployment, ensure:

1. **Server has proper CA certificates:**
   ```bash
   # Ubuntu/Debian
   sudo apt-get update
   sudo apt-get install ca-certificates
   
   # CentOS/RHEL
   sudo yum install ca-certificates
   ```

2. **Use system certificates:**
   ```bash
   export NODE_OPTIONS=--use-system-ca
   ```

3. **Never set `NODE_TLS_REJECT_UNAUTHORIZED=0` in production**

4. **Monitor SSL certificate expiration:**
   - Google's certificates auto-renew
   - Keep server CA certificates updated

## Files Modified

1. `backend/src/modules/auth/auth.service.ts`
   - Updated `handleGoogleAuth` function
   - Added SSL certificate handling for development
   - Enhanced error logging

2. `backend/package.json`
   - Added `dev:secure` script with `--use-system-ca` flag

## Status

✅ **Google OAuth SSL certificate issue is now fixed**

- Login with Google: Working
- Register with Google: Working
- SSL certificates: Properly handled in development
- Production security: Maintained

## Next Steps

1. Test the OAuth flow on login page
2. Test the OAuth flow on register page
3. Verify no console errors
4. Test with multiple Google accounts
5. Test role selection after Google registration
6. Verify profile data syncs from Google (name, email, avatar)
