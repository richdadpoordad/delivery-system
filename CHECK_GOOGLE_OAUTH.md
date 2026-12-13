# ✅ Google OAuth Setup Verification

## Current Status: ⚠️ NOT CONFIGURED

Your `.env` file currently has placeholder values:
```
GOOGLE_CLIENT_ID="your-google-client-id-here"
GOOGLE_CLIENT_SECRET="your-google-client-secret-here"
```

This is why you're getting: **"Error 401: invalid_client"**

---

## 🎯 TO FIX THIS ERROR:

### STEP 1: Get Google OAuth Credentials (10 minutes)

1. **Open Google Cloud Console:**
   👉 https://console.cloud.google.com/apis/credentials

2. **Follow the step-by-step guide I created:**
   - See the artifact above: "FIX: Error 401 invalid_client - Google OAuth Setup"
   - Follow Steps 1-6 exactly
   
3. **You will get two values:**
   - Client ID (long string ending in `.apps.googleusercontent.com`)
   - Client Secret (starts with `GOCSPX-`)

---

### STEP 2: Update .env File

**Open:** `berry-delivery/.env`

**Find these lines:**
```env
GOOGLE_CLIENT_ID="your-google-client-id-here"
GOOGLE_CLIENT_SECRET="your-google-client-secret-here"
```

**Replace with YOUR actual values:**
```env
GOOGLE_CLIENT_ID="paste-your-actual-client-id-here"
GOOGLE_CLIENT_SECRET="paste-your-actual-secret-here"
```

**Save the file!**

---

### STEP 3: Restart Backend

**In terminal where backend is running:**

```bash
# Stop (press Ctrl+C)
# Then restart:
cd backend
npm run dev
```

**Wait until you see:**
```
🚀 Berry Delivery API running on http://localhost:4000
```

---

### STEP 4: Test

**Go to:** http://localhost:3001/login

**Click:** "Continue with Google"

**Expected:** Redirects to Google sign-in page (NO ERROR)

---

## 🔍 How to Verify It's Fixed

### ✅ Before Backend Restart:

Open terminal and run:
```bash
# From project root
cat .env | grep GOOGLE_CLIENT_ID
```

**Should show:** Your actual Client ID, NOT "your-google-client-id-here"

### ✅ After Backend Restart:

Check backend logs for any Google OAuth errors.

**Good log:**
```
✅ Neon PostgreSQL database connected
🚀 Berry Delivery API running on http://localhost:4000
```

**Bad log (if credentials wrong):**
```
❌ Invalid Google Client ID
```

---

## 📋 Quick Checklist

- [ ] Went to https://console.cloud.google.com/apis/credentials
- [ ] Created OAuth 2.0 Client ID
- [ ] Added redirect URI: `http://localhost:3001/api/auth/google-callback`
- [ ] Copied Client ID
- [ ] Copied Client Secret
- [ ] Opened `.env` file
- [ ] Pasted Client ID (replaced placeholder)
- [ ] Pasted Client Secret (replaced placeholder)
- [ ] Saved `.env` file
- [ ] Restarted backend (Ctrl+C then npm run dev)
- [ ] Tested login page - clicked "Continue with Google"
- [ ] No more "Error 401: invalid_client"

---

## 🆘 Still Getting Error After Following Steps?

### Check #1: Are the values actually in .env?
```bash
# Run from project root:
cat .env | grep GOOGLE_CLIENT_ID
cat .env | grep GOOGLE_CLIENT_SECRET
```

Should show real values, not placeholders.

### Check #2: Did backend restart?
Backend MUST restart to load new .env values.
- Stop with Ctrl+C
- Start with `cd backend && npm run dev`

### Check #3: Are there extra quotes or spaces?
`.env` should look like:
```env
GOOGLE_CLIENT_ID="123456...apps.googleusercontent.com"
```

NOT like:
```env
GOOGLE_CLIENT_ID=""123456...apps.googleusercontent.com""  ❌ WRONG
GOOGLE_CLIENT_ID=" 123456...apps.googleusercontent.com"  ❌ WRONG (space)
```

---

## 🎉 Once Fixed, You Can:

✅ Register with Google (no password needed)
✅ Login with Google (instant access)
✅ Auto-fill name and email from Google
✅ Use Google profile picture

---

**Follow the guide in the artifact above to get your credentials!** 🚀
