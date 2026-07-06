-- Upgrade for the public AutoCare Store competition project.
-- Apply in the new competition Supabase project only.

create table if not exists public.store_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table public.store_settings enable row level security;
revoke all on public.store_settings from anon, authenticated;

insert into public.store_settings (key, value)
values ('operations_code', 'autocare-ops-2026')
on conflict (key) do nothing;

alter table public.demo_orders
  add column if not exists tracking_code text unique,
  add column if not exists customer_message text,
  add column if not exists updated_at timestamptz not null default now();

update public.demo_orders
set
  tracking_code = coalesce(tracking_code, upper(substr(replace(id::text, '-', ''), 1, 8))),
  customer_message = coalesce(customer_message, 'Order received. We are reviewing your items.'),
  status = case when status = 'demo_received' then 'received' else status end
where tracking_code is null
   or customer_message is null
   or status = 'demo_received';

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists demo_orders_touch_updated_at on public.demo_orders;
create trigger demo_orders_touch_updated_at
before update on public.demo_orders
for each row
execute function public.touch_updated_at();

create or replace function public.create_public_order(
  p_customer_name text,
  p_phone text,
  p_area text,
  p_items jsonb
)
returns table (
  order_id uuid,
  tracking_code text,
  total integer,
  status text,
  customer_message text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid := gen_random_uuid();
  v_tracking_code text := upper(substr(replace(v_order_id::text, '-', ''), 1, 8));
  v_subtotal integer := 0;
  v_delivery_fee integer := 0;
  v_total integer := 0;
  v_item jsonb;
  v_product products%rowtype;
  v_quantity integer;
begin
  if trim(coalesce(p_customer_name, '')) = '' then
    raise exception 'Customer name is required';
  end if;

  if trim(coalesce(p_phone, '')) = '' then
    raise exception 'Phone is required';
  end if;

  if trim(coalesce(p_area, '')) = '' then
    raise exception 'Area is required';
  end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'At least one order item is required';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_quantity := greatest(coalesce((v_item->>'quantity')::integer, 0), 0);

    if v_quantity <= 0 then
      raise exception 'Invalid quantity';
    end if;

    select *
    into v_product
    from public.products
    where id = v_item->>'productId';

    if not found then
      raise exception 'Product not found: %', v_item->>'productId';
    end if;

    if v_product.stock < v_quantity then
      raise exception 'Insufficient stock for %', v_product.name;
    end if;

    v_subtotal := v_subtotal + (v_product.price * v_quantity);
  end loop;

  v_delivery_fee := case when v_subtotal >= 1500 then 0 else 85 end;
  v_total := v_subtotal + v_delivery_fee;

  insert into public.demo_orders (
    id,
    tracking_code,
    customer_name,
    phone,
    area,
    subtotal,
    delivery_fee,
    total,
    status,
    customer_message
  )
  values (
    v_order_id,
    v_tracking_code,
    trim(p_customer_name),
    trim(p_phone),
    trim(p_area),
    v_subtotal,
    v_delivery_fee,
    v_total,
    'received',
    'Order received. We are reviewing your items.'
  );

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_quantity := (v_item->>'quantity')::integer;

    select *
    into v_product
    from public.products
    where id = v_item->>'productId';

    insert into public.demo_order_items (
      order_id,
      product_id,
      product_name,
      unit_price,
      quantity
    )
    values (
      v_order_id,
      v_product.id,
      v_product.name,
      v_product.price,
      v_quantity
    );

    update public.products
    set stock = stock - v_quantity
    where id = v_product.id;
  end loop;

  return query
  select
    v_order_id,
    v_tracking_code,
    v_total,
    'received'::text,
    'Order received. We are reviewing your items.'::text;
end;
$$;

create or replace function public.track_public_order(
  p_tracking_code text,
  p_phone text
)
returns table (
  tracking_code text,
  customer_name text,
  phone text,
  area text,
  subtotal integer,
  delivery_fee integer,
  total integer,
  status text,
  customer_message text,
  created_at timestamptz,
  updated_at timestamptz,
  items jsonb
)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  select
    o.tracking_code,
    o.customer_name,
    o.phone,
    o.area,
    o.subtotal,
    o.delivery_fee,
    o.total,
    o.status,
    o.customer_message,
    o.created_at,
    o.updated_at,
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'productName', i.product_name,
          'unitPrice', i.unit_price,
          'quantity', i.quantity
        )
        order by i.created_at
      ) filter (where i.id is not null),
      '[]'::jsonb
    ) as items
  from public.demo_orders o
  left join public.demo_order_items i on i.order_id = o.id
  where upper(o.tracking_code) = upper(trim(p_tracking_code))
    and regexp_replace(o.phone, '\D', '', 'g') = regexp_replace(p_phone, '\D', '', 'g')
  group by o.id;
end;
$$;

create or replace function public.list_public_orders(
  p_operations_code text
)
returns table (
  id uuid,
  tracking_code text,
  customer_name text,
  phone text,
  area text,
  subtotal integer,
  delivery_fee integer,
  total integer,
  status text,
  customer_message text,
  created_at timestamptz,
  updated_at timestamptz,
  items jsonb
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1
    from public.store_settings
    where key = 'operations_code'
      and value = p_operations_code
  ) then
    raise exception 'Invalid operations code';
  end if;

  return query
  select
    o.id,
    o.tracking_code,
    o.customer_name,
    o.phone,
    o.area,
    o.subtotal,
    o.delivery_fee,
    o.total,
    o.status,
    o.customer_message,
    o.created_at,
    o.updated_at,
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'productName', i.product_name,
          'unitPrice', i.unit_price,
          'quantity', i.quantity
        )
        order by i.created_at
      ) filter (where i.id is not null),
      '[]'::jsonb
    ) as items
  from public.demo_orders o
  left join public.demo_order_items i on i.order_id = o.id
  group by o.id
  order by o.created_at desc
  limit 50;
end;
$$;

create or replace function public.update_public_order_status(
  p_operations_code text,
  p_order_id uuid,
  p_status text,
  p_customer_message text
)
returns table (
  id uuid,
  tracking_code text,
  status text,
  customer_message text,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1
    from public.store_settings
    where key = 'operations_code'
      and value = p_operations_code
  ) then
    raise exception 'Invalid operations code';
  end if;

  if p_status not in ('received', 'confirmed', 'packing', 'out_for_delivery', 'delivered', 'cancelled') then
    raise exception 'Invalid status';
  end if;

  update public.demo_orders o
  set
    status = p_status,
    customer_message = trim(coalesce(p_customer_message, ''))
  where o.id = p_order_id;

  return query
  select
    o.id,
    o.tracking_code,
    o.status,
    o.customer_message,
    o.updated_at
  from public.demo_orders o
  where o.id = p_order_id;
end;
$$;

revoke all on function public.create_public_order(text, text, text, jsonb) from public;
revoke all on function public.track_public_order(text, text) from public;
revoke all on function public.list_public_orders(text) from public;
revoke all on function public.update_public_order_status(text, uuid, text, text) from public;

grant execute on function public.create_public_order(text, text, text, jsonb) to anon, authenticated;
grant execute on function public.track_public_order(text, text) to anon, authenticated;
grant execute on function public.list_public_orders(text) to anon, authenticated;
grant execute on function public.update_public_order_status(text, uuid, text, text) to anon, authenticated;
