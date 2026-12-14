-- SellKaro AI: Supabase PostgreSQL schema
-- Run this in Supabase SQL Editor. Enable RLS on every exposed table.

create extension if not exists pgcrypto;

create table if not exists public.merchant_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique,
  name text not null,
  description text,
  whatsapp_number text not null,
  logo_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stores_slug_format check (slug ~ '^[a-z0-9][a-z0-9-]{2,39}$')
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null,
  description text,
  price_paise integer not null check (price_paise >= 0),
  image_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  customer_name text,
  customer_phone text,
  items jsonb not null default '[]'::jsonb,
  note text,
  status text not null default 'new' check (status in ('new','accepted','packed','completed','cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists stores_owner_id_idx on public.stores(owner_id);
create index if not exists products_store_id_idx on public.products(store_id);
create index if not exists orders_store_created_idx on public.orders(store_id, created_at desc);

alter table public.merchant_profiles enable row level security;
alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Profiles: each merchant can access only their own profile.
drop policy if exists "merchant reads own profile" on public.merchant_profiles;
create policy "merchant reads own profile" on public.merchant_profiles
for select to authenticated using (auth.uid() = id);
drop policy if exists "merchant inserts own profile" on public.merchant_profiles;
create policy "merchant inserts own profile" on public.merchant_profiles
for insert to authenticated with check (auth.uid() = id);
drop policy if exists "merchant updates own profile" on public.merchant_profiles;
create policy "merchant updates own profile" on public.merchant_profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Published stores are public; drafts are visible only to their owner.
drop policy if exists "public reads published stores or owner reads own" on public.stores;
create policy "public reads published stores or owner reads own" on public.stores
for select to anon, authenticated
using (is_published = true or auth.uid() = owner_id);
drop policy if exists "owner creates store" on public.stores;
create policy "owner creates store" on public.stores
for insert to authenticated with check (auth.uid() = owner_id);
drop policy if exists "owner updates store" on public.stores;
create policy "owner updates store" on public.stores
for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "owner deletes store" on public.stores;
create policy "owner deletes store" on public.stores
for delete to authenticated using (auth.uid() = owner_id);

-- Active products of published stores are public; owners manage products in their stores.
drop policy if exists "public reads active products" on public.products;
create policy "public reads active products" on public.products
for select to anon, authenticated
using (
  is_active = true and exists (
    select 1 from public.stores s
    where s.id = store_id and (s.is_published = true or s.owner_id = auth.uid())
  )
);
drop policy if exists "owner manages products" on public.products;
create policy "owner manages products" on public.products
for all to authenticated
using (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()))
with check (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));

-- Customers may submit an order to a published store. Only its owner can read/update it.
drop policy if exists "customers submit orders to published stores" on public.orders;
create policy "customers submit orders to published stores" on public.orders
for insert to anon, authenticated
with check (exists (select 1 from public.stores s where s.id = store_id and s.is_published = true));
drop policy if exists "owner reads store orders" on public.orders;
create policy "owner reads store orders" on public.orders
for select to authenticated
using (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));
drop policy if exists "owner updates store orders" on public.orders;
create policy "owner updates store orders" on public.orders
for update to authenticated
using (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()))
with check (exists (select 1 from public.stores s where s.id = store_id and s.owner_id = auth.uid()));

-- Note: Never expose the Supabase service_role key in browser code.
