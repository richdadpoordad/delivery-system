# Berry Delivery - Professional Authentication System

## Overview

The Berry Delivery authentication system uses a **hybrid approach** combining:
- **JWT tokens** (access + refresh) for stateless authentication
- **HttpOnly cookies** for secure token storage
- **SessionStorage cache** for instant page loads
- **Automatic token refresh** for seamless user experience

## Architecture

### Primary Context: SessionContext ✅

**Location:** `frontend/src/context/SessionContext.tsx`

**Features:**
- ✅ Automatic session checking on mount
- ✅ Silent token refresh on 401 errors
- ✅ SessionStorage caching for instant loads
- ✅ Clean error handling (no console spam)
- ✅ Graceful degradation when backend is offline

**Usage:**
```typescript
import { useSession } from '@/context/SessionContext';

function MyComponent() {
  const { user, isLoading, isAuthenticated, logout, checkSession } = useSession();
  
  if (isLoading) return <LoadingSpinner />;
  if (!isAuthenticated) return <Login />;
  
  return <div>Welcome {user.name}!</div>;
}
```

### Legacy Context: AuthContext (Compatibility Layer)

**Location:** `frontend/src/context/AuthContext.tsx`

**Purpose:** Backward compatibility for pages using `useAuth()`

**Implementation:** Internally delegates to SessionContext (no duplicate API calls)

**Usage:**
```typescript
import { useAuth } from '@/context/AuthContext';

function LegacyComponent() {
  const { user, isLoading, logout } = useAuth();
  // Works identically to useSession()
}
```

**Migration:** New code should use `useSession()` instead of `useAuth()`

## Authentication Flow

### 1. Email/Password Registration

```
User submits registration form
  ↓
POST /api/auth/register
  ↓
Backend creates user account
  ↓
Backend sends OTP email (6 digits)
  ↓
Backend returns JWT tokens
  ↓
Frontend stores tokens in cookies
  ↓
Redirect to /verify-email
  ↓
User enters OTP
  ↓
POST /api/auth/verify-email
  ↓
Email verified, redirect to /select-role
  ↓
User selects role (Customer/Driver/Vendor)
  ↓
POST /api/auth/select-role
  ↓
Redirect to dashboard based on role
```

### 2. Google OAuth Registration/Login

```
User clicks "Continue with Google"
  ↓
GET /api/auth/google?type=register
  ↓
Backend returns Google OAuth URL
  ↓
Redirect to Google sign-in page
  ↓
User authorizes app
  ↓
Google redirects to /api/auth/google-callback
  ↓
Frontend API route exchanges code with backend
  ↓
Backend fetches user profile from Google
  ↓
Backend creates/logs in user
  ↓
Backend returns JWT tokens
  ↓
Frontend stores tokens in cookies
  ↓
Redirect to dashboard (or /select-role if new user)
```

### 3. Email/Password Login

```
User submits login form
  ↓
POST /api/auth/login
  ↓
Backend validates credentials
  ↓
Backend returns JWT tokens
  ↓
Frontend stores tokens in cookies
  ↓
Redirect to dashboard based on role
```

### 4. Session Persistence

```
User refreshes page
  ↓
SessionContext checks mount
  ↓
Checks sessionStorage cache (instant)
  ↓
GET /api/auth/me (verify session)
  ↓
If 200 OK: Update cache, user stays logged in
  ↓
If 401: Attempt token refresh
  ↓
POST /api/auth/refresh
  ↓
If success: New tokens, session restored
  ↓
If fail: Clear cache, redirect to login
```

### 5. Logout

```
User clicks logout
  ↓
POST /api/auth/logout
  ↓
Backend revokes refresh token (database)
  ↓
Frontend clears all storage:
  - sessionStorage
  - localStorage
  - cookies (via backend)
  ↓
Redirect to /login
```

## Token Management

### Access Token (JWT)
- **Lifetime:** 24 hours
- **Storage:** HttpOnly cookie
- **Purpose:** Authenticate API requests
- **Payload:**
  ```json
  {
    "sub": "user_id",
    "role": "CUSTOMER",
    "email": "user@example.com",
    "name": "User Name",
    "exp": 1234567890,
    "iss": "berry-delivery",
    "aud": "berry-delivery-api",
    "jti": "unique-token-id"
  }
  ```

### Refresh Token (JWT)
- **Lifetime:** 30 days
- **Storage:** HttpOnly cookie + Database
- **Purpose:** Issue new access tokens
- **Rotation:** Old token revoked when new one issued
- **Tracking:** Database tracks `revokedAt` and `replacedBy`

### Token Refresh Strategy

**Automatic Refresh:**
- Triggered on 401 responses
- Transparent to user (no page reload)
- Falls back to login if refresh fails

**Manual Refresh:**
```typescript
const { checkSession } = useSession();
await checkSession(); // Force session check and refresh if needed
```

## Error Handling

### Professional Error Handling (No Console Spam)

**401 Unauthorized:**
- ✅ Expected when not logged in
- ✅ Silently attempt token refresh
- ✅ Only log if refresh also fails

**403 Forbidden:**
- ⚠️ User lacks required permissions
- Show user-friendly error message

**503 Service Unavailable:**
- ⚠️ Backend or database down
- Keep cached user data
- Show "working offline" indicator

**Network Errors:**
- ⚠️ Backend not reachable
- Keep cached user data
- Silently fail (no console errors)

### Error Logging Policy

**DO NOT LOG:**
- ✅ 401 errors (expected when not logged in)
- ✅ Network errors when backend is starting
- ✅ Failed refresh attempts (normal after logout)

**DO LOG:**
- ⚠️ Unexpected 500 errors
- ⚠️ Authentication bugs (tokens present but invalid)
- ⚠️ Security issues (CSRF, XSS attempts)

## Security Features

### CSRF Protection
- SameSite cookies (Lax in dev, Strict in production)
- State parameter in OAuth flow (HMAC-signed)
- Origin validation on backend

### XSS Protection
- HttpOnly cookies (no JavaScript access)
- Content Security Policy headers
- Sanitized user input

### Token Rotation
- Refresh tokens rotated on use
- Old tokens tracked and revoked
- Prevents token reuse attacks

### Rate Limiting
- Login: 5 attempts per 15 minutes
- OTP: 3 attempts per 10 minutes
- Refresh: 10 attempts per minute

### Password Security
- Bcrypt hashing (12 salt rounds)
- Minimum 8 characters
- Requires mix of uppercase, lowercase, number

## Caching Strategy

### SessionStorage Cache
```typescript
{
  "user_cache": {
    "id": "usr_...",
    "email": "user@example.com",
    "name": "User Name",
    "role": "customer",
    "avatarUrl": "https://...",
    // ... other user data
  }
}
```

**Benefits:**
- ✅ Instant page loads (no loading spinner)
- ✅ Works offline (read-only)
- ✅ Persists during session
- ✅ Cleared on logout

**Invalidation:**
- On logout
- On session check failure
- On role change
- On profile update

### localStorage (Legacy)
Used only for token storage in older flows. Being phased out in favor of HttpOnly cookies.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register with email/password
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/logout` - Logout (revoke tokens)
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh access token

### Email Verification
- `POST /api/auth/verify-email` - Verify email with OTP
- `POST /api/auth/resend-otp` - Resend verification OTP

### OAuth
- `GET /api/auth/google?type=login|register` - Initiate Google OAuth
- `POST /api/auth/google-callback` - Handle Google OAuth callback

### Role Selection
- `POST /api/auth/select-role` - Select user role after registration

### Password Reset
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/verify-reset-otp` - Verify reset OTP
- `POST /api/auth/reset-password` - Set new password

## Protected Routes

### Implementation
```typescript
// Using SessionContext
import { useSession } from '@/context/SessionContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

function ProtectedPage() {
  const { isAuthenticated, isLoading } = useSession();
  const router = useRouter();
  
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);
  
  if (isLoading) return <LoadingSpinner />;
  if (!isAuthenticated) return null;
  
  return <Dashboard />;
}
```

### Role-Based Access
```typescript
function AdminOnlyPage() {
  const { user, isAuthenticated } = useSession();
  
  if (!isAuthenticated || user?.role !== 'admin') {
    return <div>Access Denied</div>;
  }
  
  return <AdminDashboard />;
}
```

## Console Output (Professional)

### Development Mode
```
✅ Clean console
✅ Only critical errors logged
✅ No spam from auth checks
```

**Expected Console:**
```
Download the React DevTools for a better development experience: https://reactjs.org/link/react-devtools
```

**That's it!** No auth-related console messages unless there's a real error.

### Production Mode
```
✅ Zero console output
✅ Errors sent to logging service
✅ User-friendly error messages only
```

## Testing

### Test Accounts
```bash
# Admin
Email: melesemuche70@gmail.com
Password: Mele@1234

# Customer
Email: customer@berrydelivery.com
Password: Password123!

# Driver
Email: driver@berrydelivery.com
Password: Password123!

# Vendor
Email: farmer@berrydelivery.com
Password: Password123!
```

### Test OTP (Development)
When `NODE_ENV=development`, backend accepts any 6-digit OTP.

### Test Google OAuth
Use any Google account. Backend creates user automatically.

## Migration Guide

### From AuthContext to SessionContext

**Before:**
```typescript
import { useAuth } from '@/context/AuthContext';

function MyComponent() {
  const { user, logout } = useAuth();
  // ...
}
```

**After:**
```typescript
import { useSession } from '@/context/SessionContext';

function MyComponent() {
  const { user, logout } = useSession();
  // ...
}
```

**Benefits:**
- ✅ Faster (cached data)
- ✅ Cleaner (no console spam)
- ✅ Modern (uses latest React patterns)

## Troubleshooting

### "401 Unauthorized" in console
✅ **This is normal!** It means you're not logged in. The system handles it gracefully.

### "Session check failed"
⚠️ **This is NOT normal.** Check:
1. Backend is running
2. Database is connected
3. `.env` has correct API URL

### Infinite auth requests
⚠️ Check you're not using both `useAuth()` and `useSession()` in the same component.

### User not persisting on reload
⚠️ Check:
1. Cookies are enabled in browser
2. Backend is sending HttpOnly cookies
3. CORS is configured correctly

## Best Practices

### DO ✅
- Use `useSession()` for new code
- Handle loading states
- Show user-friendly error messages
- Clear cache on logout
- Validate on backend, not just frontend

### DON'T ❌
- Don't store tokens in localStorage (use cookies)
- Don't log 401 errors (they're expected)
- Don't use both auth contexts in same component
- Don't skip backend validation
- Don't expose sensitive data in JWT payload

## Performance

### Metrics
- **First Load:** <100ms (cached user)
- **Session Check:** <50ms (network)
- **Token Refresh:** <100ms
- **Logout:** <50ms

### Optimization
- ✅ SessionStorage caching
- ✅ Debounced session checks
- ✅ Lazy token refresh
- ✅ Minimal API calls

## Security Checklist

- [x] HttpOnly cookies for tokens
- [x] CSRF protection with SameSite
- [x] XSS protection with CSP
- [x] Rate limiting on auth endpoints
- [x] Bcrypt password hashing (12 rounds)
- [x] JWT token rotation
- [x] Secure token storage (database)
- [x] Token revocation on logout
- [x] OAuth state parameter validation
- [x] CORS whitelist (not wildcard)
- [x] Input validation and sanitization
- [x] Email verification required
- [x] Role-based access control

## Roadmap

### Completed ✅
- [x] Email/password auth
- [x] Google OAuth
- [x] Email verification (OTP)
- [x] Password reset
- [x] Role selection
- [x] Token refresh
- [x] Session persistence
- [x] Professional error handling
- [x] CORS fix
- [x] Single auth context (backward compatible)

### Planned 🚀
- [ ] Two-factor authentication (2FA)
- [ ] Social login (Facebook, Apple)
- [ ] Magic link login (passwordless)
- [ ] Session management dashboard
- [ ] Active sessions list
- [ ] Logout from all devices
- [ ] Security event logging
- [ ] Suspicious activity alerts

## Support

For issues or questions:
1. Check this documentation
2. Run diagnostics: `.\diagnose-cors.ps1`
3. Check backend logs
4. Review `CORS_FIX_COMPLETE.md`
5. Review `GOOGLE_OAUTH_DEBUG.md`

---

**Last Updated:** November 4, 2026  
**Version:** 2.0  
**Status:** Production Ready ✅
