# VIVAAN — Premium Ride-On & Toy Store E-Commerce Platform

A full-stack, responsive e-commerce web application built for **VIVAAN**, featuring the real uploaded catalog of **14 electric ride-on 4×4 jeeps & excavator trucks**, smooth sliding animations, dynamic search & filtering, persistent shopping cart, **WhatsApp ordering (`+91 85904 55472`)**, and a secure **role-based Admin Dashboard**.

---

## Highlights & Features

- **Real Uploaded Product Catalog Only (14 Models)**:
  1. `ET-601` — Elvish Electric JCB Excavator Truck
  2. `MJ136N-FM` — Baybee Rubico Big Size 4×4 Jeep
  3. `MJ137N-FM` — Baybee Rampage Big Size 4×4 Jeep
  4. `MJ175-FM` — Baybee Offroad 4×4 Jeep
  5. `MJ176-FM` — Baybee Offroad 4×4 Multimedia Jeep
  6. `MJ177-FM` — Baybee Offroad 4×4 Swing Jeep
  7. `MJ178P-FM` — Baybee Painted 4×4 Police Jeep
  8. `MJ178-FM` — Baybee 4×4 Police Jeep
  9. `MJ180-FM` — Baybee Classic 4×4 Jeep
  10. `MJ197-FM` — Baybee Zenvor 4×4 Jeep
  11. `MJ203-FM` — Baybee PDRD 4×4 Jeep
  12. `MJ204-FM` — Baybee Big Size UTV RXP 4×4 Jeep
  13. `PL3333 MP` — Playland Matte Painted 4×4 Thar Jeep
  14. `R-2188` — Littlepup Dual Control 4×4 Jeep
- **Sliding Animations & Polished UI**:
  - Directional auto-playing **Hero Carousel** with Ken Burns zoom, pause-on-hover, progress bar indicators & manual navigation
  - Infinite **sliding highlight marquee ticker**
  - Smooth horizontal **Product Carousels** (Featured, Best Sellers, New Arrivals, Trending) with prev/next arrows & snap scroll
  - **Quick-View Modal** & **Fullscreen Image Lightbox**
  - Scroll-reveal micro-interactions powered by **Framer Motion**
- **Complete Shopping & WhatsApp Checkout**:
  - Live search, category/price/age/brand/stock filters, sorting & pagination (URL-synced)
  - Persistent `localStorage` cart + slide-over Cart Drawer + Wishlist + Recently Viewed + Product Sharing + Customer Reviews
  - **WhatsApp Order Integration**: Creates a real `pending` order enquiry in the backend database with unique ref (`VIV-2026-XXXX-XXX`), opens official `https://wa.me/918590455472?text=...` with pre-filled customer & itemized order details, and clearly notes that the order is **not confirmed** until sent in WhatsApp and verified by the shop.
  - Shop WhatsApp number is configurable live in **Admin Dashboard → Store Settings**.
- **Full Admin Dashboard (`/admin`)**:
  - Secure `scrypt` password hashing + HMAC-SHA256 JWT tokens + RBAC (`admin` & `staff`)
  - Dashboard overview KPIs, sales recorded, order pipeline breakdown & low-stock alerts
  - Product CRUD with multi-image upload (`/api/admin/upload`), pricing/discounts, stock & live Featured/Trending/Visibility toggles
  - Order Management (view enquiries, add manual/WhatsApp orders, filter/search, update status: `pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled`)
  - Category Management, Homepage Hero/Promo Banner Management, Contact Messages & Newsletter Subscribers, Team Role Management, and Global Store Settings.

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React, React Router v7, Vite
- **Backend**: Node.js 24, Express.js 4, Zod validation, Multer image uploads, Helmet, CORS, Rate Limiting
- **Database**:
  - **Out-of-the-box local persistence**: Built-in `node:sqlite` (`server/data/vivaan.sqlite`, WAL mode, foreign keys, zero external DB daemon needed).
  - **Production cloud note**: `.env.example` includes `MONGODB_URI` and Cloudinary keys if you later migrate storage to MongoDB Atlas & Cloudinary.

---

## Local Setup & Running

### 1. Configure Environment

Copy `.env.example` to `server/.env` (already pre-configured for local development with WhatsApp `+91 85904 55472`):

```bash
cp .env.example server/.env
```

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Seed Database (14 uploaded products, categories, banners, reviews & sample orders)

```bash
npm --prefix server run seed -- --force
```

### 4. Run in Development

Start backend API (`http://localhost:5001`):
```bash
npm run dev:server
```

In another terminal, start frontend (`http://localhost:5173`):
```bash
npm run dev:client
```

### 5. Production Build & Single-Server Start

```bash
npm run build
npm start
```

The Express server automatically serves `client/dist` alongside `/api/*` and `/uploads/*` on `http://localhost:5001`.

---

## Default Admin Credentials

Change these immediately after your first login or via environment variables before deploying!

| Role  | Email              | Password           | Access Scope                                      |
|-------|--------------------|--------------------|---------------------------------------------------|
| Admin | `admin@vivaan.in`  | `VivaanAdmin@2026` | Full access (settings, users, delete orders/cats) |
| Staff | `staff@vivaan.in`  | `VivaanStaff@2026` | Products, orders, banners, messages               |

---

## Key API Endpoints

- **Public Storefront**: `GET /api/homepage`, `GET /api/settings`, `GET /api/categories`, `GET /api/filters`, `GET /api/products`, `GET /api/products/:slug`, `GET /api/products-by-ids`, `POST /api/products/:id/reviews`, `POST /api/orders/enquiry`, `POST /api/contact`, `POST /api/newsletter`
- **Auth**: `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/change-password`
- **Protected Admin (`/api/admin/*`)**: `/dashboard`, `/upload`, `/products`, `/categories`, `/orders`, `/banners`, `/settings`, `/messages`, `/users`

---

## Security Notes

- Strong `scrypt` per-user salted password hashing with `crypto.timingSafeEqual`
- Login endpoint rate-limited (25 requests / 15 min)
- All admin routes protected by JWT verification + role-based middleware
- Zod input validation on every public & admin write endpoint
- Upload validation restricted to image MIME types (`jpg`, `png`, `webp`, `gif`), max 8 MB per file
- Keep `server/.env` and strong `JWT_SECRET` out of version control
