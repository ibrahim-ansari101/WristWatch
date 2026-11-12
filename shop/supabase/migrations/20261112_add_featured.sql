-- Add owner-controlled Hot-selling support without recreating or deleting existing products.
alter table public.products
add column if not exists is_featured boolean not null default false;
