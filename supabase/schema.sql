-- Draft schema for the public AutoCare Store project.
-- Run this only inside the new competition Supabase project, never production.

create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  price integer not null check (price >= 0),
  compare_at integer check (compare_at is null or compare_at >= price),
  rating numeric(2, 1) not null default 4.5 check (rating >= 0 and rating <= 5),
  stock integer not null default 0 check (stock >= 0),
  image text not null,
  summary text not null,
  features text[] not null default '{}',
  badge text,
  created_at timestamptz not null default now()
);

create table if not exists public.demo_orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  area text not null,
  subtotal integer not null check (subtotal >= 0),
  delivery_fee integer not null default 0 check (delivery_fee >= 0),
  total integer not null check (total >= 0),
  status text not null default 'received',
  created_at timestamptz not null default now()
);

create table if not exists public.demo_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.demo_orders(id) on delete cascade,
  product_id text not null references public.products(id),
  product_name text not null,
  unit_price integer not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert on public.demo_orders to anon, authenticated;
grant insert on public.demo_order_items to anon, authenticated;

alter table public.products enable row level security;
alter table public.demo_orders enable row level security;
alter table public.demo_order_items enable row level security;

drop policy if exists "Products are publicly readable" on public.products;
create policy "Products are publicly readable"
on public.products
for select
to anon, authenticated
using (true);

drop policy if exists "Anyone can create demo orders" on public.demo_orders;
drop policy if exists "Anyone can create public orders" on public.demo_orders;
create policy "Anyone can create public orders"
on public.demo_orders
for insert
to anon, authenticated
with check (true);

drop policy if exists "Anyone can create demo order items" on public.demo_order_items;
drop policy if exists "Anyone can create public order items" on public.demo_order_items;
create policy "Anyone can create public order items"
on public.demo_order_items
for insert
to anon, authenticated
with check (true);
