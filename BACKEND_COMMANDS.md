# 🚀 Berry Delivery Backend - Quick Start Commands

> **Status:** ✅ Backend Running | ✅ Database Connected (Neon) | ✅ Prisma 5.22.0

---

## 🎯 Quick Start (Backend Already Running!)

The backend is **already running** on **http://localhost:4000**

If you need to restart:

```powershell
# Stop the backend (if running)
# Press Ctrl+C in the terminal

# Start backend
cd backend
npm run dev
```

---

## 📦 Initial Setup Commands (Already Done!)

These were already executed successfully:

```powershell
# 1. Install dependencies ✅
cd backend
npm install

# 2. Generate Prisma Client ✅
npx prisma generate

# 3. Run database migrations ✅
npx prisma migrate deploy

# 4. Seed database with test data ✅
npm run db:seed
```

---

## 🔐 Test Credentials

```
Admin:       admin@berrydelivery.com
Dispatcher:  dispatcher@berrydelivery.com
Customer:    buyer@berrydelivery.com
Driver:      driver@berrydelivery.com
Vendor:      farmer@berrydelivery.com

Password:    Password123!
```

---

## 🛠️ Available NPM Scripts

```powershell
# Development
npm run dev              # Start backend dev server (PORT 4000)
npm run build            # Build TypeScript → JavaScript
npm run start            # Start production server

# Database
npm run db:generate      # Generate Prisma Client (uses Prisma 5.22.0)
npm run db:migrate       # Run migrations in dev mode
npm run db:studio        # Open Prisma Studio GUI
npm run db:seed          # Seed database with test data

# Standalone
npm run seed             # Alias for db:seed
```

---

## 🗄️ Database Commands

```powershell
# Generate Prisma Client
npx prisma generate

# Deploy migrations (production-safe)
npx prisma migrate deploy

# Create new migration
npx prisma migrate dev --name your_migration_name

# Reset database (WARNING: Deletes all data!)
npx prisma migrate reset

# Open Prisma Studio (Database GUI)
npx prisma studio

# Seed database
npm run db:seed
```

---

## 🌐 API Endpoints

### Base URL
```
http://localhost:4000/api
```

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/verify-email` - Verify email OTP

### Admin Dashboard (60+ endpoints)
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/orders` - List all orders
- `GET /api/admin/orders/:id` - Order details
- `PUT /api/admin/orders/:id/status` - Update order status
- `POST /api/admin/orders/:id/assign-driver` - Assign driver
- `POST /api/admin/orders/:id/cancel` - Cancel order
- `POST /api/admin/orders/:id/refund` - Process refund

**Vendors:**
- `GET /api/admin/vendors` - List vendors
- `GET /api/admin/vendors/:id` - Vendor details
- `PUT /api/admin/vendors/:id/status` - Update status
- `PUT /api/admin/vendors/:id/featured` - Toggle featured
- `PUT /api/admin/vendors/:id/commission` - Update commission

**Products:**
- `GET /api/admin/products` - List products
- `POST /api/admin/products/:id/approve` - Approve product
- `POST /api/admin/products/:id/flag` - Flag product
- `DELETE /api/admin/products/:id` - Delete product

**Drivers:**
- `GET /api/admin/drivers` - List drivers
- `GET /api/admin/drivers/:id` - Driver details
- `PUT /api/admin/drivers/:id/status` - Update status

**Analytics:**
- `GET /api/admin/analytics/revenue` - Revenue analytics
- `GET /api/admin/analytics/orders` - Order analytics
- `GET /api/admin/analytics/users` - User analytics

... and 40+ more endpoints!

---

## 🔍 Check Backend Status

```powershell
# Check if backend is running
curl http://localhost:4000/api/health

# Or open in browser
start http://localhost:4000/api/health
```

---

## 🐛 Troubleshooting

### Prisma Version Mismatch Error

**Error:**
```
✘ [CLI.UNKNOWN_COMMAND] No command registered for `generate`
```

**Solution:** This happens when Prisma 8 (RC) is installed instead of Prisma 5.

```powershell
# Check current version
npx prisma --version

# Should show: 5.22.0
# If it shows 8.x.x, we need to downgrade

# Fix: Update package.json
# Change: "prisma": "^8.0.0-rc.30"
# To:     "prisma": "^5.22.0"

# Then reinstall
npm install

# Verify
npx prisma --version
```

### Database Connection Error

**Error:**
```
Can't reach database server
```

**Check:**
1. Is Neon database URL correct in `.env`?
2. Can you access Neon dashboard?
3. Is network connection working?

```powershell
# Test connection
npx prisma db execute --stdin <<< "SELECT 1"
```

### Port Already in Use

**Error:**
```
EADDRINUSE: address already in use :::4000
```

**Solution:**
```powershell
# Find process using port 4000
netstat -ano | findstr :4000

# Kill process (replace PID with actual number)
taskkill /PID <PID> /F

# Or change port in .env
# PORT=4001
```

### Seed Data Already Exists

**Error:**
```
Unique constraint failed
```

**Solution:**
```powershell
# Reset database (WARNING: Deletes all data!)
npx prisma migrate reset

# Or manually clear tables in Prisma Studio
npx prisma studio
```

---

## 📊 Database Info

**Provider:** Neon PostgreSQL (Cloud)  
**Location:** US East 2 (AWS)  
**Connection:** Pooled via pgBouncer  

**Configuration:**
```env
DATABASE_URL="postgresql://neondb_owner:<YOUR_NEON_PASSWORD>@ep-lively-night-b4w90e4g-pooler.c-6.us-east-2.aws.neon.tech/neondb?sslmode=require"

DIRECT_URL="postgresql://neondb_owner:<YOUR_NEON_PASSWORD>@ep-lively-night-b4w90e4g.c-6.us-east-2.aws.neon.tech/neondb?sslmode=require"
```

**Seed Data:**
- ✅ 11 test users (1 admin, 1 dispatcher, 4 customers, 3 drivers, 2 vendors)
- ✅ 2 vendors (Addis Fresh Farm, Yohannes Organic Garden)
- ✅ 3 drivers (AA-001-AA, AA-002-AA, AA-003-AA)
- ✅ 12 products (fruits & vegetables)
- ✅ 5 sample orders (various statuses)

---

## 🎯 Next Steps

### 1. Start Frontend (In New Terminal)
```powershell
cd frontend
npm install
npm run dev
```

Frontend will run on **http://localhost:3001**

### 2. Test Login
- Visit: http://localhost:3001/login
- Email: `admin@berrydelivery.com`
- Password: `Password123!`

### 3. Test Admin Dashboard
- After login, you'll be redirected to: http://localhost:3001/admin
- Access vendors: http://localhost:3001/admin/vendors
- Access products: http://localhost:3001/admin/products

### 4. Test API Endpoints (Optional)
```powershell
# Example: List products
curl http://localhost:4000/api/admin/products

# Example: Get dashboard stats
curl http://localhost:4000/api/admin/dashboard
```

---

## 📝 Important Notes

1. **Prisma Version:** We use Prisma 5.22.0 (not Prisma 8 RC)
   - Commands: `npx prisma generate`, `npx prisma migrate`
   - If you see Prisma 8 commands, reinstall dependencies

2. **Database:** Neon PostgreSQL only (no local database)
   - All data is stored in cloud
   - Connection pooling via pgBouncer

3. **Redis:** Optional for local development
   - Backend falls back to in-memory cache if Redis not available
   - Queue jobs disabled in development mode

4. **Authentication:** JWT with HTTP-only cookies
   - Tokens stored securely in cookies
   - 15-minute access tokens
   - 7-day refresh tokens

5. **Backend Port:** 4000 (Backend API)
6. **Frontend Port:** 3001 (Next.js)

---

## 🎉 Summary

✅ **Prisma 5.22.0** installed (downgraded from Prisma 8 RC)  
✅ **Prisma Client** generated successfully  
✅ **Migrations** deployed to Neon database  
✅ **Database** seeded with 11 users, 12 products, 5 orders  
✅ **Backend** running on http://localhost:4000  
✅ **60+ Admin API endpoints** ready to use  

**You're all set! 🚀**

---

## 🆘 Need Help?

If you encounter any issues:

1. Check this document first
2. Verify `.env` file has correct Neon credentials
3. Ensure Prisma 5.22.0 is installed: `npx prisma --version`
4. Check backend logs in terminal
5. Test database connection: `npx prisma db execute --stdin <<< "SELECT 1"`

---

Generated: November 29, 2026
