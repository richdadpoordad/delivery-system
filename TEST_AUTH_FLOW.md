# Berry Delivery - Authentication Flow Testing Guide

## ✅ System Status

**Backend:** http://localhost:4000 ✅ Running  
**Frontend:** http://localhost:3001 ✅ Running  
**Database:** Neon PostgreSQL ✅ Connected  

---

## 🧪 Test Scenarios

### **Test 1: Landing Page Access (PUBLIC)**
**Purpose:** Verify landing page is accessible without authentication

**Steps:**
1. Open browser in incognito/private mode
2. Navigate to `http://localhost:3001`
3. ✅ **Expected:** Landing page loads successfully
4. ✅ **Expected:** Hero section shows "Delicious Food Delivered Fast"
5. ✅ **Expected:** No dark mode toggle visible
6. ✅ **Expected:** Navigation shows "Log in" button

**Result:** `[ ] PASS  [ ] FAIL`

---

### **Test 2: Unauthenticated Dashboard Access**
**Purpose:** Verify protected routes redirect to login

**Steps:**
1. Without logging in, try to access:
   - `http://localhost:3001/dashboard/customer`
   - `http://localhost:3001/dashboard/vendor`
   - `http://localhost:3001/dashboard/admin`
2. ✅ **Expected:** Redirected to `/login?redirect=/dashboard/...`
3. ✅ **Expected:** Login page shows with return URL preserved

**Result:** `[ ] PASS  [ ] FAIL`

---

### **Test 3: New User Registration Flow**
**Purpose:** Complete new user registration from start to dashboard

**Steps:**

#### Step 3.1: Registration Page
1. Navigate to `http://localhost:3001`
2. Click "Get Started Free" button
3. ✅ **Expected:** Redirected to `/register`
4. ✅ **Expected:** Form shows:
   - Full Name field
   - Email field
   - Phone field (+251 prefix)
   - Password field with strength meter
   - Terms & Privacy checkbox
   - "Continue with Google" button

#### Step 3.2: Fill Registration Form
1. Enter test data:
   ```
   Full Name: Test User
   Email: testuser@example.com
   Phone: 911223344
   Password: StrongPass123!
   ```
2. Check "I agree to Terms & Privacy Policy"
3. ✅ **Expected:** Password strength shows "Strong" or "Very strong"
4. ✅ **Expected:** All validation checks pass
5. Click "Create Account & Continue"

#### Step 3.3: Email Verification
1. ✅ **Expected:** Redirected to `/verify-email?email=testuser@example.com`
2. ✅ **Expected:** Page shows "Enter the 6-digit code sent to your email"
3. **For testing:** Check backend console for OTP code
4. Enter 6-digit OTP code
5. Click "Verify Email"

#### Step 3.4: Role Selection
1. ✅ **Expected:** Redirected to `/select-role`
2. ✅ **Expected:** Shows 3 role cards:
   - 🛍️ Customer (Order food & groceries)
   - 🏪 Vendor (Sell products & manage shop)
   - 🚗 Driver (Deliver orders & earn money)
3. Select "Customer" role
4. Click "Continue to Dashboard"

#### Step 3.5: Dashboard Access
1. ✅ **Expected:** Redirected to `/dashboard/customer`
2. ✅ **Expected:** Customer dashboard loads
3. ✅ **Expected:** Sidebar shows customer navigation
4. ✅ **Expected:** Header shows user name
5. ✅ **Expected:** No dark mode toggle

**Result:** `[ ] PASS  [ ] FAIL`

---

### **Test 4: Existing User Login Flow**
**Purpose:** Test login with existing credentials

**Steps:**

#### Step 4.1: Login Page
1. Navigate to `http://localhost:3001/login`
2. ✅ **Expected:** Login page loads
3. ✅ **Expected:** Form shows email and password fields

#### Step 4.2: Login with Test Credentials
Use seed data credentials:

**Test as CUSTOMER:**
```
Email: buyer@berrydelivery.com
Password: Password123!
```

**Test as ADMIN:**
```
Email: admin@berrydelivery.com
Password: Password123!
```

**Test as VENDOR:**
```
Email: farmer@berrydelivery.com
Password: Password123!
```

**Test as DRIVER:**
```
Email: driver@berrydelivery.com
Password: Password123!
```

#### Step 4.3: Verify Dashboard Redirect
1. Click "Log in"
2. ✅ **Expected:** Redirected to role-specific dashboard
   - Customer → `/dashboard/customer`
   - Admin → `/dashboard/admin`
   - Vendor → `/dashboard/vendor`
   - Driver → `/dashboard/driver`
3. ✅ **Expected:** Dashboard loads with correct user data
4. ✅ **Expected:** Navigation matches user role

**Result for each role:**
- Customer: `[ ] PASS  [ ] FAIL`
- Admin: `[ ] PASS  [ ] FAIL`
- Vendor: `[ ] PASS  [ ] FAIL`
- Driver: `[ ] PASS  [ ] FAIL`

---

### **Test 5: Role-Based Access Control**
**Purpose:** Verify users cannot access wrong role dashboards

**Steps:**
1. Login as CUSTOMER (buyer@berrydelivery.com / Password123!)
2. Try to access:
   - `http://localhost:3001/dashboard/admin`
   - `http://localhost:3001/dashboard/vendor`
   - `http://localhost:3001/dashboard/driver`
3. ✅ **Expected:** Each attempt redirects to `/dashboard/customer`
4. ✅ **Expected:** No access to other role dashboards

**Result:** `[ ] PASS  [ ] FAIL`

---

### **Test 6: Session Persistence**
**Purpose:** Verify session persists across page reloads

**Steps:**
1. Login as any user
2. Refresh the page (F5)
3. ✅ **Expected:** Still logged in
4. ✅ **Expected:** Dashboard remains accessible
5. Close browser tab
6. Open new tab and navigate to dashboard
7. ✅ **Expected:** Still logged in (within 7-day session)

**Result:** `[ ] PASS  [ ] FAIL`

---

### **Test 7: Logout Flow**
**Purpose:** Verify logout clears session properly

**Steps:**
1. Login as any user
2. Click logout button in dashboard
3. ✅ **Expected:** Redirected to landing page (/)
4. Try to access `/dashboard/customer`
5. ✅ **Expected:** Redirected to `/login?redirect=/dashboard/customer`
6. Check browser console → Application → Cookies
7. ✅ **Expected:** No `access_token` or `auth_token` cookies

**Result:** `[ ] PASS  [ ] FAIL`

---

### **Test 8: Google OAuth Login**
**Purpose:** Test Google authentication flow

**Steps:**
1. Navigate to `/login`
2. Click "Continue with Google"
3. ✅ **Expected:** Redirected to Google login page
4. Login with Google account
5. ✅ **Expected:** Redirected to `/select-role` (new user)
   OR redirected to dashboard (existing user)
6. Complete flow based on user status

**Result:** `[ ] PASS  [ ] FAIL`

---

### **Test 9: JWT Token Security**
**Purpose:** Verify tokens are httpOnly and secure

**Steps:**
1. Login as any user
2. Open Browser DevTools → Console
3. Try to access token: `document.cookie`
4. ✅ **Expected:** Cannot see `access_token` or `auth_token` values
5. ✅ **Expected:** Cookies are httpOnly (shown in Application tab)
6. Check Network tab → Headers
7. ✅ **Expected:** Cookies sent automatically with requests

**Result:** `[ ] PASS  [ ] FAIL`

---

### **Test 10: Redirect After Login**
**Purpose:** Verify redirect parameter works correctly

**Steps:**
1. Without logging in, try to access:
   `http://localhost:3001/dashboard/customer/orders`
2. ✅ **Expected:** Redirected to `/login?redirect=/dashboard/customer/orders`
3. Login with customer credentials
4. ✅ **Expected:** After login, redirected to `/dashboard/customer/orders`
5. ✅ **Expected:** Lands on the originally requested page

**Result:** `[ ] PASS  [ ] FAIL`

---

### **Test 11: Invalid Credentials**
**Purpose:** Verify error handling for wrong password

**Steps:**
1. Navigate to `/login`
2. Enter:
   ```
   Email: buyer@berrydelivery.com
   Password: WrongPassword123
   ```
3. Click "Log in"
4. ✅ **Expected:** Error message: "Invalid email or password"
5. ✅ **Expected:** No redirect
6. ✅ **Expected:** Form remains filled (email preserved)

**Result:** `[ ] PASS  [ ] FAIL`

---

### **Test 12: Session Expiry**
**Purpose:** Verify expired token redirects to login

**Steps:**
1. Manually expire token in backend (set JWT_EXPIRES_IN=1s temporarily)
2. Login and wait 2 seconds
3. Try to access any dashboard page
4. ✅ **Expected:** Redirected to `/login`
5. ✅ **Expected:** Session cleared

**Result:** `[ ] PASS  [ ] FAIL`

---

## 📝 **Test Results Summary**

| Test # | Test Name | Status | Notes |
|--------|-----------|--------|-------|
| 1 | Landing Page Access | ⬜ | |
| 2 | Unauthenticated Dashboard Access | ⬜ | |
| 3 | New User Registration Flow | ⬜ | |
| 4 | Existing User Login Flow | ⬜ | |
| 5 | Role-Based Access Control | ⬜ | |
| 6 | Session Persistence | ⬜ | |
| 7 | Logout Flow | ⬜ | |
| 8 | Google OAuth Login | ⬜ | |
| 9 | JWT Token Security | ⬜ | |
| 10 | Redirect After Login | ⬜ | |
| 11 | Invalid Credentials | ⬜ | |
| 12 | Session Expiry | ⬜ | |

**Legend:** ⬜ Not Tested | ✅ PASS | ❌ FAIL

---

## 🔍 **Quick Test Commands**

### Test Backend Health:
```bash
curl http://localhost:4000/api/health
```

### Test Login API:
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "buyer@berrydelivery.com",
    "password": "Password123!"
  }'
```

### Test Protected Route:
```bash
curl http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🐛 **Common Issues & Solutions**

### Issue 1: "Cannot access dashboard"
**Solution:** Clear browser cookies and localStorage, then login again

### Issue 2: "JWT token expired"
**Solution:** Logout and login again to get new token

### Issue 3: "Redirected to wrong dashboard"
**Solution:** Check user role in database, verify middleware logic

### Issue 4: "OTP not received"
**Solution:** Check backend console for preview OTP (dev mode)

### Issue 5: "Google OAuth fails"
**Solution:** Verify GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env

---

## ✅ **Testing Complete!**

**Date:** _______________  
**Tester:** _______________  
**Overall Status:** ⬜ PASS | ⬜ FAIL  
**Notes:** _______________________________________________
