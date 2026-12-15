# Test Google OAuth - Quick Guide

## Prerequisites
✅ Backend server running on `http://localhost:4000`
✅ Frontend server running on `http://localhost:3001`
✅ Google OAuth credentials configured in `.env`

## Test 1: Login with Google

### Steps:
1. Open browser to `http://localhost:3001/login`
2. Click the **"Continue with Google"** button
3. You should see Google's account selection page
4. Select a Google account
5. Grant permissions if prompted
6. You should be redirected back to the app

### Expected Results:
✅ No SSL certificate errors in console
✅ Successfully redirected to dashboard
✅ User logged in with Google account
✅ User name and email from Google displayed in profile
✅ Google profile picture synced as avatar

### What to Check in Console:
- **Frontend**: No "unable to verify the first certificate" errors
- **Backend**: Should show:
  ```
  [Google OAuth] Token exchange successful
  [Google OAuth] UserInfo fetched successfully
  ```

## Test 2: Register with Google

### Steps:
1. Open browser to `http://localhost:3001/register`
2. Click the **"Continue with Google"** button
3. Select a Google account (use different email than Test 1)
4. Grant permissions if prompted
5. You should see the role selection page

### Expected Results:
✅ No SSL certificate errors
✅ Redirected to role selection page
✅ Can select role: Customer, Driver, or Vendor
✅ After selecting role, redirected to appropriate dashboard

### Role Selection Flow:
- **Customer**: → Customer dashboard
- **Driver**: → Driver dashboard (may need to complete profile)
- **Vendor**: → Vendor dashboard (may need to complete profile)

## Test 3: Google OAuth with Existing Email

### Steps:
1. Register a user manually with email/password
2. Try to login with Google using the same email
3. Should recognize existing user and log in

### Expected Results:
✅ No duplicate user created
✅ Successfully logs in existing user
✅ Profile picture updated from Google

## Common Issues & Solutions

### Issue: "Invalid redirect_uri"
**Solution**: Check Google Cloud Console OAuth settings
- Authorized redirect URIs should include:
  - `http://localhost:3001/api/auth/google-callback`
  - `http://localhost:4000/api/auth/google/callback`

### Issue: "Google OAuth is not configured"
**Solution**: Check `.env` file has valid credentials:
```env
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
```

### Issue: Still getting SSL errors
**Solution**: 
1. Stop backend: `Ctrl+C`
2. Restart with secure flag: `npm run dev:secure`
3. Try OAuth flow again

### Issue: OAuth state expired
**Solution**: 
- State tokens expire after 10 minutes
- Clear browser cookies for localhost
- Try the OAuth flow again from the start

## Browser Console Commands

### Check Current User:
```javascript
// In browser console
fetch('http://localhost:4000/api/auth/me', {
  credentials: 'include'
})
  .then(r => r.json())
  .then(console.log);
```

### Check Cookies:
```javascript
// In browser console
document.cookie;
```

## Success Indicators

### Frontend (Browser):
- ✅ No console errors
- ✅ User redirected successfully
- ✅ User data displayed correctly
- ✅ Auth cookies set (access_token, refresh_token)

### Backend (Terminal):
- ✅ No "unable to verify the first certificate" errors
- ✅ Shows successful OAuth flow logs
- ✅ User created/updated in database
- ✅ Tokens generated successfully

## Test Matrix

| Test Case | Expected Result | Status |
|-----------|----------------|---------|
| Login with Google (new user) | Creates user, logs in | ⏳ To test |
| Login with Google (existing user) | Logs in existing user | ⏳ To test |
| Register with Google | Shows role selection | ⏳ To test |
| Select Customer role | → Customer dashboard | ⏳ To test |
| Select Driver role | → Driver dashboard | ⏳ To test |
| Select Vendor role | → Vendor dashboard | ⏳ To test |
| Google OAuth on mobile view | Works responsively | ⏳ To test |
| Multiple Google accounts | Each works independently | ⏳ To test |

## After Testing

Once all tests pass, mark them as ✅ in the table above.

If any issues occur:
1. Check browser console for errors
2. Check backend terminal for error logs
3. Verify `.env` configuration
4. Ensure both servers are running
5. Clear browser cache/cookies and retry

## Production Deployment Notes

Before deploying to production:

1. **Update redirect URIs** in Google Cloud Console:
   - Add production frontend URL
   - Add production backend URL

2. **Environment variables**:
   - Set `NODE_ENV=production`
   - SSL verification will be enabled automatically

3. **Security**:
   - SSL certificate verification is enabled in production
   - No `rejectUnauthorized: false` in production
   - Tokens properly secured with httpOnly cookies

4. **Monitoring**:
   - Monitor OAuth success/failure rates
   - Set up alerts for SSL certificate issues
   - Track user registration sources (Google vs email)
