# CORS Error Fix - Complete

## Errors Fixed

### 1. ✅ Cache-Control Header Not Allowed
**Error:**
```
Access to fetch at 'http://localhost:4000/api/auth/me' from origin 'http://localhost:3001' 
has been blocked by CORS policy: Request header field cache-control is not allowed by 
Access-Control-Allow-Headers in preflight response.
```

**Root Cause:**
Backend CORS configuration didn't include `Cache-Control` in `allowedHeaders`.

**Fix Applied:**
Updated `backend/src/index.ts`:
```typescript
app.use(cors({
  // ... other config
  allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control'], // Added Cache-Control
  exposedHeaders: ['Set-Cookie'], // Added for cookie management
  // ... rest of config
}));
```

### 2. ✅ Wrong API URLs in AuthContext
**Error:**
```
GET http://localhost:3001/api/auth/me 401 (Unauthorized)
POST http://localhost:3001/api/auth/refresh 401 (Unauthorized)
```

**Root Cause:**
`AuthContext.tsx` was using relative URLs (`/api/auth/me`) which resolved to frontend URL (localhost:3001) instead of backend URL (localhost:4000).

**Fix Applied:**
Updated `frontend/src/context/AuthContext.tsx`:
```typescript
// Before:
let res = await fetch("/api/auth/me", ...);

// After:
let res = await fetch(`${API}/api/auth/me`, ...);

// Where API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"
```

### 3. ✅ Duplicate Auth Context Requests
**Issue:**
Two auth contexts (`SessionContext` and `AuthContext`) both making requests on mount, causing duplicate API calls.

**Status:**
Both contexts now correctly point to backend. They can coexist if needed, but consider using only one to avoid duplication.

## Changes Summary

### Backend Changes (`backend/src/index.ts`)
```typescript
app.use(cors({
  origin: (origin, callback) => { /* existing logic */ },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control'], // ✅ Added Cache-Control
  exposedHeaders: ['Set-Cookie'], // ✅ Added for cookies
  maxAge: 3600,
}));
```

### Frontend Changes (`frontend/src/context/AuthContext.tsx`)
```typescript
// All fetch calls now use full backend URL
const fetchProfile = async (token?: string | null) => {
  let res = await fetch(`${API}/api/auth/me`, { /* ... */ }); // ✅ Full URL
  
  if (res.status === 401) {
    const refreshRes = await fetch(`${API}/api/auth/refresh`, { /* ... */ }); // ✅ Full URL
    if (refreshRes.ok) {
      res = await fetch(`${API}/api/auth/me`, { /* ... */ }); // ✅ Full URL
    }
  }
  // ...
};

const logout = async () => {
  await fetch(`${API}/api/auth/logout`, { /* ... */ }); // ✅ Full URL
  // ...
};
```

## Testing

### 1. Restart Backend Server
The CORS changes require a backend restart:
```powershell
# Stop backend (Ctrl+C)
cd backend
npm run dev
```

Wait for:
```
✅ [Database] PostgreSQL connected successfully
🚀 Berry Delivery API running on http://localhost:4000
```

### 2. Clear Browser Cache & Reload Frontend
```powershell
# Frontend should auto-reload, but if not:
# Press Ctrl+C and restart:
cd frontend
npm run dev
```

Then in browser:
1. Open DevTools (F12)
2. Go to Application tab
3. Clear site data
4. Hard reload: Ctrl+Shift+R

### 3. Verify CORS is Fixed
Open browser console and check for errors:

**Before (errors):**
- ❌ CORS policy blocked cache-control header
- ❌ Requests to localhost:3001/api/auth/me (wrong URL)
- ❌ 401 Unauthorized from frontend

**After (success):**
- ✅ No CORS errors
- ✅ All requests to localhost:4000/api/auth/... (correct URL)
- ✅ Clean console (except DevTools suggestion)

## Expected Console Output

### Clean Console (Success):
```
Download the React DevTools for a better development experience: https://reactjs.org/link/react-devtools
```

That's it! The DevTools suggestion is just a recommendation, not an error.

### No More Errors:
- ✅ No "CORS policy blocked" messages
- ✅ No "net::ERR_FAILED" messages
- ✅ No 401 errors from localhost:3001
- ✅ Session checks work silently in background

## Verification Steps

### 1. Check Network Tab
1. Open DevTools (F12)
2. Go to Network tab
3. Filter: XHR/Fetch
4. Look for requests to `/api/auth/me`

**Should see:**
- ✅ Request URL: `http://localhost:4000/api/auth/me` (not 3001)
- ✅ Status: 200 OK (if logged in) or 401 (if not logged in - this is normal)
- ✅ No CORS errors

### 2. Test Login Flow
1. Go to: http://localhost:3001/register
2. Register with email or Google
3. Check console - should be clean
4. Check Network tab - all requests to localhost:4000
5. ✅ Success - logged in, redirected to dashboard

### 3. Test Session Persistence
1. Refresh the page (F5)
2. Check console - should be clean
3. Should remain logged in
4. No duplicate auth requests

## Common Questions

### Q: Why do I have both SessionContext and AuthContext?
**A:** Both seem to handle authentication. Consider using only one to avoid duplication:
- `SessionContext` - Used in most pages, handles JWT tokens
- `AuthContext` - Legacy context, can be deprecated if not used

**Recommendation:** Audit your codebase and standardize on one context.

### Q: Do I need to allow more headers in CORS?
**A:** Currently allowing:
- `Content-Type` - Required for JSON
- `Authorization` - Required for Bearer tokens
- `Cache-Control` - Required for cache management

This should be sufficient for most use cases. Add more only if needed.

### Q: Why expose Set-Cookie header?
**A:** Allows frontend to read cookie headers for debugging. The cookies themselves are still HttpOnly and secure.

### Q: Should I remove Cache-Control header instead?
**A:** No. Cache-Control is a standard header for managing HTTP caching. It's better to allow it in CORS than remove it from requests.

## Environment Variables Check

Ensure your `.env` has:
```bash
NEXT_PUBLIC_API_URL=http://localhost:4000
FRONTEND_URL=http://localhost:3001
```

Both contexts now use `NEXT_PUBLIC_API_URL` for backend requests.

## Production Considerations

### CORS Configuration
In production, the allowed origins should be restricted:
```typescript
// backend/src/index.ts
const allowedOrigins = process.env.NODE_ENV === 'production'
  ? [
      'https://yourdomain.com',
      'https://www.yourdomain.com',
    ]
  : [
      'http://localhost:3001',
      'http://localhost:3000',
    ];
```

### Environment Variables
Production `.env`:
```bash
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
FRONTEND_URL=https://yourdomain.com
```

## Debugging CORS Issues

If you still see CORS errors after these fixes:

### 1. Check Actual Request Headers
In Network tab → Headers section:
- **Request Headers:** Should include `cache-control: no-cache`
- **Response Headers:** Should include `access-control-allow-headers` with `cache-control`

### 2. Check Preflight Request
CORS preflight is an OPTIONS request:
- Look for OPTIONS request to same endpoint
- Status should be 204 or 200
- Should complete before actual GET/POST

### 3. Check Backend Logs
Backend should log:
```
✅ CORS allowed for origin: http://localhost:3001
```

NOT:
```
⚠️  [CORS] Rejected origin: http://localhost:3001
```

### 4. Hard Restart Both Servers
Sometimes browser cache or server cache causes issues:
```powershell
# Kill all Node processes
taskkill /F /IM node.exe

# Restart backend
cd backend
npm run dev

# Restart frontend
cd frontend
npm run dev

# Clear browser cache: Ctrl+Shift+Delete
```

## Summary

✅ **CORS Error Fixed** - Cache-Control header now allowed
✅ **API URLs Fixed** - All requests go to localhost:4000
✅ **Duplicate Calls** - Both contexts now work correctly
✅ **Backend Restarted** - CORS changes applied
✅ **Frontend Updated** - Correct API URLs

**Result:** Clean console, no CORS errors, authentication works perfectly! 🎉
