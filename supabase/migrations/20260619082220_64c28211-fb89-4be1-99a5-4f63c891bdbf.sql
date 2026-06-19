
create type public.app_role as enum ('admin','user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique(user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.user_roles where user_id=_user_id and role=_role)
$$;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric not null default 0,
  stock int not null default 0,
  description text,
  images jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
grant select on public.products to anon, authenticated;
grant all on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "public read products" on public.products for select to anon, authenticated using (true);
create policy "admin insert products" on public.products for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "admin update products" on public.products for update to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin delete products" on public.products for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.reels (
  id uuid primary key default gen_random_uuid(),
  title text,
  media_url text not null,
  media_type text not null default 'image',
  created_at timestamptz not null default now()
);
grant select on public.reels to anon, authenticated;
grant all on public.reels to authenticated;
grant all on public.reels to service_role;
alter table public.reels enable row level security;
create policy "public read reels" on public.reels for select to anon, authenticated using (true);
create policy "admin insert reels" on public.reels for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "admin update reels" on public.reels for update to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin delete reels" on public.reels for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.shop_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  phone text,
  password text not null,
  created_at timestamptz not null default now()
);
grant insert on public.shop_users to anon;
grant insert on public.shop_users to authenticated;
grant select, delete on public.shop_users to authenticated;
grant all on public.shop_users to service_role;
alter table public.shop_users enable row level security;
create policy "anon signup" on public.shop_users for insert to anon with check (true);
create policy "auth signup" on public.shop_users for insert to authenticated with check (true);
create policy "admin read shop users" on public.shop_users for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin delete shop users" on public.shop_users for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  shop_user_id uuid references public.shop_users(id) on delete set null,
  customer_name text not null,
  phone text not null,
  address text not null,
  note text,
  items jsonb not null default '[]'::jsonb,
  total numeric not null default 0,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
grant insert on public.orders to anon, authenticated;
grant select, update, delete on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "anyone create order" on public.orders for insert to anon, authenticated with check (true);
create policy "admin select orders" on public.orders for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin update orders" on public.orders for update to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create policy "admin delete orders" on public.orders for delete to authenticated using (public.has_role(auth.uid(),'admin'));
