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

-- Recreate the submission function with fully qualified ownership checks.
-- This avoids accidentally comparing a products.store_id column to itself.
create or replace function public.submit_premium_spotlight_product(p_product_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_store_id uuid;
  v_submission_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Please sign in as a vendor before submitting a spotlight';
  end if;

  select s.id into v_store_id
  from public.stores s
  join public.products p on p.store_id = s.id
  where p.id = p_product_id
    and s.owner_id = auth.uid()
    and s.status = 'approved'
    and s.premium_until > now()
    and p.availability = 'available';

  if v_store_id is null then
    raise exception 'An active Premium subscription, approved store and available published product are required';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_store_id::text, 0));

  if exists (
    select 1 from public.premium_spotlight_submissions ps
    where ps.store_id = v_store_id
      and ps.created_at > now() - interval '7 days'
  ) then
    raise exception 'Your next spotlight submission will be available seven days after your last submission';
  end if;

  insert into public.premium_spotlight_submissions(store_id, product_id, starts_at, ends_at)
  values (v_store_id, p_product_id, now(), now() + interval '24 hours')
  returning id into v_submission_id;

  return v_submission_id;
end;
$$;

revoke all on function public.submit_premium_spotlight_product(uuid) from public;
grant execute on function public.submit_premium_spotlight_product(uuid) to authenticated;
