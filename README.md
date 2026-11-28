# ShopSphere E-commerce (Next.js MVP)

ShopSphere is a full-stack e-commerce MVP built with **Next.js App Router**, **TypeScript**, **Tailwind CSS v4 + shadcn/ui**, **Drizzle ORM + PostgreSQL**, and **Better Auth**. It uses real database-backed catalog, auth, cart, wishlist, checkout, orders, returns, and account flows (mock/COD payment only).

## Setup

### 1. Prerequisites
- Node.js 20+
- npm
- Docker (for local PostgreSQL) or an existing PostgreSQL database

### 2. Install dependencies
```bash
npm install
```

### 3. Environment variables
Copy `.env.example` to `.env` and fill values:

```bash
cp .env.example .env
# PowerShell: Copy-Item .env.example .env
```

See **Environment variables** below.

### 4. Start PostgreSQL (Docker)
This repo does not include `docker-compose.yml`; run a local Postgres container matching `.env.example` defaults:

```bash
docker run --name shophive-postgres -e POSTGRES_USER=USER -e POSTGRES_PASSWORD=PASSWORD -e POSTGRES_DB=DB_NAME -p 5434:5432 -d postgres:16
```

Update `DATABASE_URL` if you use different credentials/port.

### 5. Database migrations and seed
```bash
npm run db:generate   # generate Drizzle SQL from schema changes
npm run db:migrate    # apply migrations
npm run db:seed       # seed demo catalog/users/content
```

Optional:
```bash
npm run db:push       # push schema directly (dev only)
npm run db:studio     # open Drizzle Studio
```

### 6. Run the app
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Purpose |
|---|---:|---|
| `NEXT_PUBLIC_APP_URL` | Yes | Public app URL (e.g. `http://localhost:3000`) |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | Yes | Long random secret for Better Auth |
| `BETTER_AUTH_URL` | Yes | Auth base URL, usually same as app URL |
| `RESEND_API_KEY` | No | Sends password reset emails via Resend; if omitted in dev, reset link logs to server console |
| `EMAIL_FROM` | No | From address for reset emails |
| `IMAGEKIT_PUBLIC_KEY` | No | Review image uploads |
| `IMAGEKIT_PRIVATE_KEY` | No | Review image uploads |
| `IMAGEKIT_URL_ENDPOINT` | No | Review image uploads |

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Drizzle migration SQL |
| `npm run db:migrate` | Apply Drizzle migrations |
| `npm run db:push` | Push schema to DB (dev) |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run db:seed` | Seed demo data |

## App Routes

| Route | Auth | Purpose |
|---|---:|---|
| `/` | Public | Home/catalog landing |
| `/products`, `/products/[slug]` | Public | Product listing and detail |
| `/categories`, `/categories/[slug]` | Public | Category browsing |
| `/cart` | Public UI / auth for server cart | Cart page; guest cart in localStorage, syncs on sign-in |
| `/wishlist` | Protected | Wishlist |
| `/checkout` | Protected | Mock checkout (COD/Mock Card), saved address selector, coupon/delivery |
| `/order-success/[orderId]` | Protected, owner-only | Order confirmation |
| `/my-orders`, `/orders` | Protected | Order history |
| `/orders/[orderId]` | Protected, owner-only | Order details |
| `/orders/[orderId]/tracking` | Protected, owner-only | Order tracking timeline (MVP auto-progress) |
| `/returns` | Protected | Cancel/return requests |
| `/account`, `/account/addresses` | Protected | Profile, password reset entry, saved addresses |
| `/sign-in`, `/sign-up` | Public | Better Auth email/password |
| `/forgot-password`, `/reset-password` | Public | Better Auth password reset flow |
| `/api-docs` | Public | Swagger/OpenAPI UI |

## API Map

**Rule:** API Route Handlers live at `src/app/api/<route>/route.ts`. Exported functions map to HTTP methods (`GET`, `POST`, `PATCH`, `DELETE`). Dynamic params use `[id]`/`[slug]`. Better Auth uses catch-all `src/app/api/auth/[...all]/route.ts`.

| API | File | Methods | Auth/Notes |
|---|---|---|---|
| `/api/auth/[...all]` | `src/app/api/auth/[...all]/route.ts` | GET, POST | Better Auth handler |
| `/api/account/profile` | `src/app/api/account/profile/route.ts` | GET, PATCH | Current user profile read/update |
| `/api/account/addresses` | `src/app/api/account/addresses/route.ts` | GET, POST | List/create saved addresses |
| `/api/account/addresses/[id]` | `src/app/api/account/addresses/[id]/route.ts` | PATCH, DELETE | Update/delete own address |
| `/api/addresses` | `src/app/api/addresses/route.ts` | GET, POST | Same address handlers (checkout/account compatibility) |
| `/api/addresses/[id]` | `src/app/api/addresses/[id]/route.ts` | PATCH, DELETE | Same address handlers |
| `/api/cart` | `src/app/api/cart/route.ts` | GET, POST | Current user cart |
| `/api/cart/sync` | `src/app/api/cart/sync/route.ts` | POST | Sync guest local cart to DB on sign-in |
| `/api/cart/items/[itemId]` | `src/app/api/cart/items/[itemId]/route.ts` | PATCH, DELETE | Update/remove cart item |
| `/api/orders` | `src/app/api/orders/route.ts` | GET, POST | List user orders / create mock order |
| `/api/orders/checkout` | `src/app/api/orders/checkout/route.ts` | POST | Checkout alias; validates cart/coupon/delivery, creates order, clears cart |
| `/api/orders/[id]` | `src/app/api/orders/[id]/route.ts` | GET | Owner-only order details/confirmation |
| `/api/orders/[id]/tracking` | `src/app/api/orders/[id]/tracking/route.ts` | GET | Owner-only tracking timeline; MVP auto-progress |
| `/api/orders/[id]/cancel` | `src/app/api/orders/[id]/cancel/route.ts` | POST, PATCH | Owner-only cancel eligible order |
| `/api/returns` | `src/app/api/returns/route.ts` | GET, POST | List/create return/cancel requests |
| `/api/wishlist` | `src/app/api/wishlist/route.ts` | GET, POST | Current user wishlist |
| `/api/wishlist/[productId]` | `src/app/api/wishlist/[productId]/route.ts` | DELETE | Remove wishlist item |
| `/api/products/[slug]/reviews` | `src/app/api/products/[slug]/reviews/route.ts` | GET, POST | Product reviews |
| `/api/openapi` | `src/app/api/openapi/route.ts` | GET | OpenAPI JSON for Swagger UI |

## Data Flow

Typical flow is: **Page/Client Component -> API Route Handler or Server Query -> Drizzle ORM -> PostgreSQL -> UI**.

- **Catalog/products:** Server pages/components query DB via `src/lib/catalog.ts`.
- **Auth:** Client uses `authClient` (`src/lib/auth-client.ts`); server/API uses `auth.api.getSession` (`src/lib/auth.ts`).
- **Cart:** Guest cart in localStorage (`src/components/cart/cart-store.tsx`); signed-in cart via `/api/cart*`; sync via `/api/cart/sync`.
- **Checkout:** `checkout-client.tsx` posts to `/api/orders/checkout`; API validates with Zod, computes totals/coupon/delivery, creates order + items + status history, clears cart.
- **Orders/tracking/returns:** `/api/orders*` and `/api/returns` enforce auth + ownership; tracking API can auto-advance MVP statuses by elapsed time.
- **Account/addresses:** `/api/account/profile` and `/api/account/addresses*` manage profile and saved addresses; checkout loads saved addresses for selection.

## Common Issues

- **DB connection errors:** verify Docker container is running and `DATABASE_URL` points to correct host/port/db/user/password.
- **Auth/session issues:** set `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `NEXT_PUBLIC_APP_URL`; clear cookies if switching envs.
- **Password reset email not received:** set `RESEND_API_KEY` and `EMAIL_FROM`; in dev without Resend, reset link is logged to server console.
- **Review image upload fails:** configure ImageKit env vars.
- **Build/lint issues:** run `npm run lint` and `npm run build`; fix reported file/line.
- **Prerender/build DB errors:** static build may query data; ensure DB is reachable and seeded for routes that require data.

## Final Handoff Summary

- **Checkout (Step 19):** `src/app/checkout/page.tsx`, `src/app/checkout/checkout-client.tsx`, `POST /api/orders/checkout` (+ `POST /api/orders`), `GET /api/account/addresses`.
- **Order success/details (Step 20):** `src/app/order-success/[orderId]/page.tsx`, `GET /api/orders/[id]`.
- **My Orders (Step 21):** `src/app/my-orders/page.tsx` (reuses `/orders`), `GET /api/orders`.
- **Tracking (Step 22):** `src/app/orders/[orderId]/tracking/page.tsx`, `GET /api/orders/[id]/tracking`.
- **Returns/Cancellation (Step 23):** `src/app/returns/page.tsx`, `GET/POST /api/returns`, `POST/PATCH /api/orders/[id]/cancel`.
- **Account (Step 24):** `src/app/account/page.tsx`, `src/app/account/addresses/page.tsx`, `GET/PATCH /api/account/profile`, `GET/POST/PATCH/DELETE /api/account/addresses*`. Password changes go through Better Auth reset flow (`/forgot-password`, `/reset-password`).

**API location rule:** `src/app/api/<route>/route.ts`, exported HTTP method functions, `[param]` dynamic segments, Better Auth catch-all at `src/app/api/auth/[...all]/route.ts`.
