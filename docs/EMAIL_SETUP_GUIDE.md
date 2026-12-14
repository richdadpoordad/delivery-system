# 📧 Email OTP Setup Guide

## ⚠️ Current Issue

Your email OTP isn't being sent because of configuration issues. Here's how to fix it:

---

## 🔧 Option 1: Gmail SMTP (Recommended for Development)

### Step 1: Enable 2-Factor Authentication

1. Go to your Google Account: https://myaccount.google.com/
2. Click "Security" (left sidebar)
3. Enable "2-Step Verification" if not already enabled

### Step 2: Generate App Password

1. Go to: https://myaccount.google.com/apppasswords
2. Select:
   - **App:** Mail
   - **Device:** Other (Custom name) → Type "Berry Delivery"
3. Click "Generate"
4. **Copy the 16-character password** (format: `xxxx xxxx xxxx xxxx`)

### Step 3: Update .env File

```bash
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="melesemuche571@gmail.com"
EMAIL_PASSWORD="YOUR_16_CHAR_APP_PASSWORD_HERE"  # Paste generated app password
EMAIL_FROM="Berry Delivery <melesemuche571@gmail.com>"
```

**Important:**
- Remove spaces from the app password: `xxxx xxxx xxxx xxxx` → `xxxxxxxxxxxxxxxx`
- Port must be `587` (not 2525, 465, or 25)
- Don't use your regular Gmail password

---

## 🔧 Option 2: Brevo API (Recommended for Production)

You already have a Brevo API key configured! Just activate it:

### Step 1: Verify Brevo Account

1. Go to: https://app.brevo.com/
2. Login with your account
3. Verify your sender email: `melesemuche571@gmail.com`

### Step 2: Update .env File

```bash
# Keep Gmail as backup
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="melesemuche571@gmail.com"
EMAIL_PASSWORD="YOUR_APP_PASSWORD"
EMAIL_FROM="Berry Delivery <melesemuche571@gmail.com>"

# Primary: Brevo API (more reliable)
BREVO_API_KEY="YOUR_BREVO_API_KEY_HERE"
```

**Benefits of Brevo:**
- ✅ No SMTP port issues
- ✅ Higher deliverability
- ✅ 300 emails/day free
- ✅ HTTPS API (port 443)
- ✅ No firewall blocking

---

## 🔧 Option 3: Resend API (Best for Production)

### Step 1: Sign Up

1. Go to: https://resend.com/
2. Sign up for free account
3. Verify your email
4. Add your domain (optional) or use `onboarding@resend.dev`

### Step 2: Get API Key

1. Go to: https://resend.com/api-keys
2. Click "Create API Key"
3. Copy the key (starts with `re_`)

### Step 3: Update .env File

```bash
# Add to .env
RESEND_API_KEY="re_YourActualKeyHere"

# Keep others as backup
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="melesemuche571@gmail.com"
EMAIL_PASSWORD="YOUR_APP_PASSWORD"
EMAIL_FROM="Berry Delivery <melesemuche571@gmail.com>"
```

---

## 🧪 Testing Email Delivery

### Test 1: Check Backend Logs

After registration, look for:

```
✅ Email sent via Brevo HTTPS API to user@example.com
```

Or:

```
✅ Email sent to user@example.com (MessageID: <xxx>) from "Berry Delivery <...>"
```

### Test 2: Check for Errors

If you see:

```
❌ Failed to send email via SMTP to user@example.com: Connection timeout
```

**Solutions:**
1. Check EMAIL_PORT is `587` (not 2525)
2. Ensure EMAIL_PASSWORD is App Password (not regular password)
3. Enable Brevo API as fallback

### Test 3: Spam Folder

Check the recipient's spam/junk folder - emails might be there.

---

## 🔄 Email Service Priority

Your backend tries these methods in order:

```
1. Resend API (if RESEND_API_KEY is set)
   ↓ (if fails or not configured)
2. Brevo API (if BREVO_API_KEY is set)
   ↓ (if fails or not configured)
3. Gmail SMTP Port 587
   ↓ (if fails)
4. Gmail SMTP Port 465 (automatic fallback)
   ↓ (if all fail)
5. Console fallback (OTP shown in backend logs)
```

---

## ⚡ Quick Fix (Using Brevo)

Since you already have `BREVO_API_KEY` configured, just verify the sender email:

1. Go to: https://app.brevo.com/settings/senders
2. Add sender: `melesemuche571@gmail.com`
3. Verify via email link
4. Restart backend: `npm run dev`
5. Test registration

**OTPs will be sent via Brevo API (no SMTP port issues)!**

---

## 📊 Current Configuration Status

### ✅ What You Have

```
✅ BREVO_API_KEY configured
✅ EMAIL_USER set
✅ EMAIL_FROM set
✅ Gmail account ready
```

### ❌ What Needs Fixing

```
❌ EMAIL_PORT: 2525 → Should be 587
❌ EMAIL_PASSWORD: Regular password → Need App Password
⚠️ BREVO sender not verified (probably)
```

---

## 🚀 Recommended Solution

**Use Brevo API + Gmail SMTP as backup:**

1. **Verify sender in Brevo** (5 minutes)
   - Login to Brevo
   - Add and verify `melesemuche571@gmail.com`

2. **Generate Gmail App Password** (3 minutes)
   - https://myaccount.google.com/apppasswords
   - Copy 16-character password

3. **Update .env**
   ```bash
   EMAIL_PORT="587"
   EMAIL_PASSWORD="your-16-char-app-password"
   ```

4. **Restart backend**
   ```bash
   cd backend
   npm run dev
   ```

5. **Test** - Register new user, check email

---

## 🐛 Troubleshooting

### "Connection timeout" Error

**Cause:** Wrong port or firewall blocking

**Fix:**
```bash
EMAIL_PORT="587"  # Not 2525, 465, or 25
```

### "Authentication failed" Error

**Cause:** Regular Gmail password used instead of App Password

**Fix:**
1. Generate App Password: https://myaccount.google.com/apppasswords
2. Update EMAIL_PASSWORD with the 16-character code

### "Greeting never received" Error

**Cause:** Gmail blocking server connections

**Fix:** Use Brevo API instead (HTTPS, no SMTP issues)

### OTP Shows in Console Instead

**This is the fallback!** When all email methods fail, OTP is printed to backend logs so development can continue.

**To fix:** Configure any of the email methods above properly.

---

## ✅ Success Indicators

When working correctly, you'll see:

**Backend Logs:**
```
[EmailService] Configured Nodemailer via smtp.gmail.com:587
✅ Email sent via Brevo HTTPS API to user@example.com
```

**User receives:**
```
Subject: Verify Your Email - Berry Delivery
Content: 6-digit OTP code with Berry branding
```

**No console OTP shown** (unless all methods failed)

---

## 📞 Still Not Working?

If emails still aren't sending after trying above:

1. Check backend logs for specific error
2. Try Resend API (easiest, most reliable)
3. Check spam folder
4. Verify EMAIL_USER can send emails
5. Try different EMAIL_PORT (587, then 465)

---

## 💡 Pro Tips

1. **For Development:** Use Brevo API (no SMTP hassles)
2. **For Production:** Use Resend API (best deliverability)
3. **For Testing:** Console fallback works fine
4. **Gmail App Password:** 16 characters, no spaces
5. **Port 587:** Works best for Gmail SMTP
6. **Brevo Free:** 300 emails/day, perfect for MVP

---

**Current Priority:** Set up Brevo sender verification (5 minutes) - easiest fix!
