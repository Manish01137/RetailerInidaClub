-- ============================================================
-- Retailer's Club India — Supabase schema & storage migration
-- Run this in the Supabase SQL Editor (Dashboard → SQL → New query).
-- ============================================================

-- 1. Products table -----------------------------------------
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default now(),

  product_name text not null,
  style_no text,
  brand text,

  price numeric not null,
  moq integer not null,

  colors text[],
  sizes text[],
  fabric text,
  fit text,

  description text,

  dispatch_time text,
  shipping_info text,

  pieces_per_box integer,
  mixed_sizes_available boolean default false,
  gst_bill_available boolean default false,

  seller_name text,          -- used as Company Name
  seller_location text,      -- used as City & State
  seller_phone text,         -- used as Number
  seller_whatsapp text,
  business_type text,        -- Manufacturer | Wholesaler | Importer

  image_urls text[]
);

-- If the products table already exists from an earlier run, add the new column:
alter table products add column if not exists business_type text;

create index if not exists products_created_at_idx on products (created_at desc);

-- 2. Row Level Security -------------------------------------
-- The app writes/reads through server API routes using the
-- SERVICE ROLE key, which bypasses RLS. We keep RLS enabled and
-- do NOT add public policies, so the anon key cannot read/write
-- the table directly. (Admin dashboard data is gated behind the
-- server API + password.)
alter table products enable row level security;

-- 3. Storage bucket -----------------------------------------
-- Public-read bucket for product images.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Allow public READ of objects in the product-images bucket.
-- (Uploads happen server-side via the service role key.)
drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images"
  on storage.objects for select
  using (bucket_id = 'product-images');
