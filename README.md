# Pin 品 — Next.js 14 + MedusaJS v2 + Supabase

Storefront for **Pin 品** (@pinbyeve), a small-batch bakery selling choux towers and boxes, whole cakes, roulades, loaves and tarts. Custom **Next.js 14 App Router** frontend styled with **Tailwind CSS**, powered by a **MedusaJS v2** commerce engine, embedded **Admin Dashboard**, and **Supabase PostgreSQL**.

---

## 🏗️ Architecture Overview

```mermaid
flowchart LR
    A["Next.js 14 Storefront<br/>(Tailwind CSS)<br/>:3000"] <-->|REST API| B["MedusaJS v2 Engine<br/>:9001"]
    C["Medusa Admin Dashboard<br/>:9001/app"] <--> B
    B <-->|PostgreSQL + SSL| D["Supabase Cloud Database<br/>db.jvhvfbcpqvbfbebofact.supabase.co"]
```

- **Storefront (`storefront/`)**: Next.js 14 App Router frontend for the Pin 品 menu — build-your-own choux box, product search, category filtering, size-tiered pricing, cart drawer and interactive checkout.
- **Backend (`backend/`)**: MedusaJS v2 headless commerce engine. Includes API routes for products, carts, orders, customers, and auth.
- **Admin Dashboard**: Built into Medusa v2 at `http://localhost:9001/app` for managing products, inventory, prices, and orders.
- **Database**: Remote PostgreSQL database hosted on Supabase with SSL connection options configured.

---

## 🚀 Quick Start Guide

### 1. Configure your Supabase Database Password

Open `backend/apps/backend/.env` and replace `[YOUR-PASSWORD]` with your actual Supabase database password:

```env
DATABASE_URL=postgresql://postgres:DLWTfSRBlUJFRnXA@db.jvhvfbcpqvbfbebofact.supabase.co:5432/postgres
```

### 2. Admin Credentials

Database migrations and initial data seeding have already been completed on your Supabase instance.
An administrator account is ready for logging into the dashboard:

- **Admin URL**: [http://localhost:9001/app](http://localhost:9001/app)
- **Email**: `admin@medusa-store.com`
- **Password**: `supersecret123`

To create additional admin users anytime:
```bash
cd backend/apps/backend
npx medusa user --email another@store.com --password securepassword
```

### 3. Launch the Applications

You can run the storefront and backend in separate terminals:

**Terminal 1 — Storefront:**
```bash
cd storefront
npm run dev
```
👉 Open [http://localhost:3000](http://localhost:3000) to view the storefront.

**Terminal 2 — Medusa Backend & Admin:**
```bash
cd backend
npm run dev
```
👉 Open [http://localhost:9001/app](http://localhost:9001/app) to access the **Medusa Admin Dashboard**.

---

## 🛍️ Storefront Features

- **Build-your-own choux box (hero)**: pick a box (Mini Tower 33pc, Regular Tower 11pc, Tasting Box 6pc, Mini Choux Box 12pc), then tick up to 3 flavours — 6 for the tasting box. The piece split and price update live, and the configured box goes straight into the cart.
- **Product Catalog**: 17 items transcribed from the printed menu, in **RM**. Instant text search, category tabs (Choux, Cakes, Roulade, Loaf + Tart, Custom Cakes) and sorting.
- **Size-tiered pricing**: cakes and roulades carry per-size prices (`6" / 8"`, `6" / 12"`); choosing a size in the product sheet reprices the line.
- **Custom cake enquiry**: the menu's "submit a design reference" flow as a real form — flavour, size, date, reference link and notes, with a live preview of the message to copy or send.
- **Graceful Fallback Mode**: if the Medusa backend is offline, the storefront serves the built-in Pin catalogue so browsing and checkout still work.
- **Product Detail Sheet**: gallery, size tiers, flavour picker, quantity, and RM totals.
- **Slide-over Cart Drawer**:
  - Live progress bar towards free delivery (orders over `RM 250`).
  - Promo code support (`PIN10` for 10% off).
  - Flavour and size shown on each line; quantity controls and removal.
  - Cart state persisted in `localStorage`.
- **Checkout Modal**:
  - Step 1: self-collect vs Lalamove delivery, with live geocoded fare quotes.
  - Step 2: order review, payment method, totals.
  - Step 3: confirmation with order number.
- **Illustrated product art**: `src/components/art/ProductArt.tsx` draws each item as flat SVG in the brand palette. Real photographs (from Medusa) take over automatically whenever a `thumbnail` is present.

### Brand tokens

Defined in `tailwind.config.ts` and `src/app/globals.css`, sampled from the printed menu artwork:

| Token | Value | Use |
|---|---|---|
| `paper` | `#F7F3E9` | page background |
| `cream` | `#FCFAF4` | card surfaces |
| `butter` | `#F6E48C` / `deep #EBD071` / `honey #D8B44F` | scallops, accents, secondary CTA |
| `ink` | `#3A352E` / `soft #575046` | headings, primary CTA, footer |
| `taupe` | `#6E655A` / `soft #8E857A` / `greige #A8A093` | body text, muted text |
| `line` | `#E4DCCB` | hairline borders |

Type is **Playfair Display** (display) with **EB Garamond** (body), loaded via `next/font`. The scalloped butter edge that frames every printed page is reproduced as `.scallop-top` / `.scallop-bottom`.

Store details that are not printed on the menu — collection address, hours, lead time, email, WhatsApp — live in `src/lib/store.ts` and can be overridden with `NEXT_PUBLIC_STORE_*` / `NEXT_PUBLIC_WHATSAPP` in `storefront/.env.local`. They are marked `TODO` there and should be confirmed with Pin before launch.

---

## 📁 Project Structure

```
medusa-store/
├── backend/
│   ├── apps/
│   │   └── backend/
│   │       ├── .env                 # Database URL (Supabase) and secrets
│   │       ├── medusa-config.ts     # Medusa config (Supabase SSL & CORS)
│   │       ├── src/                 # Custom Medusa workflows, modules & API routes
│   │       └── package.json
│   ├── package.json
│   └── turbo.json
├── storefront/
│   ├── src/
│   │   ├── app/                     # Next.js 14 App Router (layout, page, globals.css)
│   │   ├── components/              # Header, Hero, ProductGrid, ProductCard, CartDrawer, etc.
│   │   ├── context/                 # CartContext (localStorage cart, promo codes, toast notifications)
│   │   ├── lib/                     # medusa.ts (Medusa API client & fallback data)
│   │   └── types/                   # TypeScript interfaces
│   ├── tailwind.config.ts           # Tailwind CSS theme configuration
│   ├── next.config.mjs
│   └── package.json
├── package.json                     # Root orchestrator scripts
└── README.md
```
