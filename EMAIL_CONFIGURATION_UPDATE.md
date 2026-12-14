# Email Configuration Updated

## Primary Email for Google OAuth & System

**Main Email:** `melesemuche70@gmail.com`

This email is now configured as the primary email for:
- ✅ Google OAuth authentication
- ✅ Admin account
- ✅ System email sender (EMAIL_FROM)
- ✅ Email notifications and OTP delivery

## Updated Configurations

### 1. Environment Variables (.env)
```bash
ADMIN_EMAIL="melesemuche70@gmail.com"
EMAIL_USER="melesemuche70@gmail.com"
EMAIL_FROM="Berry Delivery <melesemuche70@gmail.com>"
```

### 2. Database Seed (backend/prisma/seed.ts)
```typescript
// Admin user
{
  id: 'usr_admin_001',
  name: 'Admin User',
  email: 'melesemuche70@gmail.com',  // Updated
  phone: '+251911000001',
  role: Role.ADMIN,
  password: 'Mele@1234'
}
```

### 3. Auth Service (backend/src/modules/auth/auth.service.ts)
```typescript
// Pre-seeded admin account
{
  id: 'usr-admin-1',
  name: 'Platform Admin',
  email: 'melesemuche70@gmail.com',  // Updated
  phone: '+251911000000',
  role: Role.ADMIN,
  password: 'Mele@1234'
}
```

## Removed Email Addresses

The following email addresses have been removed or replaced:
- ❌ `delivery_mele@gmail.com` → Replaced with `melesemuche70@gmail.com`
- ❌ `melesemuche571@gmail.com` → Replaced with `melesemuche70@gmail.com`
- ❌ `meletaka565@gmail.com` → Replaced with generic `customer@berrydelivery.com`
- ❌ `admin@berrydelivery.com` → Replaced with `melesemuche70@gmail.com`

## Admin Login Credentials

### Production Admin Account
```
Email:    melesemuche70@gmail.com
Password: Mele@1234
Role:     ADMIN
```

### Test Accounts (for development)
```
Customer: customer@berrydelivery.com / Password123!
Driver:   driver@berrydelivery.com / Password123!
Vendor:   farmer@berrydelivery.com / Password123!
```

## Google OAuth Setup

For Google OAuth to work with this email:

1. **Google Cloud Console:** https://console.cloud.google.com/apis/credentials
2. **Add Authorized Redirect URI:**
   ```
   http://localhost:3001/api/auth/google-callback
   ```
3. **Ensure the Google account** `melesemuche70@gmail.com` is used for testing

## Email Service Configuration

### Gmail App Password
If using Gmail SMTP, generate an App Password:
1. Go to: https://myaccount.google.com/apppasswords
2. Sign in with `melesemuche70@gmail.com`
3. Generate app password for "Berry Delivery System"
4. Update `.env`:
   ```bash
   EMAIL_PASSWORD="your-16-character-app-password"
   ```

### Current Email Setup
The system uses a 3-tier email fallback:
1. **Primary:** Gmail SMTP (`melesemuche70@gmail.com`)
2. **Fallback:** Brevo SMTP (if configured)
3. **Fallback:** Gmail direct (if Brevo fails)

## Next Steps

1. ✅ Email configuration updated
2. ⏳ **Add redirect URI to Google Cloud Console**
3. ⏳ Test Google OAuth login/register
4. ⏳ Verify email OTP delivery works
5. ⏳ Test admin login with new credentials

## Testing Checklist

- [ ] Restart backend server: `cd backend && npm run dev`
- [ ] Run database seed: `cd backend && npm run seed`
- [ ] Test admin login: `melesemuche70@gmail.com` / `Mele@1234`
- [ ] Test Google OAuth with the same email
- [ ] Verify OTP emails arrive at `melesemuche70@gmail.com`
- [ ] Check all email notifications use correct sender

## Important Notes

⚠️ **Gmail Security:** Make sure to use an App Password (not your actual Gmail password) in production.

⚠️ **Google OAuth:** The email used for Google OAuth login must match the email in your Google Cloud Console project.

⚠️ **Database Seed:** After updating, run `npm run seed` in the backend directory to populate the database with the new admin email.

## Support

If you encounter issues:
1. Check `.env` file has correct email configuration
2. Verify Gmail App Password is correct
3. Confirm Google Cloud Console redirect URI is added
4. Check backend logs for email sending errors
5. Test email delivery with a simple test endpoint
