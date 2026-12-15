# 🧪 Quick Start Testing Guide

**Berry Delivery System - Version 2.0.0**

---

## 🚀 System is Running!

✅ **Backend**: http://localhost:4000  
✅ **Frontend**: http://localhost:3001  
✅ **Database**: Neon PostgreSQL (connected)  
✅ **AI Services**: Operational

---

## 🎯 Test the Screenshot Upload Feature

### Prerequisites
You need 4 test accounts (create via registration page):
1. **Customer** account
2. **Vendor** account
3. **Driver** account
4. **Admin** account

---

## 📝 Step-by-Step Testing

### Test 1: Complete Customer Order Flow with Screenshot

1. **Login as Customer**
   - Go to: http://localhost:3001/login
   - Login with customer credentials

2. **Browse & Add to Cart**
   - Navigate to: http://localhost:3001/dashboard/customer/browse
   - Add products to cart
   - View cart

3. **Checkout**
   - Go to: http://localhost:3001/dashboard/customer/checkout
   - **Step 1**: Select delivery address → Continue
   - **Step 2**: Select **Telebirr** or **CBE Birr** → Continue
   - **Step 3**: Review order → Place Order

4. **Upload Screenshot** (NEW FEATURE!)
   - After order creation, you'll see the screenshot upload screen
   - Click "Select Screenshot"
   - Choose an image file (any image for testing)
   - Add optional note (e.g., "Paid via Telebirr")
   - Click "Submit Payment Proof"
   - ✅ Success message should appear

5. **Verify Order Status**
   - Go to: http://localhost:3001/dashboard/customer/orders
   - Your order should show status: **CONFIRMED**
   - Payment status: **PROCESSING**

---

### Test 2: Admin Payment Verification

1. **Login as Admin**
   - Go to: http://localhost:3001/login
   - Login with admin credentials

2. **Access Payment Verification Page**
   - Go to admin dashboard: http://localhost:3001/admin
   - Click **"Payment Verification"** quick action card
   - OR directly visit: http://localhost:3001/admin/payment-screenshots

3. **Review Pending Screenshot**
   - You should see the screenshot you just uploaded
   - View customer details (name, phone)
   - View payment details (amount, method)
   - Click on image to view fullscreen

4. **Approve Payment**
   - Enter any rejection reason (optional, for testing rejection later)
   - Click **"Approve Payment"** button
   - Screenshot should disappear from list
   - ✅ Success!

5. **Verify Order Updated**
   - Switch back to customer dashboard
   - Refresh order page
   - Order status should now be: **PREPARING**
   - Payment status: **COMPLETED**

---

### Test 3: Rejection Flow

1. **Create Another Order** (as customer)
   - Repeat steps 1-4 from Test 1
   - Upload a different screenshot

2. **Reject Payment** (as admin)
   - Go to payment verification page
   - View the new screenshot
   - Enter rejection reason: "Screenshot not clear"
   - Click **"Reject Payment"** button

3. **Verify Rejection**
   - Switch to customer dashboard
   - Order status should be: **CANCELLED**
   - Payment status: **FAILED**

---

## 🔄 Complete Integration Test

### Test All Dashboard Coordination

#### 1. Customer → Vendor Flow
1. Customer places order (with screenshot)
2. Admin approves payment
3. Login as **Vendor**
4. Go to: http://localhost:3001/dashboard/vendor/orders
5. You should see the new order
6. Update status to **PREPARING**

#### 2. Vendor → Driver Flow
1. Vendor marks order as **READY_FOR_PICKUP**
2. Login as **Admin**
3. Assign driver to the order
4. Login as **Driver**
5. Go to: http://localhost:3001/dashboard/driver
6. See assigned order
7. Update status to **OUT_FOR_DELIVERY**

#### 3. Driver → Customer Flow
1. Driver marks as **DELIVERED**
2. Login as **Customer**
3. View order tracking
4. Confirm delivery
5. Leave rating & review

---

## 🧪 API Endpoint Testing

### Test Backend APIs Directly

#### 1. Health Check
```bash
curl http://localhost:4000/health
```

Expected: `{"status":"ok","database":"connected"...}`

#### 2. Upload Screenshot (Customer)
```bash
# Replace ACCESS_TOKEN and ORDER_ID
curl -X POST http://localhost:4000/api/payments/screenshot/upload \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -d '{
    "orderId": "ORDER_ID",
    "screenshotUrl": "https://example.com/image.jpg",
    "amount": 450.00,
    "paymentMethod": "TELEBIRR",
    "note": "Test payment"
  }'
```

#### 3. Get Pending Screenshots (Admin)
```bash
# Replace ADMIN_ACCESS_TOKEN
curl http://localhost:4000/api/payments/admin/screenshots/pending \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

#### 4. Verify Screenshot (Admin)
```bash
# Replace ADMIN_ACCESS_TOKEN and SCREENSHOT_ID
curl -X POST http://localhost:4000/api/payments/admin/screenshots/SCREENSHOT_ID/verify \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN" \
  -d '{
    "isVerified": true
  }'
```

---

## 📊 Database Verification

### Check Screenshot Records

```sql
-- View all payment screenshots
SELECT * FROM payment_screenshots ORDER BY created_at DESC LIMIT 10;

-- View unverified screenshots
SELECT * FROM payment_screenshots WHERE is_verified = false;

-- View verified screenshots
SELECT * FROM payment_screenshots WHERE is_verified = true;

-- View screenshots with order details
SELECT 
  ps.*,
  o.status as order_status,
  p.status as payment_status,
  u.full_name as customer_name
FROM payment_screenshots ps
JOIN payments p ON ps.payment_id = p.id
JOIN orders o ON ps.order_id = o.id
JOIN users u ON ps.user_id = u.id
ORDER BY ps.created_at DESC;
```

---

## ✅ Verification Checklist

### Frontend
- [ ] Screenshot upload component renders correctly
- [ ] File validation works (type, size)
- [ ] Image preview displays
- [ ] Upload success message shows
- [ ] Admin verification page loads
- [ ] Screenshot list displays correctly
- [ ] Fullscreen image preview works
- [ ] Approve button works
- [ ] Reject button works
- [ ] Rejection reason required when rejecting
- [ ] Admin quick action card shows

### Backend
- [ ] Upload endpoint returns 201
- [ ] Screenshot saved to database
- [ ] Order status updates to CONFIRMED
- [ ] Payment status updates to PROCESSING
- [ ] Pending endpoint returns unverified screenshots
- [ ] Verify endpoint approves correctly
- [ ] Verify endpoint rejects correctly
- [ ] Order status updates to PREPARING (approved)
- [ ] Order status updates to CANCELLED (rejected)
- [ ] Payment status updates to COMPLETED (approved)
- [ ] Payment status updates to FAILED (rejected)

### Integration
- [ ] Customer can upload screenshot after order
- [ ] Admin sees pending screenshot immediately
- [ ] After approval, vendor sees order
- [ ] After approval, customer sees updated status
- [ ] After rejection, customer sees cancelled order
- [ ] All dashboard roles coordinate properly

### Edge Cases
- [ ] Upload with no file selected
- [ ] Upload file too large (>5MB)
- [ ] Upload non-image file
- [ ] Approve without admin token
- [ ] Customer tries to verify own screenshot
- [ ] Multiple screenshots for same order
- [ ] Concurrent admin approvals

---

## 🐛 Troubleshooting

### Issue: Screenshot won't upload
**Solutions**:
- Check file size (<5MB)
- Check file type (image only)
- Check Cloudinary configuration
- Check backend logs

### Issue: Admin page shows no screenshots
**Solutions**:
- Verify customer uploaded screenshot
- Check if already verified
- Check admin authentication
- Refresh page

### Issue: Order status not updating
**Solutions**:
- Check backend logs
- Verify database connection
- Check API response
- Refresh customer dashboard

### Issue: "Unauthorized" error
**Solutions**:
- Clear browser cache
- Re-login
- Check access token expiry
- Verify role permissions

---

## 📸 Screenshots to Take

Document your testing with screenshots of:

1. **Customer checkout** with Telebirr/CBE selected
2. **Screenshot upload screen** with image preview
3. **Success message** after upload
4. **Admin dashboard** showing Payment Verification card
5. **Admin verification page** with pending screenshot
6. **Fullscreen image preview**
7. **Customer order list** showing CONFIRMED status
8. **Customer order list** after admin approval (PREPARING)
9. **Vendor dashboard** showing new order after approval
10. **Complete order flow** from start to delivery

---

## 🎓 Test Scenarios

### Scenario 1: Happy Path (Telebirr)
Customer orders → Pays with Telebirr → Uploads screenshot → Admin approves → Vendor prepares → Driver delivers → Customer receives

### Scenario 2: Happy Path (CBE Birr)
Same as above but with CBE Birr payment method

### Scenario 3: Rejection Path
Customer orders → Uploads unclear screenshot → Admin rejects with reason → Customer sees cancellation

### Scenario 4: Chapa Automated Path
Customer orders → Selects Chapa → Redirects to gateway → Auto-approved → Vendor prepares

### Scenario 5: Cash on Delivery
Customer orders → Selects Cash → No screenshot needed → Driver collects on delivery

---

## 📋 Final Verification

After all tests pass:

1. ✅ All 4 dashboards load without errors
2. ✅ Customer can browse and order
3. ✅ Screenshot upload works for Telebirr/CBE
4. ✅ Admin can verify screenshots
5. ✅ Order status transitions correctly
6. ✅ Vendor receives approved orders
7. ✅ Driver can be assigned
8. ✅ All roles coordinate properly
9. ✅ No console errors
10. ✅ Responsive on mobile

---

## 🎉 Success Criteria

Your system is **fully functional** when:

- ✅ Customer can complete order with screenshot upload
- ✅ Admin can verify payment screenshots
- ✅ Order flows from customer → admin → vendor → driver
- ✅ All dashboards work together seamlessly
- ✅ No critical bugs or errors
- ✅ UI is responsive and modern
- ✅ Performance is fast (<2s page loads)
- ✅ Security works (auth, authorization)

---

## 🚀 Ready for Production

Once all tests pass:

1. Run production build test:
   ```bash
   cd frontend && npm run build
   cd ../backend && npm run build
   ```

2. Test production environment variables

3. Deploy to staging first

4. Run smoke tests on staging

5. Deploy to production

6. Monitor for 24 hours

7. Celebrate! 🎉

---

**Testing Guide Version**: 1.0  
**Last Updated**: December 15, 2026  
**System Version**: 2.0.0  
**Status**: Ready for Testing ✅
