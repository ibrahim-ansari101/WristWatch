create table if not exists profiles (id uuid primary key references auth.users on delete cascade, email text, is_admin boolean not null default false);
create table if not exists products (id uuid primary key default gen_random_uuid(), name text not null, category text, price numeric not null check (price>=0), description text, images text[] default '{}', in_stock boolean default true, is_featured boolean not null default false, created_at timestamptz default now());

-- Safe for projects where the products table already existed before the featured flag was added.
alter table public.products add column if not exists is_featured boolean not null default false;
-- Legacy table retained if it already exists. The storefront does not write orders here; all order requests go through WhatsApp.
create table if not exists orders (id uuid primary key default gen_random_uuid(), ref text not null, user_id uuid references auth.users, customer_name text, email text, phone text, address text, notes text, items jsonb not null, total numeric not null, created_at timestamptz default now());
create or replace function public.is_admin() returns boolean language sql security definer stable set search_path = public as $$ select coalesce((select p.is_admin from public.profiles p where p.id=auth.uid()),false) $$;
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$ begin insert into public.profiles(id,email) values(new.id,new.email) on conflict do nothing; return new; end $$;
drop trigger if exists on_auth_user_created on auth.users; create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();
alter table profiles enable row level security; alter table products enable row level security; alter table orders enable row level security;
create policy "own profile read" on profiles for select using (id=auth.uid());
create policy "products public read" on products for select using (true);
create policy "products admin write" on products for all using (public.is_admin()) with check (public.is_admin());
create policy "orders insert" on orders for insert with check (user_id is null or user_id=auth.uid());
create policy "orders own read" on orders for select using (user_id=auth.uid() or public.is_admin());
insert into storage.buckets(id,name,public) values('product-images','product-images',true) on conflict do nothing;
create policy "images public read" on storage.objects for select using (bucket_id='product-images');
create policy "images admin write" on storage.objects for all using (bucket_id='product-images' and public.is_admin()) with check (bucket_id='product-images' and public.is_admin());
-- After your first Google sign-in, make yourself admin:
-- update profiles set is_admin = true where email = 'owner@gmail.com';
