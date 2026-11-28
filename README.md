<div align="center">

# ShopSphere

**A full-stack, database-backed e-commerce MVP built with the Next.js App Router.**

<p>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16.4.6-000000?logo=nextdotjs" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="Drizzle ORM" src="https://img.shields.io/badge/Drizzle_ORM-0.45-C5F74F?logo=drizzle" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" />
  <img alt="Better Auth" src="https://img.shields.io/badge/Better_Auth-1.7-00B3B3" />
</p>

[Catalog](#features) · [Quick start](#quick-start) · [API docs](#api-reference) · [Troubleshooting](#troubleshooting)

</div>

---

## Overview

ShopSphere is a working e-commerce storefront, not a static UI mockup. Products, categories, users, carts, wishlists, addresses, orders, reviews and return requests are all persisted in PostgreSQL through Drizzle ORM. Authentication and sessions are handled by Better Auth, and the checkout flow is a **mock/COD** flow — no real payment is collected.

## Features

- **Storefront** — category browsing, product listing with filters (category, price, sorting), product detail pages with variants and reviews.
- **Authentication** — email/password sign-up and sign-in, password reset (via Resend in production; logged to the server console in dev), protected routes.
- **Cart & wishlist** — guest cart in `localStorage` that syncs into the database on sign-in; authenticated cart and wishlist managed through API routes.
- **Account** — profile editing and saved addresses (create, list, update, delete, default address).
- **Checkout** — saved address selection, mock payment methods (`cod_mock`, `mock_card`), delivery options (`standard`, `express`) and demo coupons (`SPHERE10`, `LUXE500`).
- **Orders** — order history, owner-only order details, order confirmation, tracking timeline with MVP auto-progress, and cancellation/return requests.
- **Reviews** — authenticated product reviews with optional image upload to ImageKit.
- **Developer experience** — generated OpenAPI spec and embedded Swagger UI at `/api-docs`, Drizzle Studio for database inspection, strict TypeScript throughout.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.4.6 (App Router, Cache Components, Turbopack) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4, shadcn/ui, Radix UI, lucide-react |
| Database | PostgreSQL 16 + Drizzle ORM / drizzle-kit |
| Auth | Better Auth with a Better Auth session cookie |
| Validation | Zod |
| Forms & toasts | react-hook-form, Sonner |
| API docs | next-swagger-doc + swagger-ui-react |
| Images | Next/Image with ImageKit and Unsplash remote patterns |

## Quick start

### Prerequisites

- **Node.js 20.9+** and npm
- **Docker** (for local PostgreSQL) or an existing PostgreSQL database

### 1. Clone and install

```bash
git clone https://github.com/akash-yadav-hack/shophsphere-ecommerce.git
cd shophsphere-ecommerce
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Then edit `.env.local`. At minimum, set `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL`. See the [environment variable reference](#environment-variables).

> **Note:** the seed script reads `.env.local` directly, so keep your database URL there.

### 3. Start PostgreSQL

With Docker (matches the defaults below):

```bash
docker run --name shophsphere-postgres -e POSTGRES_USER=shophsphere -e POSTGRES_PASSWORD=shophsphere -e POSTGRES_DB=shophsphere -p 5434:5432 -d postgres:16
```

Set the matching connection string in `.env.local`:

```env
DATABASE_URL="postgresql://shophsphere:shophsphere@localhost:5434/shophsphere"
```

### 4. Migrate and seed

```bash
npm run db:migrate
npm run db:seed
```

`db:migrate` applies the checked-in SQL in `drizzle/`. Run `npm run db:generate` only when you change the schema and need a new migration. The seed loads 5 categories, 18 products, variants, images, reviews and a demo reviewer user.

### 5. Run the app

```bash
npm run dev
```

| URL | What it is |
|---|---|
| <http://localhost:3000> | Storefront |
| <http://localhost:3000/sign-up> | Create an account to test protected flows |
| <http://localhost:3000/api-docs> | Swagger UI for the API |
| <http://localhost:3000/api/openapi> | Raw OpenAPI JSON |

There is no seeded login password — create your own account at `/sign-up`. Orders, addresses and the wishlist require sign-in.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Yes | Public app URL, e.g. `http://localhost:3000` |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | Yes | Long random secret used to sign sessions |
| `BETTER_AUTH_URL` | Yes | Auth base URL; usually the same as `NEXT_PUBLIC_APP_URL` |
| `RESEND_API_KEY` | No | Password-reset emails; when omitted, dev reset links are printed to the server console |
| `EMAIL_FROM` | No | From address for password-reset emails |
| `IMAGEKIT_PUBLIC_KEY` | No | Review image uploads |
| `IMAGEKIT_PRIVATE_KEY` | No | Review image uploads |
| `IMAGEKIT_URL_ENDPOINT` | No | Review image uploads |

`.env*` files are gitignored (except `.env.example`) — never commit real secrets.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Drizzle SQL from schema changes |
| `npm run db:migrate` | Apply migrations |
| `npm run db:push` | Push the schema directly (dev only) |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run db:seed` | Load demo catalog and content |

## Project structure

```text
src/
├── app/                     # App Router pages and API route handlers
│   ├── api/                 # Route Handlers: src/app/api/<route>/route.ts
│   ├── account/             # Profile and saved addresses
│   ├── products/, categories/
│   ├── cart/, checkout/, wishlist/
│   ├── orders/, order-success/, returns/
│   ├── api-docs/            # Swagger UI page
│   └── auth pages           # sign-in, sign-up, forgot/reset password
├── components/              # cart, home, layout, products, ui (shadcn)
├── db/                      # Drizzle schema and database client
├── lib/                     # auth, catalog, cart, orders, addresses, OpenAPI spec
scripts/seed.mjs             # Demo data seeder (reads .env.local)
drizzle/                     # Generated SQL migrations
```

## API reference

The full, always-current contract lives in **Swagger UI at `/api-docs`** and in `src/lib/openapi.ts` (served as JSON at `/api/openapi`). Route Handlers follow one rule: files at `src/app/api/<route>/route.ts` export HTTP methods as functions (`GET`, `POST`, `PATCH`, `DELETE`), and dynamic segments use `[id]`, `[slug]`, `[itemId]`, `[productId]`. Better Auth owns `/api/auth/[...all]`.

| Endpoint | Methods | Notes |
|---|---|---|
| `/api/auth/[...all]` | GET, POST | Better Auth catch-all |
| `/api/account/profile` | GET, PATCH | Current user's profile |
| `/api/account/addresses` | GET, POST | List/create saved addresses |
| `/api/account/addresses/{id}` | PATCH, DELETE | Update/delete an own address |
| `/api/addresses`, `/api/addresses/{id}` | GET, POST, PATCH, DELETE | Compatibility aliases |
| `/api/cart`, `/api/cart/sync`, `/api/cart/items/{itemId}` | GET, POST, PATCH, DELETE | DB cart for signed-in users; sync guest cart |
| `/api/wishlist`, `/api/wishlist/{productId}` | GET, POST, DELETE | Wishlist |
| `/api/orders`, `/api/orders/checkout` | GET, POST | Order history and mock checkout |
| `/api/orders/{id}`, `/api/orders/{id}/tracking`, `/api/orders/{id}/cancel` | GET, POST, PATCH | Owner-only order detail, tracking, cancellation |
| `/api/returns` | GET, POST | Return/cancel requests |
| `/api/products/{slug}/reviews` | POST | Authenticated review with optional image |
| `/api/openapi` | GET | OpenAPI JSON |

Protected endpoints require the `better-auth.session_token` cookie. To try them from Swagger UI, **sign in at `/sign-in` in the same browser first**, then use "Try it out" on `/api-docs`.

> **Address lookup:** there is no `GET /api/addresses/{id}` endpoint. Use `GET /api/account/addresses` and pick the item with the matching `id` from the returned `items` array.

## Architecture notes

- **Reads:** server pages/components query the database through helpers in `src/lib/catalog.ts`, `src/lib/orders.ts`, etc.; client components use the API routes.
- **Writes:** client components call Route Handlers, which validate input with Zod, check the Better Auth session, enforce resource ownership, and mutate the database via Drizzle.
- **Cart:** guests use a `localStorage` store (`src/components/cart/cart-store.tsx`); signing in syncs it to `/api/cart/sync`.
- **Checkout:** `POST /api/orders/checkout` validates the cart, coupon and delivery method, writes the order, items and status history, then clears the cart.
- **Caching:** Next.js Cache Components and partial prefetching are enabled in `next.config.ts`.

## Troubleshooting

- **DB connection errors:** confirm the Docker container is running and `DATABASE_URL` matches its user/password/db/port.
- **401 from API routes:** set all four required env vars and sign in again; clear stale cookies when switching environments.
- **Password reset email missing:** without `RESEND_API_KEY`, check the dev server console for the reset link.
- **Review image upload fails:** configure the three ImageKit variables.
- **Lint/build errors:** run `npm run lint` and `npm run build`; fix the reported files and lines.
- **Build-time DB errors:** some routes query the database during prerendering, so keep PostgreSQL reachable and seeded when building.

## Limitations

This is an MVP: payments are mocked (no real charges), tracking statuses can auto-advance based on elapsed time, there is no automated test suite, and review image uploads are optional (ImageKit only). It is not intended for production use as-is.

## Contributing

1. Fork the repository and create a feature branch.
2. Make your changes and run `npm run lint` plus `npm run build`.
3. Open a pull request describing the change.

---

Built by [akash-yadav-hack](https://github.com/akash-yadav-hack).
