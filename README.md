# 🍇 Berry Delivery — Monorepo

Fast, reliable delivery across Ethiopia. Built with Node.js, Next.js, Prisma, and Tailwind CSS.

---

## Repository structure

```
berry-delivery/
├── backend/        Node.js + Express + Prisma (Modular Monolith)
└── frontend/       Next.js 14 App Router
```

---

## Quick start

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 20 |
| PostgreSQL | ≥ 15 |
| Redis | ≥ 7 |
| pnpm / npm | latest |

---

### 1 — Backend

```bash
cd berry-delivery/backend
cp .env.example .env        # fill in DATABASE_URL, REDIS_URL, JWT_SECRET, etc.
npm install
npm run db:generate          # prisma generate
npm run db:migrate           # run migrations
npm run dev                  # starts on http://localhost:4000
```

#### API overview

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/request-otp` | — | Send OTP to phone |
| POST | `/api/auth/verify-otp` | — | Verify OTP, receive tokens |
| POST | `/api/auth/refresh` | — | Rotate refresh token |
| POST | `/api/auth/logout` | — | Revoke refresh token |
| GET  | `/api/auth/me` | JWT | Get profile |
| GET  | `/api/products` | — | List products |
| GET  | `/api/products/:id` | — | Get product |
| POST | `/api/products` | VENDOR | Create product |
| POST | `/api/orders` | CUSTOMER | Place order |
| GET  | `/api/orders` | JWT | List my orders |
| GET  | `/api/orders/:id` | JWT | Order detail |
| PATCH| `/api/orders/:id/status` | VENDOR/DRIVER/ADMIN | Update status |
| POST | `/api/payments/initiate` | JWT | Initiate payment |
| POST | `/api/payments/webhook/chapa` | — | Chapa webhook |
| POST | `/api/payments/webhook/stripe` | — | Stripe webhook |
| GET  | `/health` | — | Health check |

---

### 2 — Frontend

```bash
cd berry-delivery/frontend
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL
npm install
npm run dev                  # starts on http://localhost:3000
```

#### Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page (Hero, Features, How it Works, Payments, etc.) |
| `/terms` | Terms of Service |
| `/privacy` | Privacy Policy |

---

## Architecture decisions

- **Modular Monolith** — domain modules (`auth`, `catalog`, `order`, `payment`) are self-contained but run in one process. Easy to extract to microservices later.
- **Idempotency keys** — every order carries a client-generated `idempotencyKey` to prevent double-orders on network retries.
- **OTP via Redis** — short-lived (5 min) OTP codes are stored in Redis, never in the DB.
- **JWT + Refresh token rotation** — access tokens are short-lived; refresh tokens are persisted in Postgres and rotated on each use.
- **Gateway pattern** — `payment.gateway.ts` routes to Chapa, Stripe, Telebirr, CBE, or COD through a single `initiatePayment()` function.

---

## Payment providers

| Provider | Currency | Type |
|----------|----------|------|
| Telebirr | ETB | Mobile money |
| CBE Birr | ETB | Mobile banking |
| Chapa | ETB | Payment gateway |
| Stripe | USD / multi | International cards |
| Cash on Delivery | ETB | In-person |

---

## Environment variables

See [`backend/.env.example`](./backend/.env.example) and [`frontend/.env.example`](./frontend/.env.example) for the full list.

---

## License

MIT © Berry Delivery
# Delivery-system1
