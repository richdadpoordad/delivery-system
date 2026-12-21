# ✅ Resend Email Setup - Complete Guide

## 🎉 Status: Brevo Removed - Resend Only

The Berry Delivery system now uses **Resend exclusively** for all email OTP verification. All Brevo/SMTP dependencies have been removed.

---

## 🚀 Why Resend?

### Advantages over Brevo/SMTP:
1. **Modern API** - Clean REST API, no SMTP complexity
2. **Fast** - Direct HTTPS (port 443), never blocked by firewalls
3. **Reliable** - 99.9% uptime SLA
4. **Developer-Friendly** - Easy setup, great docs
5. **Free Tier** - 100 emails/day, 3,000/month (perfect for dev/small prod)
6. **No Gmail App Passwords** - No SMTP configuration needed
7. **React Email Support** - Built-in support for modern email templates

---

## 📋 Setup Instructions

### Step 1: Sign Up for Resend

1. Go to: https://resend.com/signup
2. Sign up with your email
3. Verify your email address

### Step 2: Get Your API Key

1. Login to Resend Dashboard: https://resend.com/api-keys
2. Click "Create API Key"
3. Name it: "Berry Delivery Production" (or "Development")
4. Select permissions: **Sending access**
5. Click "Create"
6. **Copy the API key** (starts with `re_`)

### Step 3: Add API Key to .env

Open `.env` file and replace the placeholder:

```env
# Before (placeholder):
RESEND_API_KEY="re_123456789_YourResendAPIKeyHere"

# After (your actual key):
RESEND_API_KEY="re_abc123def456_yourActualResendAPIKey"
```

### Step 4: Restart Backend Server

```bash
cd backend
npm run dev
```

---

## ✅ What Changed

### Files Modified:

1. **`backend/src/services/email.service.ts`**
   - Removed all Nodemailer/SMTP code
   - Removed all Brevo API code
   - Now uses Resend API exclusively
   - Simplified to single email provider

2. **`backend/src/config/env.ts`**
   - Removed `BREVO_API_KEY`
   - Removed `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASSWORD`
   - Kept only `RESEND_API_KEY` (required)

3. **`.env`**
   - Removed all Brevo configuration
   - Removed all SMTP configuration
   - Kept only `RESEND_API_KEY`

4. **`backend/package.json`**
   - Removed `nodemailer` dependency (no longer needed)
   - Added `resend` package

---

## 📧 Email Functionality

### Emails Sent:

1. **Registration OTP** - 6-digit verification code
2. **Password Reset OTP** - 6-digit verification code
3. **Password Changed Notification** - Security alert

### Email Template Features:

- ✅ Modern HTML design
- ✅ Mobile responsive
- ✅ Berry Delivery branding
- ✅ Clear OTP display (38px monospace)
- ✅ Security warnings
- ✅ Professional footer

### Sample Email:

```
From: Berry Delivery <onboarding@resend.dev>
To: user@example.com
Subject: Verify Your Email - Delivery System Melese

┌─────────────────────────────────┐
│   BERRY DELIVERY                │
│   Email Verification            │
├─────────────────────────────────┤
│                                 │
│   Hello User,                   │
│                                 │
│   Your verification code:       │
│                                 │
│   ┌───────────────┐             │
│   │   123456     │             │
│   └───────────────┘             │
│   Expires in 10 minutes         │
│                                 │
│   Never share this code.        │
│                                 │
└─────────────────────────────────┘
```

---

## 🔧 Technical Details

### API Endpoint:
```
POST https://api.resend.com/emails
```

### Request Format:
```typescript
{
  from: 'Berry Delivery <onboarding@resend.dev>',
  to: ['user@example.com'],
  subject: 'Verify Your Email - Delivery System Melese',
  html: '<html>...</html>'
}
```

### Response Format:
```typescript
{
  id: 'email_id_here',
  from: 'Berry Delivery <onboarding@resend.dev>',
  to: ['user@example.com'],
  created_at: '2026-12-16T07:30:00.000Z'
}
```

### Error Handling:

| Status Code | Meaning | Action |
|-------------|---------|--------|
| 200 | Success | Email sent |
| 401 | Invalid API key | Check RESEND_API_KEY |
| 403 | Forbidden | Verify API key permissions |
| 422 | Invalid email | Check recipient email format |
| 429 | Rate limit | Wait before retrying |
| 500 | Server error | Resend service issue |

---

## 🧪 Testing

### Test 1: Registration OTP
```bash
# Start backend
cd backend
npm run dev

# Register new user
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "phone": "+251911234567",
    "fullName": "Test User",
    "password": "Password123!",
    "role": "CUSTOMER"
  }'

# Check email inbox for OTP
# Should receive: 6-digit code
```

### Test 2: Password Reset OTP
```bash
# Request password reset
curl -X POST http://localhost:4000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'

# Check email inbox for OTP
```

### Test 3: Verify OTP
```bash
# Verify the OTP code
curl -X POST http://localhost:4000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "code": "123456"
  }'
```

---

## 🔐 Security Features

### OTP Security:
- ✅ **Hashed Storage** - OTPs stored as bcrypt hash (never plain text)
- ✅ **10 Minutes Expiry** - Codes expire after 10 minutes
- ✅ **Max 5 Attempts** - Locks after 5 wrong attempts
- ✅ **Rate Limiting** - Prevents spam/brute force
- ✅ **Redis + Memory Fallback** - Persistent with fallback

### Email Security:
- ✅ **HTTPS Only** - API uses port 443 (secure)
- ✅ **API Key Auth** - Bearer token authentication
- ✅ **No SMTP Vulnerabilities** - No port 587/465 issues
- ✅ **DomainKeys Identified Mail (DKIM)** - Email signing

---

## 📊 Resend Free Tier Limits

### Free Plan:
- **100 emails per day**
- **3,000 emails per month**
- **1 domain verified**
- **1 API key**
- **No credit card required**

### When to Upgrade:

Upgrade to paid plan if you need:
- More than 100 emails/day
- Multiple domains
- Dedicated IP
- Advanced analytics
- Priority support

**Pro Plan:** $20/month for 50,000 emails/month

---

## 🐛 Troubleshooting

### Issue: "Email service not configured"
**Cause:** `RESEND_API_KEY` not set or invalid  
**Solution:** 
1. Check `.env` file has `RESEND_API_KEY`
2. Verify API key starts with `re_`
3. Restart backend server

### Issue: "401 Unauthorized"
**Cause:** Invalid API key  
**Solution:**
1. Go to https://resend.com/api-keys
2. Create new API key
3. Update `.env` file
4. Restart server

### Issue: "422 Invalid email"
**Cause:** Malformed recipient email  
**Solution:** Validate email format before sending

### Issue: "429 Rate limit exceeded"
**Cause:** Sent too many emails too quickly  
**Solution:** 
1. Free tier: 100/day limit
2. Wait 24 hours for reset
3. Or upgrade to paid plan

### Issue: Email not arriving
**Cause:** Spam folder or delivery delay  
**Solution:**
1. Check spam/junk folder
2. Wait 1-2 minutes for delivery
3. Check Resend logs: https://resend.com/logs
4. Verify recipient email is valid

---

## 📈 Monitoring

### Resend Dashboard:
https://resend.com/overview

### View Email Logs:
https://resend.com/logs

### Metrics to Monitor:
- **Sent** - Total emails sent
- **Delivered** - Successfully delivered
- **Bounced** - Failed delivery
- **Opened** - Email opened (if tracking enabled)
- **Clicked** - Links clicked (if tracking enabled)

---

## 🔄 Migration from Brevo

### What Was Removed:

```typescript
// ❌ Removed
- BREVO_API_KEY
- BREVO_SMTP_SERVER
- BREVO_SMTP_PORT
- BREVO_USER
- BREVO_SMTP_KEY
- BREVO_SENDER_NAME
- EMAIL_HOST
- EMAIL_PORT
- EMAIL_USER
- EMAIL_PASSWORD
- EMAIL_FROM
- nodemailer package
- All SMTP code
- All Brevo API code
```

### What Replaced It:

```typescript
// ✅ Added
+ RESEND_API_KEY (required)
+ resend package
+ Simple Resend API calls
+ No SMTP configuration
```

---

## 💡 Best Practices

### Development:
1. Use separate API key for dev/prod
2. Test with real email addresses
3. Monitor Resend dashboard for errors
4. Keep API key secret (never commit to git)

### Production:
1. Use production API key
2. Set up custom domain (optional)
3. Enable webhook for delivery notifications
4. Monitor rate limits
5. Set up alerts for failures

### Security:
1. Rotate API keys periodically
2. Use environment variables only
3. Never log API keys
4. Restrict API key permissions
5. Monitor for unauthorized usage

---

## 📚 Documentation Links

- **Resend Docs:** https://resend.com/docs
- **API Reference:** https://resend.com/docs/api-reference
- **React Email:** https://react.email/
- **Pricing:** https://resend.com/pricing
- **Status Page:** https://resend.com/status

---

## ✅ Verification Checklist

Before deploying:

- [ ] Resend API key added to `.env`
- [ ] Backend server restarted
- [ ] Test registration OTP works
- [ ] Test password reset OTP works
- [ ] Email delivered to inbox (not spam)
- [ ] OTP verification works
- [ ] Error handling tested
- [ ] Rate limits understood
- [ ] Monitoring dashboard checked

---

## 🎉 Summary

| Feature | Before (Brevo) | After (Resend) |
|---------|----------------|----------------|
| Provider | Brevo SMTP/API | Resend API only |
| Configuration | 10+ env vars | 1 env var |
| Setup Time | 15 minutes | 2 minutes |
| Dependencies | nodemailer | resend |
| Port Issues | Yes (587/465) | No (HTTPS 443) |
| Reliability | Good | Excellent |
| Developer UX | Complex | Simple |
| Free Tier | 300/day | 100/day |

**Result:** Simpler, faster, more reliable email delivery! 🚀

---

**Last Updated:** December 16, 2026  
**Version:** 2.2.0  
**Status:** ✅ Production Ready  
**Email Provider:** Resend (Exclusive)
