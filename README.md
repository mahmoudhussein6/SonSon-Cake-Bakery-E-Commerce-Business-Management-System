# SonSon Cake & Bakery — E-Commerce & Business Management System

A complete, bilingual (**Arabic RTL / English LTR**) luxury partial-3D e-commerce storefront and business management system for **SonSon Cake & Bakery** (Egypt, currency: **EGP**).

---

## Tech Stack

### Frontend (`client/`)
- **Core**: React 19, TypeScript, Vite, Tailwind CSS 4
- **Routing & Data**: React Router DOM 7, TanStack Query 5, Axios, Zustand 5
- **Forms & Validation**: React Hook Form, Zod, `@hookform/resolvers`
- **3D & Motion**: Three.js, `@react-three/fiber`, `@react-three/drei`, GSAP, Framer Motion
- **UI & Charts**: Lucide React, Sonner, Recharts, TanStack React Table, Day.js
- **i18n**: `i18next`, `react-i18next` (Arabic RTL / English LTR)

### Backend (`server/`)
- **Core**: Node.js, Express 5, TypeScript, MongoDB, Mongoose
- **Security & Auth**: JWT (HTTP-only cookies), `bcryptjs`, Helmet, CORS, `express-rate-limit`, Zod
- **Uploads**: Multer, Cloudinary (with automatic base64 dev fallback when Cloudinary env vars are empty)

---

## Project Structure

```text
sonson-cake-bakery/
├── client/
│   ├── public/images/
│   │   ├── brand-character.jpg      # Logo, favicon, hero fallback, splash, 404, loader
│   │   ├── brand-thankyou.jpg       # Thank You card (Home & Order Confirmation)
│   │   └── products/                # Studio bakery photography for catalog categories
│   └── src/
│       ├── components/
│       │   ├── 3d/                  # Lazy-loaded CakeScene, CakeModel, SceneLoader, SceneFallback
│       │   ├── common/              # MotionPrimitives, TiltCard, ProductCard, SplashScreen, ScrollToTopButton, StatusBadge, LanguageSwitcher
│       │   ├── layout/              # StorefrontLayout, AdminLayout (RTL/LTR safe)
│       │   └── ui/                  # Button, Card (with brand Spinner), Input, FormControls, Modal, SectionHeading
│       ├── features/
│       │   ├── storefront/          # Home, Menu, ProductDetails, CustomCakes, Offers, Cart, Checkout, OrderConfirmation, TrackOrder, ReviewsSection, About, Contact, NotFound
│       │   ├── dashboard/           # AdminLogin, DashboardOverview (Recharts)
│       │   ├── orders/              # Orders management, quote approval, delay history, manual WhatsApp orders
│       │   ├── products/            # Product CRUD, costs, images, availability
│       │   ├── categories/          # Category CRUD & ordering
│       │   ├── customers/           # Auto-synced customers by phone number
│       │   ├── offers/              # Seasonal & discount offers
│       │   ├── reviews/             # Customer rating & feedback moderation
│       │   ├── payments/            # Payment recording, partial payments, manual verification & refunds
│       │   ├── expenses/            # Operating expenses (packaging, delivery, electricity, other)
│       │   ├── reports/             # Daily/monthly sales & profit reporting
│       │   └── settings/            # Business info, delivery policy, payment instructions, 24/7 order pause toggle
│       ├── hooks/
│       ├── lib/                     # Axios API client & i18next config
│       ├── locales/                 # en.json, ar.json
│       ├── store/                   # Zustand cart & auth stores
│       ├── types/
│       └── utils/
├── server/
│   └── src/
│       ├── config/                  # env, db, cloudinary
│       ├── middlewares/             # auth, validate, errorHandler, notFound
│       ├── modules/
│       │   ├── auth/
│       │   ├── categories/
│       │   ├── customers/
│       │   ├── expenses/
│       │   ├── offers/
│       │   ├── orders/
│       │   ├── payments/
│       │   ├── products/
│       │   ├── reports/
│       │   ├── reviews/
│       │   └── settings/
│       ├── utils/                   # AppError, apiResponse, asyncHandler, orderNumber, upload, seed
│       ├── app.ts
│       └── server.ts
├── package.json
├── .gitignore
└── README.md
```

---

## Key Features

### Customer Storefront
- **Luxury Partial 3D Hero**: Procedural two-tier celebration cake built with React Three Fiber & Drei, studio lighting, shadows, rotation/float, pointer interaction, GSAP entrance, mobile complexity reduction, `prefers-reduced-motion` support, and static WebGL fallback. Properly code-split (`CakeScene` chunk is lazy-loaded only on Home & Custom Cakes).
- **Smooth Motion System**: Scroll-triggered staggered reveal animations (`Reveal`, `StaggerGroup`, `StaggerItem`), subtle 3D perspective hover cards (`TiltCard`), animated session splash screen, brand-character loading state across all async views, and floating scroll-to-top arrow.
- **Complete Shopping Flow**: 10 categories, product details with required/optional options & add-ons, persistent guest cart (no account required), guest checkout (`Cash`, `Vodafone Cash`, `InstaPay`), delivery or pickup, preferred scheduling, custom cake quotation requests with reference image upload, unique order numbers (`SON-YYYYMMDD-001`), order tracking (order number + phone), branded 404 page, and customer ratings & feedback submission.

### Admin Dashboard (`/admin`)
- Protected JWT HTTP-only cookie authentication (RTL/LTR responsive sidebar).
- Overview KPIs & Recharts visualizations with date-range filters.
- Order management with manual WhatsApp order creation, custom cake quote approval, status updates, and delay history tracking.
- Product, category, customer, offer, and **review moderation** (approve/hide/feature/delete) management.
- Payment tracking supporting partial payments, refunds, and **manual verification** for electronic payments.
- Operating expense tracking and financial reporting.
- Settings page including 24/7 order acceptance pause toggle and configurable message.

---

## Quick Start

### 1. Configure Environment Variables

**PowerShell:**
```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

**Windows CMD:**
```cmd
copy server\.env.example server\.env
copy client\.env.example client\.env
```

Set `MONGODB_URI`, `JWT_SECRET`, and (optionally) `CLOUDINARY_*` credentials in `server/.env`.

### 2. Seed the Database

Seeds all **10 categories**, exact EGP product prices, product/category images, seasonal New Year offers, default settings (including branding image URLs), and the initial owner admin account (idempotent — safe to re-run):

```powershell
npm run seed --prefix server
```

Default dev seed credentials (override in `server/.env` before seeding):
- Email: `SEED_ADMIN_EMAIL` (default: `admin@sonsonbakery.com`)
- Password: `SEED_ADMIN_PASSWORD` (default: `ChangeMe123!`)

### 3. Run in Development

From the root directory:

```powershell
npm run dev
```

- **Storefront**: `http://localhost:5173`
- **Admin Dashboard**: `http://localhost:5173/admin`
- **API Health Check**: `http://localhost:5000/api/health`

### 4. Production Builds

```powershell
npm run build
```

---

## Main API Routes

| Prefix | Purpose |
|---|---|
| `/api/health` | Service health check |
| `/api/auth` | Admin login, logout, profile, password change |
| `/api/categories` | Public list & admin CRUD + image upload |
| `/api/products` | Public catalog (costs hidden) & admin CRUD + multi-image upload |
| `/api/customers` | Auto-created/updated by phone; admin search & order history |
| `/api/orders` | Guest checkout, custom cake quotes, tracking, manual WhatsApp orders, delay history |
| `/api/payments` | Multiple payments/refunds per order & manual verification |
| `/api/offers` | Seasonal & discount offers with server-side validation |
| `/api/reviews` | Public approved reviews, submission (pending approval), admin moderation |
| `/api/expenses` | Operating expenses with optional receipt upload |
| `/api/reports` | Dashboard overview & financial profit reports |
| `/api/settings` | Store info, delivery policy, payment instructions, order acceptance toggle |

---

## Financial Recognition Rules

- **Recognized Profit** = `Recognized Sales − Product Cost Snapshots − Operating Expenses`
- **Recognized Sales** include only `completed` and `delivered` orders (cancelled orders are excluded).
- **Uncompleted Orders & Deposits** are reported separately.
- **Pending/Unverified Payments** (Vodafone Cash / InstaPay awaiting manual verification) are never counted as received cash.
- **Historical Cost Snapshots**: Each order stores `unitCostSnapshot` and `totalCostSnapshot` so future price/cost changes never alter historical reports.
- **No Double-Counting**: Raw material costs included in product cost snapshots should not be re-entered as separate operating expenses.

---

## Pending Confirmations

- Caramel sauce option in *New Year Offers — Boxes* (`isActive: false`, `needsConfirmation: true`).
- Offer 3 item name `"Dipsabto Cup"` (`needsConfirmation: true`).
- Custom cake sizes and serving estimates (`needsConfirmation: true`).
- Delivery fee policy defaults to `manual` until configured by the owner in **Admin → Settings**.
- Pickup location and InstaPay handle are left empty for the owner to configure in **Admin → Settings**.
- Note on product images: *New Year Offers — Boxes*, *Cookie Casserole*, and *Custom Cakes* currently share generated category imagery until custom photos are uploaded via **Admin → Products**.
