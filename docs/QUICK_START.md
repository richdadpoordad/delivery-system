# 🚀 Quick Start Guide - Berry Delivery System

## Complete Multi-Vendor Delivery Platform with Real-Time Updates

This system includes **4 interconnected dashboards** working together in real-time.

---

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **PostgreSQL** database (Neon cloud or local)
- **Redis** (optional, for caching)
- **Git**

---

## ⚡ Quick Setup (5 Minutes)

### **Step 1: Clone & Install**

```bash
# Clone repository
git clone <repository-url>
cd berry-delivery

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### **Step 2: Configure Environment**

```bash
# Copy environment file
cp .env.example .env

# Edit .env with your database URL
# Minimum required:
DATABASE_URL="your-postgresql-url"
JWT_SECRET="your-secret-key"
```

### **Step 3: Setup Database**

```bash
cd backend

# Run migrations
npx prisma migrate dev

# Seed database with sample data
npx prisma db seed
```

### **Step 4: Start Services**

```bash
# Terminal 1: Start backend (port 4000)
cd backend
npm run dev

# Terminal 2: Start frontend (port 3001)
cd frontend
npm run dev
```

### **Step 5: Access Dashboards**

Open in your browser:

- **Customer Dashboard**: http://localhost:3001/dashboard
- **Vendor Dashboard**: http://localhost:3001/vendor-dashboard
- **Driver Dashboard**: http://localhost:3001/driver-dashboard
- **Admin Dashboard**: http://localhost:3001/admin

---

## 👥 Test Accounts (From Seed Data)

### **Admin Account**
- **Email**: melesemuche70@gmail.com
- **Phone**: +251911000000
- **Role**: Administrator

### **Customer Account**
- **Phone**: +251911111111
- **Role**: Customer

### **Vendor Account**
- **Phone**: +251922222222
- **Role**: Vendor
- **Store**: Sample Restaurant

### **Driver Account**
- **Phone**: +251933333333
- **Role**: Driver

**Default Password for all**: `password123`

---

## 🎯 Test the Complete Flow

### **1. Customer Places Order**

1. Login as customer (http://localhost:3001/login)
2. Browse products (Dashboard → Browse)
3. Add items to cart
4. Proceed to checkout
5. Place order

**✅ Check**: Order appears in customer dashboard

### **2. Vendor Confirms Order**

1. Login as vendor (new tab)
2. See new order notification
3. Confirm order
4. Mark as "Preparing"
5. Mark as "Ready for Pickup"

**✅ Check**: Customer sees status updates in real-time

### **3. Driver Accepts Delivery**

1. Login as driver (new tab)
2. See available delivery requests
3. Accept delivery
4. Mark as "Picked Up"
5. Mark as "On the Way"
6. Mark as "Delivered"

**✅ Check**: All 3 dashboards update automatically

### **4. Admin Monitors Everything**

1. Login as admin (new tab)
2. See all orders in real-time
3. View system statistics
4. Monitor user activity

**✅ Check**: Dashboard shows live data

---

## 📱 Testing Real-Time Features

### **WebSocket Connection**

Open browser console on any dashboard:

```javascript
// Should see:
✅ WebSocket connected
Connected to room: user:123abc
Connected to room: role:CUSTOMER
```

### **Real-Time Updates**

1. Open Customer Dashboard in one browser
2. Open Vendor Dashboard in another browser
3. Place an order as customer
4. Watch vendor dashboard update automatically (no refresh!)

---

## 🏗️ Project Structure

```
berry-delivery/
├── backend/                 # Express.js API
│   ├── src/
│   │   ├── config/         # Configuration
│   │   ├── lib/            # WebSocket & utilities
│   │   ├── middlewares/    # Auth, rate limiting
│   │   ├── modules/        # Feature modules
│   │   │   ├── customer/   # Customer APIs
│   │   │   ├── vendor/     # Vendor APIs
│   │   │   ├── driver/     # Driver APIs
│   │   │   ├── admin/      # Admin APIs
│   │   │   └── ...
│   │   └── index.ts        # Entry point
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   └── package.json
├── frontend/                # Next.js 14
│   ├── src/
│   │   ├── app/
│   │   │   ├── dashboard/  # Customer dashboard
│   │   │   ├── vendor-dashboard/  # Vendor dashboard
│   │   │   ├── driver-dashboard/  # Driver dashboard
│   │   │   └── admin/      # Admin dashboard
│   │   ├── components/
│   │   ├── contexts/       # WebSocket context
│   │   └── lib/
│   └── package.json
├── docs/                    # Documentation
│   ├── COMPLETE_ORDER_FLOW.md
│   ├── FOUR_DASHBOARD_INTEGRATION.md
│   └── QUICK_START.md
└── .env                     # Environment variables
```

---

## 🔧 Common Issues & Solutions

### **Issue: WebSocket not connecting**

```bash
# Check if backend is running
curl http://localhost:4000/health

# Check WebSocket endpoint
curl http://localhost:4000/socket.io/

# Restart backend
cd backend
npm run dev
```

### **Issue: Database connection failed**

```bash
# Test database connection
cd backend
npx prisma db pull

# Reset database
npx prisma migrate reset
```

### **Issue: Port already in use**

```bash
# Kill process on port 4000
npx kill-port 4000

# Or change port in .env
PORT=5000
```

### **Issue: Real-time updates not working**

1. Check WebSocket connection in browser console
2. Verify JWT token is valid
3. Check backend logs for errors
4. Ensure all browser tabs use the same domain

---

## 📊 Available Features

### **Customer Dashboard** (13 Features)
✅ Home, Browse, Cart, Orders, Tracking, Addresses, Payments, Offers, Messages, Notifications, Reviews, Favorites, Profile

### **Vendor Dashboard** (10 Features)
✅ Home, Orders, Products, Menu, Finance & Earnings, Customers, Locations, Messages, Notifications, Settings

### **Driver Dashboard** (13 Features)
✅ Home, Requests, Active Delivery, Map, Earnings, Payouts & Cash, History, Performance, Messages, Notifications, Profile, Documents, Settings

### **Admin Dashboard** (15+ Features)
✅ Dashboard, Orders, Users, Vendors, Drivers, Products, Payments, Analytics, Reports, Support, Settings, Notifications, AI Monitoring, Security, Audit

---

## 🚀 Deployment

### **Backend (Railway / Heroku)**

```bash
# Add environment variables
DATABASE_URL=your-production-db
JWT_SECRET=your-secret
NODE_ENV=production

# Deploy
git push heroku main
```

### **Frontend (Vercel)**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel --prod

# Set environment variables in Vercel dashboard
NEXT_PUBLIC_API_URL=your-backend-url
```

---

## 📚 Documentation

- **Complete Order Flow**: [COMPLETE_ORDER_FLOW.md](./COMPLETE_ORDER_FLOW.md)
- **Dashboard Integration**: [FOUR_DASHBOARD_INTEGRATION.md](./FOUR_DASHBOARD_INTEGRATION.md)
- **API Documentation**: Coming soon
- **WebSocket Events**: See FOUR_DASHBOARD_INTEGRATION.md

---

## 🛠️ Development Commands

### **Backend**

```bash
cd backend

# Development
npm run dev

# Build
npm run build

# Production
npm start

# Database
npx prisma migrate dev    # Create migration
npx prisma db push        # Push schema
npx prisma studio         # GUI database viewer
npx prisma generate       # Generate client
```

### **Frontend**

```bash
cd frontend

# Development
npm run dev

# Build
npm run build

# Production
npm start

# Lint
npm run lint
```

---

## 🎨 Customization

### **Change Brand Colors**

Edit `frontend/tailwind.config.ts`:

```typescript
colors: {
  primary: '#1e5a7d',  // Deep blue
  secondary: '#10b981', // Green
  // ... add your colors
}
```

### **Add New Dashboard Features**

1. Create API endpoint in `backend/src/modules/`
2. Create page in `frontend/src/app/`
3. Add to navigation in `DashboardLayout.tsx`
4. Add WebSocket events if needed

---

## 📞 Support

- **Issues**: Create GitHub issue
- **Email**: melesemuche70@gmail.com
- **Documentation**: Check `/docs` folder

---

## ✨ What Makes This Special?

✅ **Real-Time**: WebSocket integration across all dashboards
✅ **Professional**: Production-ready code quality
✅ **Secure**: JWT auth, rate limiting, input validation
✅ **Fast**: Optimized performance, caching, lazy loading
✅ **Mobile**: Fully responsive design
✅ **Modern**: Latest tech stack (Next.js 14, Prisma, TypeScript)
✅ **Complete**: All features working end-to-end

---

**🎉 You're all set! Start building your delivery empire!**

Need help? Check the documentation or create an issue.
