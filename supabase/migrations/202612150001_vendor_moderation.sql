-- Vendor warnings and report-driven moderation for Supah Store.
create table if not exists public.vendor_warnings (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  admin_id uuid not null references public.profiles(id) on delete restrict,
  message text not null check (char_length(message) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists vendor_warnings_store_created_idx on public.vendor_warnings(store_id, created_at desc);
alter table public.vendor_warnings enable row level security;
create policy "vendor_warnings_owner_read" on public.vendor_warnings
for select to authenticated using (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid()))
  or public.is_admin()
);
create policy "vendor_warnings_admin_manage" on public.vendor_warnings
for all to authenticated using (public.is_admin()) with check (public.is_admin());
