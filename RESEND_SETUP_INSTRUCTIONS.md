# ✅ Resend Email Setup - Quick Start Guide

## 🚀 Complete Setup in 3 Minutes

Follow these steps to enable email OTP verification with Resend.

---

## Step 1: Sign Up for Resend (Free)

1. Go to: **https://resend.com/signup**
2. Sign up with your email (GitHub/Google login available)
3. Verify your email address
4. ✅ Done! No credit card required

**Free Tier Includes:**
- 100 emails per day
- 3,000 emails per month
- Perfect for development and small production

---

## Step 2: Get Your Resend API Key

1. Login to Resend Dashboard: **https://resend.com/api-keys**
2. Click "**Create API Key**"
3. Name it: `Berry Delivery Production` (or `Development`)
4. Select permission: **Sending access**
5. Click "**Create**"
6. **Copy the API key** (starts with `re_`)
   - ⚠️ **Important:** Save it now! You won't see it again.

---

## Step 3: Update .env File

Open your `.env` file and update these lines:

```env
# BEFORE (placeholder):
RESEND_API_KEY=re_paste_your_key_here

# AFTER (your actual key):
RESEND_API_KEY=re_abc123def456_YourActualResendKeyHere
```

**Complete Email Configuration:**
```env
# ════════════════════════════════════════════════════════════════
# EMAIL CONFIGURATION (Resend - Modern Email API)
# ════════════════════════════════════════════════════════════════

# Resend API Key (Required)
RESEND_API_KEY=re_paste_your_actual_key_here

# Email sender address
EMAIL_FROM=onboarding@resend.dev

# ════════════════════════════════════════════════════════════════
# OTP CONFIGURATION
# ════════════════════════════════════════════════════════════════

# OTP Secret (Already generated - don't change)
OTP_SECRET=76859ad3a8dc0c81f9029634ace1f971604c4df9054cf5126790da7964a9170b

# OTP Expiry (10 minutes)
OTP_EXPIRES_IN_SECONDS=600
```

---

## Step 4: Restart Backend Server

```bash
# Stop the current server (Ctrl+C if running)

# Navigate to backend directory
cd backend

# Restart server
npm run dev
```

**You should see:**
```
✅ Berry Delivery API running on http://localhost:4000
[EmailService] Email service configured with Resend
```

---

## ✅ Verify Setup is Working

### Test 1: Check Backend Logs

After restarting backend, look for:
```
✅ PostgreSQL database connected
✅ Berry Delivery API running on http://localhost:4000
```

### Test 2: Register New User

1. Go to: `http://localhost:3001/register`
2. Fill in registration form:
   ```
   Name: Test User
   Email: your-real-email@gmail.com
   Phone: +251911234567
   Password: Password123!
   Role: Customer
   ```
3. Click "Register"
4. **Check your email inbox** for OTP code

### Test 3: Verify Email

1. Check email (subject: "Verify Your Email - Delivery System Melese")
2. Copy 6-digit OTP code
3. Enter OTP in verification screen
4. Click "Verify"
5. ✅ You should be logged in!

---

## 📧 What Emails Are Sent?

### 1. Registration OTP Email

**Subject:** `Verify Your Email - Delivery System Melese`

**Content:**
```
Hello [Name],

Thank you for registering with Berry Delivery!
Use the 6-digit verification code below:

┌─────────────┐
│   123456   │
└─────────────┘

Expires in 10 minutes

Never share this code with anyone.
```

### 2. Password Reset OTP Email

**Subject:** `Reset Your Password - Delivery System Melese`

**Content:**
```
Hello [Name],

Use the 6-digit code to reset your password:

┌─────────────┐
│   654321   │
└─────────────┘

Expires in 10 minutes

If you didn't request this, ignore this email.
```

---

## 🔧 Configuration Details

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `RESEND_API_KEY` | ✅ Yes | - | Your Resend API key |
| `EMAIL_FROM` | ✅ Yes | `onboarding@resend.dev` | Sender email address |
| `OTP_SECRET` | ⚠️ Optional | Auto-generated | OTP encryption key |
| `OTP_EXPIRES_IN_SECONDS` | ⚠️ Optional | `600` | OTP validity (10 min) |

### Email Sender Address

**Default (Testing):**
```env
EMAIL_FROM=onboarding@resend.dev
```

**Custom Domain (Production):**
1. Verify your domain in Resend dashboard
2. Update .env:
```env
EMAIL_FROM=noreply@yourdomain.com
```

---

## 🐛 Troubleshooting

### Issue 1: "Email service not configured"

**Error Message:**
```
Email service not configured. Please set RESEND_API_KEY in .env file.
```

**Solution:**
1. Check `.env` file has `RESEND_API_KEY`
2. Ensure API key starts with `re_`
3. No quotes around the value: `RESEND_API_KEY=re_abc123` ✅
4. Not: `RESEND_API_KEY="re_abc123"` ❌
5. Restart backend server

---

### Issue 2: "401 Unauthorized"

**Error Message:**
```
Email service authentication failed. Please verify RESEND_API_KEY
```

**Solution:**
1. API key is invalid or expired
2. Go to: https://resend.com/api-keys
3. Create new API key
4. Update `.env` file
5. Restart backend

---

### Issue 3: "422 Invalid email"

**Error Message:**
```
Invalid email address: user@example
```

**Solution:**
1. Email format is invalid
2. Use proper email format: `user@domain.com`
3. Check for typos in recipient email

---

### Issue 4: Email not arriving

**Possible Causes:**
1. Email in spam/junk folder
2. Delivery delay (wait 1-2 minutes)
3. Invalid recipient email
4. Resend rate limit hit (100/day on free tier)

**Check:**
1. Look in spam/junk folder
2. Check Resend logs: https://resend.com/logs
3. Verify email address is correct
4. Check daily limit: https://resend.com/overview

---

### Issue 5: "429 Rate limit exceeded"

**Error Message:**
```
Email rate limit exceeded. Please try again later.
```

**Solution:**
- **Free Tier Limits:**
  - 100 emails per day
  - 3,000 emails per month
- **Options:**
  1. Wait 24 hours for reset
  2. Upgrade to paid plan ($20/month for 50,000 emails)
  3. Use different Resend account for testing

---

## 📊 Monitor Email Delivery

### Resend Dashboard

**Overview:** https://resend.com/overview
- Total emails sent today
- Success rate
- Current plan usage

**Email Logs:** https://resend.com/logs
- Real-time delivery status
- Error messages
- Recipient details
- Delivery timestamps

**API Keys:** https://resend.com/api-keys
- Manage API keys
- Create new keys
- Revoke old keys

---

## 🔐 Security Best Practices

### Protect Your API Key

✅ **DO:**
- Store in `.env` file only
- Add `.env` to `.gitignore`
- Use different keys for dev/prod
- Rotate keys periodically (every 90 days)

❌ **DON'T:**
- Commit API key to Git
- Share API key publicly
- Hardcode in source code
- Use same key everywhere

### Generate New OTP_SECRET (Optional)

If you want to regenerate `OTP_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy output to `.env`:
```env
OTP_SECRET=new_generated_secret_here
```

---

## 📈 Scaling to Production

### When to Upgrade from Free Tier?

Upgrade if you need:
- More than 100 emails/day
- More than 3,000 emails/month
- Custom domain with branding
- Priority support
- Advanced analytics

### Production Checklist

- [ ] Get production Resend API key
- [ ] Verify custom domain in Resend
- [ ] Update `EMAIL_FROM` to your domain
- [ ] Set up webhook for delivery notifications
- [ ] Monitor Resend dashboard daily
- [ ] Set up alerts for failures
- [ ] Test email delivery to major providers (Gmail, Outlook)
- [ ] Check spam score with mail-tester.com

---

## 🎯 Quick Reference

### Resend Links

| Resource | URL |
|----------|-----|
| Dashboard | https://resend.com/overview |
| API Keys | https://resend.com/api-keys |
| Email Logs | https://resend.com/logs |
| Documentation | https://resend.com/docs |
| Pricing | https://resend.com/pricing |
| Status Page | https://resend.com/status |

### Email Templates

Emails are sent with:
- **From:** Berry Delivery `<onboarding@resend.dev>`
- **Reply-To:** None (no-reply)
- **HTML:** Responsive mobile-friendly template
- **Plain Text:** Auto-generated fallback

---

## ✅ Final Checklist

Before going live:

- [ ] Resend API key added to `.env`
- [ ] Backend server restarted
- [ ] Test registration with real email
- [ ] Verify OTP email received
- [ ] OTP verification works
- [ ] Check email not in spam
- [ ] Test password reset flow
- [ ] Monitor Resend dashboard
- [ ] Set up production API key
- [ ] Document API key location (secrets manager)

---

## 🎉 You're All Set!

Your Berry Delivery system is now configured with Resend email service.

**Test Registration:**
```bash
1. Go to http://localhost:3001/register
2. Fill in form with real email
3. Check inbox for OTP
4. Enter OTP code
5. ✅ Account verified!
```

**Need Help?**
- Resend Docs: https://resend.com/docs
- Resend Support: https://resend.com/support
- Berry Delivery Docs: `RESEND_EMAIL_SETUP.md`

---

**Last Updated:** December 16, 2026  
**Version:** 2.2.0  
**Setup Time:** 3 minutes  
**Status:** ✅ Production Ready
