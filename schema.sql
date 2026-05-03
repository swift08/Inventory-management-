-- Stockwise — Inventory & Billing schema (Supabase / Postgres)
-- Drop-in for a fresh Supabase project. Re-runnable on a clean DB.

-- ============= TENANTS =============
create table public.tenants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null default 'My Business',
  created_at timestamptz not null default now()
);
alter table public.tenants enable row level security;
create policy "tenant owner reads"   on public.tenants for select using (owner_id = auth.uid());
create policy "tenant owner updates" on public.tenants for update using (owner_id = auth.uid());

create or replace function public.current_tenant_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.tenants where owner_id = auth.uid() limit 1;
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.tenants (owner_id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'business_name','My Business'));
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============= PRODUCTS =============
create table public.products (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  category text,
  size text,
  image_url text,
  purchase_price numeric(12,2) not null default 0 check (purchase_price >= 0),
  selling_price numeric(12,2) not null default 0 check (selling_price >= 0),
  created_at timestamptz not null default now()
);
create index on public.products(tenant_id);
alter table public.products enable row level security;
create policy "products tenant read"   on public.products for select using (tenant_id = public.current_tenant_id());
create policy "products tenant insert" on public.products for insert with check (tenant_id = public.current_tenant_id());
create policy "products tenant update" on public.products for update using (tenant_id = public.current_tenant_id());
create policy "products tenant delete" on public.products for delete using (tenant_id = public.current_tenant_id());

-- ============= INVENTORY =============
create table public.inventory (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null unique references public.products(id) on delete cascade,
  quantity integer not null default 0 check (quantity >= 0)
);
alter table public.inventory enable row level security;
create policy "inventory tenant read"  on public.inventory for select
  using (exists (select 1 from public.products p where p.id = product_id and p.tenant_id = public.current_tenant_id()));
create policy "inventory tenant write" on public.inventory for all
  using (exists (select 1 from public.products p where p.id = product_id and p.tenant_id = public.current_tenant_id()))
  with check (exists (select 1 from public.products p where p.id = product_id and p.tenant_id = public.current_tenant_id()));

create or replace function public.handle_new_product()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.inventory (product_id, quantity) values (new.id, 0);
  return new;
end; $$;
create trigger on_product_created after insert on public.products
  for each row execute function public.handle_new_product();

-- ============= TRANSACTIONS =============
create type public.txn_type as enum ('ADD','REMOVE','SALE');
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  type public.txn_type not null,
  quantity integer not null check (quantity > 0),
  reference text,
  created_at timestamptz not null default now()
);
create index on public.transactions(tenant_id, created_at desc);
alter table public.transactions enable row level security;
create policy "txn tenant read"   on public.transactions for select using (tenant_id = public.current_tenant_id());
create policy "txn tenant insert" on public.transactions for insert with check (
  tenant_id = public.current_tenant_id()
  and exists (
    select 1
    from public.products p
    where p.id = product_id
      and p.tenant_id = public.current_tenant_id()
  )
);

-- ============= INVOICES =============
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  total_amount numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);
create index on public.invoices(tenant_id, created_at desc);
alter table public.invoices enable row level security;
create policy "invoices tenant read"   on public.invoices for select using (tenant_id = public.current_tenant_id());
create policy "invoices tenant insert" on public.invoices for insert with check (tenant_id = public.current_tenant_id());

create table public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity integer not null check (quantity > 0),
  price numeric(12,2) not null check (price >= 0)
);
create index on public.invoice_items(invoice_id);
alter table public.invoice_items enable row level security;
create policy "invoice_items tenant read"   on public.invoice_items for select
  using (
    exists (select 1 from public.invoices i where i.id = invoice_id and i.tenant_id = public.current_tenant_id())
    and exists (select 1 from public.products p where p.id = product_id and p.tenant_id = public.current_tenant_id())
  );
create policy "invoice_items tenant insert" on public.invoice_items for insert
  with check (
    exists (select 1 from public.invoices i where i.id = invoice_id and i.tenant_id = public.current_tenant_id())
    and exists (select 1 from public.products p where p.id = product_id and p.tenant_id = public.current_tenant_id())
  );

-- ============= ATOMIC SALE =============
create or replace function public.create_sale(items jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  t_id uuid := public.current_tenant_id();
  inv_id uuid;
  total numeric(12,2) := 0;
  item jsonb; p_id uuid; qty int; price numeric(12,2);
  current_qty int; prod_tenant uuid;
begin
  if t_id is null then raise exception 'No tenant'; end if;
  if jsonb_array_length(items) = 0 then raise exception 'No items'; end if;
  insert into public.invoices (tenant_id, total_amount) values (t_id, 0) returning id into inv_id;
  for item in select * from jsonb_array_elements(items) loop
    p_id := (item->>'product_id')::uuid;
    qty  := (item->>'quantity')::int;
    if qty is null or qty <= 0 then raise exception 'Invalid quantity'; end if;
    select selling_price, tenant_id into price, prod_tenant from public.products where id = p_id;
    if prod_tenant is null or prod_tenant <> t_id then raise exception 'Product not in tenant'; end if;
    select quantity into current_qty from public.inventory where product_id = p_id for update;
    if current_qty is null or current_qty < qty then raise exception 'Insufficient stock for %', p_id; end if;
    update public.inventory set quantity = quantity - qty where product_id = p_id;
    insert into public.invoice_items (invoice_id, product_id, quantity, price) values (inv_id, p_id, qty, price);
    insert into public.transactions (tenant_id, product_id, type, quantity, reference)
      values (t_id, p_id, 'SALE', qty, inv_id::text);
    total := total + (price * qty);
  end loop;
  update public.invoices set total_amount = total where id = inv_id;
  return inv_id;
end; $$;

-- ============= STOCK ADJUSTMENT =============
create or replace function public.adjust_stock(p_product_id uuid, p_delta int, p_reference text default 'manual')
returns void language plpgsql security definer set search_path = public as $$
declare t_id uuid := public.current_tenant_id(); prod_tenant uuid; current_qty int; new_qty int;
begin
  if t_id is null then raise exception 'No tenant'; end if;
  if p_delta = 0 then return; end if;
  select tenant_id into prod_tenant from public.products where id = p_product_id;
  if prod_tenant <> t_id then raise exception 'Product not in tenant'; end if;
  select quantity into current_qty from public.inventory where product_id = p_product_id for update;
  new_qty := coalesce(current_qty,0) + p_delta;
  if new_qty < 0 then raise exception 'Stock cannot go negative'; end if;
  update public.inventory set quantity = new_qty where product_id = p_product_id;
  insert into public.transactions (tenant_id, product_id, type, quantity, reference)
    values (t_id, p_product_id,
            case when p_delta > 0 then 'ADD'::txn_type else 'REMOVE'::txn_type end,
            abs(p_delta), p_reference);
end; $$;
