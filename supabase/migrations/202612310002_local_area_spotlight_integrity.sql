-- Local-area discovery and durable Premium Spotlight weekly allowance.
-- A submitted promotion remains in the carousel for its full 24-hour window,
-- even if the subscription expires during that window. Deleting a product must
-- not reset the vendor's rolling seven-day submission allowance.

alter table public.stores
  add column if not exists local_area text;

alter table public.premium_spotlight_submissions
  alter column product_id drop not null;

alter table public.premium_spotlight_submissions
  drop constraint if exists premium_spotlight_submissions_product_id_fkey;

alter table public.premium_spotlight_submissions
  add constraint premium_spotlight_submissions_product_id_fkey
  foreign key (product_id) references public.products(id) on delete set null;

drop policy if exists premium_spotlight_public_active_read on public.premium_spotlight_submissions;
create policy premium_spotlight_public_active_read
on public.premium_spotlight_submissions
for select to anon, authenticated
using (
  starts_at <= now()
  and ends_at > now()
  and product_id is not null
  and exists (
    select 1 from public.stores s
    where s.id = premium_spotlight_submissions.store_id
      and s.status = 'approved'
  )
  and exists (
    select 1 from public.products p
    where p.id = premium_spotlight_submissions.product_id
      and p.store_id = premium_spotlight_submissions.store_id
      and p.availability = 'available'
  )
);

create index if not exists stores_location_area_idx
  on public.stores(state, city, local_area);
