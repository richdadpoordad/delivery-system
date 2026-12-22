# 🫐 Berry Delivery

A modern Ethiopian food delivery platform that connects **customers**, **vendors**, **drivers**, and **admins** in one comprehensive system. Built with Next.js 14, Express, TypeScript, and Prisma.

> **Status:** ✅ Fully Operational | 📚 [Complete Documentation](./docs/README.md)

---

## 📚 Documentation

**→ [View Complete Documentation Index](./docs/README.md)**

The `/docs` folder contains **56 comprehensive guides** covering:
- 🚀 Quick Start & Setup
- 👨‍💻 Developer Guides (Full Stack + Frontend + Backend)
- 🗄️ Database Setup & Configuration
- 🔐 Authentication & Google OAuth
- 📧 Email Configuration (Brevo)
- 🤖 AI Features Integration
- 🚢 Production Deployment
- 🐛 Troubleshooting & Error Fixes
- 📊 System Status Reports

**Most Important Docs:**
- [FULLSTACK_DEVELOPER_MASTERY_GUIDE.md](./docs/FULLSTACK_DEVELOPER_MASTERY_GUIDE.md) - Complete development guide
- [START_SERVERS.md](./docs/START_SERVERS.md) - How to run the system
- [DEPLOYMENT_GUIDE.md](./docs/DEPLOYMENT_GUIDE.md) - Production deployment
- [COMPLETE_SYSTEM_STATUS.md](./docs/COMPLETE_SYSTEM_STATUS.md) - Current status

---

## ✨ Features

### 👤 Customer
- Phone number + OTP sign-in
- Browse, search, and filter products and vendors
- Cart and checkout with saved addresses
- Pay with Telebirr, CBE Birr, Chapa, card, or Cash on Delivery
- Live order tracking with driver location and ETA
- Order history, cancellation, refunds, and ratings

### 🏪 Vendor
- Manage products, categories, images, and stock
- Receive, accept, and prepare orders
- Sales and earnings overview, payout history
- Store settings (hours, delivery area, cancellation window)

### 🛵 Driver
- Online/offline availability
- Accept or reject delivery requests
- Navigation, pickup and delivery confirmation
- Background GPS tracking
- Earnings, history, and cash-on-delivery remittance

### 🛡️ Admin
- KPI dashboard (orders, revenue, active drivers, failed payments)
- Approve and manage vendors, drivers, and customers
- Live map of drivers and active deliveries
- Orders, payments, refunds, and reconciliation
- Delivery fee rules, promo codes, and announcements
- Reports export and audit log

---

## 🔄 Order Lifecycle

```
CREATED → PAYMENT_PENDING → PAID → DRIVER_ASSIGNED → OUT_FOR_DELIVERY → DELIVERED
```

Failure states: `CANCELLED`, `FAILED`, `RETURNED`

---

## 🏗️ Architecture

```
Clients (Web + Mobile)
        │
   API Gateway  ── auth, rate limiting, routing
        │
 ┌──────┼─────────┬───────────┬──────────┬──────────────┐
 Auth   Catalog   Orders    Delivery   Payments   Notifications
 │        │         │          │          │             │
 └────────┴────PostgreSQL · Redis · Message queue · S3───┘
```

Event-driven flow: `OrderCreated` → `PaymentSucceeded` → `DriverAssigned` → `OrderDelivered`.

> The MVP can start as a **modular monolith** and be split into microservices as traffic grows.

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Web frontend | React, Next.js |
| Mobile | React Native / Expo |
| Backend | Node.js, NestJS (or Express + TypeScript) |
| Database | PostgreSQL |
| Cache | Redis |
| Queue / events | RabbitMQ or Kafka |
| Maps | Mapbox or Google Maps |
| Storage | AWS S3 (or equivalent) |
| Payments | Telebirr, CBE Birr, Chapa, SantimPay, Stripe |
| Auth | JWT + phone OTP |
| Monitoring | Prometheus, Grafana, ELK |

---

## 📁 Project Structure

```
berry-delivery/
├── backend/        # API (auth, catalog, orders, delivery, payments)
├── frontend/       # Customer web app + vendor/admin dashboards
├── mobile/         # Customer and driver apps
├── docs/           # Architecture, API spec, diagrams
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- Redis (optional for caching)

### 1. Clone the repository
```bash
git clone https://github.com/YOUR-USERNAME/berry-delivery.git
cd berry-delivery
```

### 2. Configure environment variables
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```
Then fill in the values (see [Environment Variables](#-environment-variables)).

### 3. Install dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4. Set up the database
```bash
cd backend
npx prisma migrate dev
npx prisma db seed
```

### 5. Run the apps
```bash
# backend
cd backend && npm run dev

# frontend (new terminal)
cd frontend && npm run dev
```

- Frontend: http://localhost:3001
- API: http://localhost:4000/api

## 📦 Deployment

For production deployment, see the deployment guides in the `docs/` folder.

---

## 🔐 Environment Variables

**Backend (`backend/.env`)**

| Variable | Description |
|---|---|
| `NODE_ENV` | `development` / `production` |
| `PORT` | API port |
| `CLIENT_URL` | Frontend URL (CORS) |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_ACCESS_SECRET` | Access token secret |
| `JWT_REFRESH_SECRET` | Refresh token secret |
| `SMS_API_KEY` | SMS gateway key (OTP) |
| `CHAPA_SECRET_KEY` | Chapa payments |
| `TELEBIRR_APP_KEY` | Telebirr payments |
| `STRIPE_SECRET_KEY` | Card payments |
| `PAYMENT_WEBHOOK_SECRET` | Webhook signature validation |
| `S3_BUCKET` / `S3_ACCESS_KEY` / `S3_SECRET_KEY` | Image storage |
| `MAPS_API_KEY` | Maps and geocoding |

**Frontend (`frontend/.env.local`)**

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |
| `NEXT_PUBLIC_MAPS_KEY` | Public maps key (restrict by domain) |

> ⚠️ Never commit `.env` files. Only `.env.example` belongs in the repository.

---

## 📡 API Overview

Base path: `/api/v1`

| Group | Example endpoints |
|---|---|
| Auth | `POST /auth/send-otp`, `POST /auth/verify-otp`, `POST /auth/refresh`, `POST /auth/logout` |
| Products | `GET /products`, `GET /products/:id`, `POST /vendor/:id/products`, `PUT /products/:id`, `DELETE /products/:id` |
| Orders | `POST /orders` (with `Idempotency-Key`), `GET /orders`, `PATCH /orders/:id/status`, `POST /orders/:id/cancel` |
| Delivery | `POST /delivery/:orderId/accept`, `POST /delivery/location`, `GET /delivery/:orderId/tracking` |
| Payments | `POST /payments/initiate`, `POST /payments/webhook/:provider`, `POST /payments/:id/refund` |
| Admin | `GET /admin/stats`, `PATCH /admin/vendors/:id/approve`, `PATCH /admin/drivers/:id/approve` |

Full interactive docs (Swagger/OpenAPI) will be available at `/api/docs`.

---

## 🔒 Security

- TLS everywhere, secure headers (Helmet), strict CORS
- Rate limiting, especially on OTP and login endpoints
- Hashed OTPs with expiry, short-lived access tokens, rotating refresh tokens
- Role-based access control (customer, vendor, driver, admin)
- Input validation on every request, parameterized queries
- Webhook signature (HMAC) verification and idempotent processing
- No raw card data stored; tokenization through payment gateways

---

## 🧪 Testing

```bash
cd backend
npm run test          # unit tests
npm run test:e2e      # integration tests
```

---

## 🗺️ Roadmap

- [x] System architecture and MVP documents
- [ ] Authentication (phone OTP, roles)
- [ ] Product catalog and vendor dashboard
- [ ] Orders and checkout
- [ ] Payments (Cash on Delivery, Chapa, Telebirr)
- [ ] Driver app, assignment, and live tracking
- [ ] Admin dashboard
- [ ] Push and SMS notifications
- [ ] Payouts, commissions, and reconciliation
- [ ] Ratings, promo codes, and reports
- [ ] CI/CD and production deployment

---

## 🤝 Contributing

1. Fork the repository
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

## 📬 Contact

**Your Name**
- GitHub: [@YOUR-USERNAME](https://github.com/YOUR-USERNAME)
- Email: you@example.com

⭐ If you find this project useful, please give it a star.


---

## 📚 Additional Resources

### Documentation
- **Complete Docs Index**: [docs/README.md](./docs/README.md) - All 56 documentation files organized by category
- **Developer Guide**: [docs/FULLSTACK_DEVELOPER_MASTERY_GUIDE.md](./docs/FULLSTACK_DEVELOPER_MASTERY_GUIDE.md)
- **Quick Start**: [docs/START_SERVERS.md](./docs/START_SERVERS.md)
- **Deployment**: [docs/DEPLOYMENT_GUIDE.md](./docs/DEPLOYMENT_GUIDE.md)

### Key Features Documentation
- **Google OAuth**: [docs/GOOGLE_OAUTH_IMPLEMENTATION.md](./docs/GOOGLE_OAUTH_IMPLEMENTATION.md)
- **Email Setup**: [docs/EMAIL_SETUP_GUIDE.md](./docs/EMAIL_SETUP_GUIDE.md)
- **AI Features**: [docs/AI_INTEGRATION_FULLSTACK_ROADMAP.md](./docs/AI_INTEGRATION_FULLSTACK_ROADMAP.md)
- **Database**: [docs/DATABASE_SETUP_INSTRUCTIONS.md](./docs/DATABASE_SETUP_INSTRUCTIONS.md)

### Troubleshooting
- **All Fixes**: [docs/ALL_ERRORS_FIXED_SUMMARY.md](./docs/ALL_ERRORS_FIXED_SUMMARY.md)
- **System Status**: [docs/COMPLETE_SYSTEM_STATUS.md](./docs/COMPLETE_SYSTEM_STATUS.md)

---

## 🎯 Recent Updates

### December 2026
- ✅ Google OAuth with separate signup/login flows
- ✅ Email service optimization (Brevo REST API)
- ✅ Dashboard performance: 20-30x faster loading
- ✅ Ethiopian phone validation with duplicate prevention
- ✅ Consolidated environment variables
- ✅ Complete documentation index

See [docs/COMPLETE_SYSTEM_STATUS.md](./docs/COMPLETE_SYSTEM_STATUS.md) for full changelog.

---

## 📄 License

MIT

---

## 👥 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

Please read our documentation in [docs/](./docs/) before contributing.

---

## 📧 Contact & Support

- **Documentation**: [docs/README.md](./docs/README.md)
- **Issues**: Create an issue on GitHub
- **Questions**: Check [docs/ALL_ERRORS_FIXED_SUMMARY.md](./docs/ALL_ERRORS_FIXED_SUMMARY.md) first

---

**Built with ❤️ for Ethiopian food delivery**  
**Last Updated**: December 17, 2026
