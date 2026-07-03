# Retailer's Club India (RCI)

A B2B clothing product submission system built with **Next.js (App Router)**, **Tailwind CSS**, and **Supabase**.

- **`/`** — Public seller upload page (no login). Sellers submit product photos + details and get a success confirmation.
- **`/admin`** — Password-protected admin dashboard. View every submission, open full details + image gallery, and export data (bulk Excel + per-product CSV).

---

## 1. Prerequisites

- Node.js 18.18+ (tested on Node 22)
- A free [Supabase](https://supabase.com) project

## 2. Setup

```bash
npm install
cp .env.local.example .env.local   # then fill in the values
```

Fill `.env.local`:

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → `anon` public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → `service_role` secret key (**server-only, never expose**) |
| `ADMIN_PASSWORD` | Any strong password you choose for the admin dashboard |

## 3. Create the database + storage bucket

Open **Supabase → SQL Editor → New query**, paste the contents of
[`supabase/migration.sql`](supabase/migration.sql), and run it. This creates:

- the `products` table (with an index and RLS enabled)
- the **public-read** `product-images` storage bucket + read policy

> The app reads/writes through server API routes using the **service role key**,
> so RLS stays locked down and the anon key can't touch the table directly.

## 4. Run

```bash
npm run dev      # http://localhost:3000
# or
npm run build && npm run start
```

- Seller page: `http://localhost:3000/`
- Admin dashboard: `http://localhost:3000/admin` (log in with `ADMIN_PASSWORD`)

## 5. Deploy (Vercel)

1. Push to GitHub and import into Vercel.
2. Add all four environment variables in **Vercel → Project → Settings → Environment Variables**.
3. Deploy. Standard Next.js build — no extra config needed.

---

## Features

### Seller upload page (`/`)
- Multi-image upload (drag & drop + tap), preview thumbnails, cover badge, up to 6 images
- All product fields: basic info, pricing/MOQ, color tags, size chips (+ custom), fabric, fit, description, dispatch/shipping, packaging toggles, seller contact
- Inline validation (required: product name, price, MOQ, ≥1 image, phone)
- Green-checkmark success screen with "Submit Another Product"
- Fully mobile-responsive

### Admin dashboard (`/admin`)
- Password login → httpOnly cookie session (12h)
- Desktop table / mobile stacked cards (no horizontal scroll on mobile)
- Search by product name, seller, or brand
- Row/card → detail modal with full image gallery + clickable phone/WhatsApp
- Standalone detail route: `/admin/product/[id]`
- **Download All (Excel `.xlsx`)** — every product, all fields as columns
- **Download This Product (CSV)** — single-product one-pager, includes image URLs

---

## Branding notes

- Colors, fonts (Playfair Display + Poppins), and the tricolor brand line are defined in
  [`tailwind.config.ts`](tailwind.config.ts) and [`app/globals.css`](app/globals.css).
- The RCI logo is rendered as an inline SVG in [`components/BrandLogo.tsx`](components/BrandLogo.tsx)
  so it always displays. **To use your own raster logo**, drop it at `public/logo.png` and
  swap `<BrandLogo />` for `<Image src="/logo.png" ... />` inside
  [`components/Header.tsx`](components/Header.tsx). A vector reference lives at
  [`public/logo.svg`](public/logo.svg).

## Project structure

```
app/
  page.tsx                      seller upload page
  admin/page.tsx                admin login + dashboard
  admin/product/[id]/page.tsx   standalone product detail
  api/upload/route.ts           product submission (images → Storage, row → DB)
  api/admin/login|logout        password auth (httpOnly cookie)
  api/admin/products            protected product list (JSON)
  api/admin/export              bulk .xlsx export
  api/admin/export/[id]         single-product .csv export
components/                     UploadForm, ImageUploader, TagInput, SuccessScreen,
                               AdminLogin, AdminDashboard, ProductDetailModal, …
lib/                           supabase clients, auth, types, export utils
supabase/migration.sql         schema + storage bucket
```

## Security note on `xlsx`

The `xlsx` package (SheetJS) on npm has known advisories. It's used **only** server-side
in the authenticated bulk-export route on trusted data (your own DB), so exposure is low.
For the fully patched build, SheetJS recommends installing from their CDN — see
<https://cli.sheetjs.com>. Swap it in if your security policy requires it.
# RetailerInidaClub
