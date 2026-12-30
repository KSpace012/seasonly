-- ============================================================================
-- SEASONLY — Complete PostgreSQL / Supabase Schema
-- Covers all 14 relational tables:
-- users, seasons, categories, products, product_images, product_variants,
-- carts, cart_items, wishlists, orders, order_items, addresses, reviews, coupons
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. USERS (profile extending auth.users in Supabase)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text unique not null,
  mobile text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

-- 2. SEASONS (Summer, Winter, Rainy)
create table if not exists public.seasons (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug in ('summer', 'winter', 'rainy')),
  name text not null,
  tagline text not null,
  description text not null,
  hero_image_url text not null,
  accent_hex text not null default '#D6C2A5',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 3. CATEGORIES (5 per season = 15 initial)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.seasons(id) on delete cascade,
  slug text not null,
  name text not null,
  description text,
  image_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (season_id, slug)
);

-- 4. PRODUCTS
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text unique not null,
  slug text unique not null,
  season_id uuid not null references public.seasons(id) on delete restrict,
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  brand text not null default 'SEASONLY Core',
  gender text not null check (gender in ('Men', 'Women', 'Unisex')),
  short_description text,
  description text not null,
  price_inr numeric(10, 2) not null check (price_inr > 0),
  discount_price_inr numeric(10, 2) check (discount_price_inr is null or discount_price_inr < price_inr),
  fabric_tag text,
  care_note text,
  rating numeric(2, 1) not null default 0,
  review_count int not null default 0,
  is_trending boolean not null default false,
  is_new_arrival boolean not null default false,
  is_best_seller boolean not null default false,
  is_demo_data boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_season on public.products(season_id);
create index if not exists idx_products_category on public.products(category_id);

-- 5. PRODUCT IMAGES
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  alt_text text,
  sort_order int not null default 0,
  is_primary boolean not null default false
);

-- 6. PRODUCT VARIANTS (Size + Color + Stock)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null check (size in ('XS', 'S', 'M', 'L', 'XL', 'XXL')),
  color_name text not null,
  color_hex text not null,
  stock_qty int not null default 0 check (stock_qty >= 0),
  unique (product_id, size, color_name)
);

-- 7. CARTS
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  session_token text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. CART ITEMS
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  quantity int not null check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (cart_id, variant_id)
);

-- 9. WISHLISTS
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

-- 10. ADDRESSES
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  label text not null default 'Home',
  full_name text not null,
  mobile text not null,
  address_line text not null,
  city text not null,
  state text not null,
  pin_code text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- 11. COUPONS
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  title text not null,
  description text,
  discount_type text not null check (discount_type in ('percent', 'flat')),
  discount_value numeric(10, 2) not null,
  min_order_inr numeric(10, 2) not null default 0,
  max_discount_inr numeric(10, 2),
  season_restriction text check (season_restriction in ('summer', 'winter', 'rainy')),
  active boolean not null default true,
  expires_at timestamptz
);

-- 12. ORDERS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid references public.users(id) on delete set null,
  customer_name text not null,
  customer_mobile text not null,
  customer_email text not null,
  shipping_address text not null,
  city text not null,
  state text not null,
  pin_code text not null,
  subtotal_inr numeric(10, 2) not null,
  shipping_inr numeric(10, 2) not null default 0,
  discount_inr numeric(10, 2) not null default 0,
  coupon_code text references public.coupons(code) on delete set null,
  total_inr numeric(10, 2) not null,
  payment_method text not null check (payment_method in ('UPI', 'CARD', 'COD')),
  payment_provider text not null default 'razorpay',
  payment_reference text,
  payment_status text not null default 'pending',
  status text not null default 'Pending'
    check (status in ('Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 13. ORDER ITEMS
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  size text not null,
  color_name text not null,
  unit_price_inr numeric(10, 2) not null,
  quantity int not null check (quantity > 0)
);

-- 14. REVIEWS
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  author_name text not null,
  city text,
  rating int not null check (rating between 1 and 5),
  title text,
  comment text not null,
  verified_purchase boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.users enable row level security;
alter table public.seasons enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlists enable row level security;
alter table public.addresses enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;

-- Public read access for catalog
create policy "Public read seasons" on public.seasons for select using (true);
create policy "Public read categories" on public.categories for select using (true);
create policy "Public read products" on public.products for select using (active = true);
create policy "Public read product_images" on public.product_images for select using (true);
create policy "Public read product_variants" on public.product_variants for select using (true);
create policy "Public read reviews" on public.reviews for select using (true);
create policy "Public read active coupons" on public.coupons for select using (active = true);

-- Customer self-access
create policy "Users view own profile" on public.users for select using (auth.uid() = id);
create policy "Users update own profile" on public.users for update using (auth.uid() = id);
create policy "Users manage own wishlist" on public.wishlists for all using (auth.uid() = user_id);
create policy "Users manage own addresses" on public.addresses for all using (auth.uid() = user_id);
create policy "Users view own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Users insert orders" on public.orders for insert with check (auth.uid() = user_id or user_id is null);
