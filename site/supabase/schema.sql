-- Sonu Swarnkala Kendra: database setup.
-- Supabase Dashboard > SQL Editor > New query > paste all of this > Run.

-- 1. Tables ---------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  thumbnail_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category_id uuid references public.categories(id) on delete restrict,
  price numeric(12,2) check (price is null or price >= 0),
  show_price boolean not null default false,
  image_url text,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_category_idx on public.products(category_id);

create table if not exists public.settings (
  id integer primary key default 1 check (id = 1),
  shop_name text,
  logo_url text,
  phone_number text,
  whatsapp_number text,
  address text,
  maps_url text,
  instagram_url text,
  opening_hours text,
  homepage_tagline text,
  homepage_description text,
  footer_text text,
  updated_at timestamptz not null default now()
);

-- 2. Admin check ----------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 3. Row Level Security ---------------------------------------------------
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.settings enable row level security;

drop policy if exists "admins read own row" on public.admins;
create policy "admins read own row" on public.admins
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (true);
drop policy if exists "admin write categories" on public.categories;
create policy "admin write categories" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read published products" on public.products;
create policy "public read published products" on public.products
  for select using (is_published or public.is_admin());
drop policy if exists "admin write products" on public.products;
create policy "admin write products" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read settings" on public.settings;
create policy "public read settings" on public.settings for select using (true);
drop policy if exists "admin write settings" on public.settings;
create policy "admin write settings" on public.settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 4. Photo storage --------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jewellery', 'jewellery', true, 5242880, array['image/webp','image/jpeg','image/png'])
on conflict (id) do nothing;

drop policy if exists "public read jewellery images" on storage.objects;
create policy "public read jewellery images" on storage.objects
  for select using (bucket_id = 'jewellery');
drop policy if exists "admin upload jewellery images" on storage.objects;
create policy "admin upload jewellery images" on storage.objects
  for insert to authenticated with check (bucket_id = 'jewellery' and public.is_admin());
drop policy if exists "admin update jewellery images" on storage.objects;
create policy "admin update jewellery images" on storage.objects
  for update to authenticated using (bucket_id = 'jewellery' and public.is_admin());
drop policy if exists "admin delete jewellery images" on storage.objects;
create policy "admin delete jewellery images" on storage.objects
  for delete to authenticated using (bucket_id = 'jewellery' and public.is_admin());

-- 5. Starter data ---------------------------------------------------------
insert into public.settings (id, shop_name)
values (1, 'SONU SWARNKALA KENDRA')
on conflict (id) do nothing;

insert into public.categories (name, sort_order)
select v.name, v.ord
from (values
  ('Earrings', 10), ('Tops', 20), ('Bracelets', 30), ('Necklaces', 40), ('Rings', 50),
  ('Bangles', 60), ('Mangalsutra', 70), ('Bridal Jewellery', 80), ('Other Jewellery', 90)
) as v(name, ord)
where not exists (select 1 from public.categories);
