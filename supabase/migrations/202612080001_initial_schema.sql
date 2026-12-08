-- Supah Store initial schema
-- Apply with: supabase db push (after linking a Supabase project)
create extension if not exists pgcrypto;

create type public.user_role as enum ('vendor', 'admin');
create type public.store_status as enum ('draft', 'pending', 'approved', 'rejected', 'suspended');
create type public.product_availability as enum ('available', 'out_of_stock', 'archived');
create type public.analytics_event as enum ('store_view', 'product_view', 'order_click');
create type public.report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  phone text,
  role public.user_role not null default 'vendor',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  store_name text not null,
  slug text not null unique,
  description text,
  logo_url text,
  banner_url text,
  whatsapp_number text not null,
  phone_number text,
  category_id uuid references public.categories(id) on delete set null,
  state text not null,
  city text not null,
  address text,
  status public.store_status not null default 'draft',
  rejection_reason text,
  approved_at timestamptz,
  approved_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stores_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint stores_whatsapp_format check (whatsapp_number ~ '^[1-9][0-9]{7,14}$')
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  price numeric(14,2) not null check (price >= 0),
  compare_at_price numeric(14,2) check (compare_at_price is null or compare_at_price >= price),
  availability public.product_availability not null default 'available',
  variations jsonb not null default '[]'::jsonb check (jsonb_typeof(variations) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.featured_stores (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint featured_store_dates check (ends_at is null or ends_at > starts_at)
);

create table public.store_analytics (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  event_type public.analytics_event not null,
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  store_id uuid references public.stores(id) on delete cascade,
  product_id uuid references public.products(id) on delete cascade,
  reason text not null,
  description text,
  status public.report_status not null default 'open',
  created_at timestamptz not null default now(),
  constraint reports_target_required check (store_id is not null or product_id is not null)
);

create index stores_owner_id_idx on public.stores(owner_id);
create index stores_status_idx on public.stores(status);
create index stores_category_id_idx on public.stores(category_id);
create index stores_location_idx on public.stores(state, city);
create index products_store_id_idx on public.products(store_id);
create index products_category_id_idx on public.products(category_id);
create index products_availability_idx on public.products(availability);
create index products_search_idx on public.products using gin (
  to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, ''))
);
create index product_images_product_sort_idx on public.product_images(product_id, sort_order);
create index featured_stores_active_dates_idx on public.featured_stores(is_active, starts_at, ends_at);
create index store_analytics_store_date_idx on public.store_analytics(store_id, created_at desc);
create index store_analytics_product_date_idx on public.store_analytics(product_id, created_at desc);
create index reports_status_idx on public.reports(status);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger stores_set_updated_at before update on public.stores
for each row execute function public.set_updated_at();
create trigger products_set_updated_at before update on public.products
for each row execute function public.set_updated_at();

-- A newly registered account is always a vendor. Role is never accepted from signup metadata.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    new.raw_user_meta_data ->> 'phone',
    'vendor'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Security-definer helper avoids recursive profile RLS checks in admin policies.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Vendors may update their own profile details, but never their role or identity.
create or replace function public.protect_profile_fields()
returns trigger language plpgsql as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.id <> old.id or new.role <> old.role then
      raise exception 'You cannot change profile identity or role';
    end if;
  end if;
  return new;
end;
$$;
create trigger profiles_protect_fields before update on public.profiles
for each row execute function public.protect_profile_fields();

-- Vendor-owned store edits cannot grant approval or alter approval audit fields.
create or replace function public.protect_store_fields()
returns trigger language plpgsql as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.owner_id <> old.owner_id
      or new.status is distinct from old.status and new.status not in ('draft', 'pending', 'rejected')
      or old.status in ('approved', 'suspended') and new.status is distinct from old.status
      or new.approved_at is distinct from old.approved_at
      or new.approved_by is distinct from old.approved_by
      or new.rejection_reason is distinct from old.rejection_reason then
      raise exception 'You cannot change store ownership, approval or moderation fields';
    end if;
  end if;
  return new;
end;
$$;
create trigger stores_protect_fields before update on public.stores
for each row execute function public.protect_store_fields();

alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.featured_stores enable row level security;
alter table public.store_analytics enable row level security;
alter table public.reports enable row level security;

create policy "profiles_select_self_or_admin" on public.profiles
for select to authenticated using (id = (select auth.uid()) or public.is_admin());
create policy "profiles_update_self_or_admin" on public.profiles
for update to authenticated using (id = (select auth.uid()) or public.is_admin())
with check (id = (select auth.uid()) or public.is_admin());

create policy "categories_public_active" on public.categories
for select to anon, authenticated using (is_active or public.is_admin());
create policy "categories_admin_manage" on public.categories
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "stores_public_approved" on public.stores
for select to anon, authenticated using (status = 'approved' or owner_id = (select auth.uid()) or public.is_admin());
create policy "stores_vendor_create_own" on public.stores
for insert to authenticated with check (owner_id = (select auth.uid()) and status in ('draft', 'pending'));
create policy "stores_vendor_update_own" on public.stores
for update to authenticated using (owner_id = (select auth.uid()) or public.is_admin())
with check (owner_id = (select auth.uid()) or public.is_admin());
create policy "stores_admin_delete" on public.stores
for delete to authenticated using (public.is_admin());

create policy "products_public_available_approved_store" on public.products
for select to anon, authenticated using (
  availability = 'available'
  and exists (select 1 from public.stores s where s.id = store_id and s.status = 'approved')
  or exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid()))
  or public.is_admin()
);
create policy "products_vendor_insert_approved_store" on public.products
for insert to authenticated with check (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid()) and s.status = 'approved')
);
create policy "products_vendor_update_approved_store" on public.products
for update to authenticated using (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid()) and s.status = 'approved')
  or public.is_admin()
) with check (
  exists (select 1 from public.stores s where s.id = store_id and (s.owner_id = (select auth.uid()) or public.is_admin()) and s.status = 'approved')
  or public.is_admin()
);
create policy "products_admin_delete" on public.products
for delete to authenticated using (public.is_admin());

create policy "product_images_public_visible_products" on public.product_images
for select to anon, authenticated using (
  exists (select 1 from public.products p join public.stores s on s.id = p.store_id
    where p.id = product_id and p.availability = 'available' and s.status = 'approved')
  or exists (select 1 from public.products p join public.stores s on s.id = p.store_id
    where p.id = product_id and s.owner_id = (select auth.uid()))
  or public.is_admin()
);
create policy "product_images_vendor_manage_approved_store" on public.product_images
for all to authenticated using (
  exists (select 1 from public.products p join public.stores s on s.id = p.store_id
    where p.id = product_id and s.owner_id = (select auth.uid()) and s.status = 'approved')
  or public.is_admin()
) with check (
  exists (select 1 from public.products p join public.stores s on s.id = p.store_id
    where p.id = product_id and s.owner_id = (select auth.uid()) and s.status = 'approved')
  or public.is_admin()
);

create policy "featured_public_current_approved" on public.featured_stores
for select to anon, authenticated using (
  is_active and starts_at <= now() and (ends_at is null or ends_at > now())
  and exists (select 1 from public.stores s where s.id = store_id and s.status = 'approved')
  or public.is_admin()
);
create policy "featured_admin_manage" on public.featured_stores
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "analytics_public_insert_valid_store" on public.store_analytics
for insert to anon, authenticated with check (
  exists (select 1 from public.stores s where s.id = store_id and s.status = 'approved')
  and (product_id is null or exists (select 1 from public.products p where p.id = product_id and p.store_id = store_id))
);
create policy "analytics_vendor_read_own" on public.store_analytics
for select to authenticated using (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid()))
  or public.is_admin()
);

create policy "reports_public_submit" on public.reports
for insert to anon, authenticated with check (
  (store_id is not null and exists (select 1 from public.stores s where s.id = store_id and s.status = 'approved'))
  or (product_id is not null and exists (select 1 from public.products p join public.stores s on s.id = p.store_id
      where p.id = product_id and p.availability = 'available' and s.status = 'approved'))
);
create policy "reports_admin_read_manage" on public.reports
for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Public image buckets. Storage policies constrain writes to the owning vendor.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('store-logos', 'store-logos', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('store-banners', 'store-banners', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "public_read_store_media" on storage.objects
for select to anon, authenticated using (bucket_id in ('store-logos', 'store-banners'));
create policy "public_read_product_media" on storage.objects
for select to anon, authenticated using (bucket_id = 'product-images');

create policy "vendor_upload_own_store_media" on storage.objects
for insert to authenticated with check (
  bucket_id in ('store-logos', 'store-banners')
  and (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and exists (select 1 from public.stores s
    where s.id::text = (storage.foldername(name))[1]
      and s.owner_id = (select auth.uid()))
);
create policy "vendor_update_own_store_media" on storage.objects
for update to authenticated using (
  bucket_id in ('store-logos', 'store-banners')
  and exists (select 1 from public.stores s
    where s.id::text = (storage.foldername(name))[1] and s.owner_id = (select auth.uid()))
) with check (
  bucket_id in ('store-logos', 'store-banners')
  and exists (select 1 from public.stores s
    where s.id::text = (storage.foldername(name))[1] and s.owner_id = (select auth.uid()))
);
create policy "vendor_delete_own_store_media" on storage.objects
for delete to authenticated using (
  bucket_id in ('store-logos', 'store-banners')
  and exists (select 1 from public.stores s
    where s.id::text = (storage.foldername(name))[1] and s.owner_id = (select auth.uid()))
);

create policy "approved_vendor_upload_product_media" on storage.objects
for insert to authenticated with check (
  bucket_id = 'product-images'
  and (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and exists (select 1 from public.stores s
    where s.id::text = (storage.foldername(name))[1]
      and s.owner_id = (select auth.uid()) and s.status = 'approved')
);
create policy "approved_vendor_manage_product_media" on storage.objects
for delete to authenticated using (
  bucket_id = 'product-images'
  and exists (select 1 from public.stores s
    where s.id::text = (storage.foldername(name))[1]
      and s.owner_id = (select auth.uid()) and s.status = 'approved')
);
