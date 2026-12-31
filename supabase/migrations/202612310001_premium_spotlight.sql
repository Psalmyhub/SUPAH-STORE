-- Premium vendor entitlement and 24-hour, vendor-selected product spotlights.
-- Payment processing is intentionally not included in this migration. A verified
-- payment integration will set stores.premium_until using a trusted server-side process.

alter table public.stores
  add column if not exists premium_until timestamptz;

create or replace function public.protect_store_premium_entitlement()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.is_admin()
     and new.premium_until is distinct from old.premium_until then
    raise exception 'Only trusted administrators or server-side payment processing can change premium entitlement';
  end if;
  return new;
end;
$$;

drop trigger if exists stores_protect_premium_entitlement on public.stores;
create trigger stores_protect_premium_entitlement
before update on public.stores
for each row execute function public.protect_store_premium_entitlement();

create table if not exists public.premium_spotlight_submissions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null default (now() + interval '24 hours'),
  created_at timestamptz not null default now(),
  constraint premium_spotlight_window check (ends_at = starts_at + interval '24 hours')
);

create index if not exists premium_spotlight_active_idx
  on public.premium_spotlight_submissions(starts_at, ends_at);
create index if not exists premium_spotlight_store_history_idx
  on public.premium_spotlight_submissions(store_id, created_at desc);

alter table public.premium_spotlight_submissions enable row level security;

drop policy if exists premium_spotlight_public_active_read on public.premium_spotlight_submissions;
create policy premium_spotlight_public_active_read
on public.premium_spotlight_submissions
for select to anon, authenticated
using (
  starts_at <= now() and ends_at > now()
  and exists (
    select 1 from public.stores s
    where s.id = store_id and s.status = 'approved'
      and s.premium_until > now()
  )
  and exists (
    select 1 from public.products p
    where p.id = product_id and p.store_id = store_id
      and p.availability = 'available'
  )
);

drop policy if exists premium_spotlight_vendor_history_read on public.premium_spotlight_submissions;
create policy premium_spotlight_vendor_history_read
on public.premium_spotlight_submissions
for select to authenticated
using (
  exists (select 1 from public.stores s where s.id = store_id and s.owner_id = (select auth.uid()))
  or public.is_admin()
);

-- Submission is atomic: it verifies ownership, store approval, premium entitlement,
-- product availability, and the rolling seven-day limit before inserting a 24-hour post.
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
    raise exception 'A Premium subscription, an approved store, and a published available product are required';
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
