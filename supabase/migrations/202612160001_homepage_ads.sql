-- Admin-managed homepage adverts with unique visitor view counts.
create table if not exists public.homepage_ads (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  description text,
  media_url text not null,
  media_path text not null unique,
  media_type text not null check (media_type in ('image', 'video')),
  is_active boolean not null default true,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  sort_order integer not null default 0,
  view_count bigint not null default 0 check (view_count >= 0),
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint homepage_ad_dates check (ends_at is null or ends_at > starts_at)
);

create index if not exists homepage_ads_active_dates_idx
  on public.homepage_ads(is_active, starts_at, ends_at, sort_order, created_at desc);

create table if not exists public.homepage_ad_views (
  id uuid primary key default gen_random_uuid(),
  ad_id uuid not null references public.homepage_ads(id) on delete cascade,
  viewer_id uuid not null,
  viewed_at timestamptz not null default now(),
  unique(ad_id, viewer_id)
);
create index if not exists homepage_ad_views_ad_idx on public.homepage_ad_views(ad_id);

alter table public.homepage_ads enable row level security;
alter table public.homepage_ad_views enable row level security;

create policy "homepage_ads_public_active_read" on public.homepage_ads
for select to anon, authenticated using (
  (is_active and starts_at <= now() and (ends_at is null or ends_at > now()))
  or public.is_admin()
);
create policy "homepage_ads_admin_manage" on public.homepage_ads
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "homepage_ad_views_admin_read" on public.homepage_ad_views
for select to authenticated using (public.is_admin());

create or replace function public.record_homepage_ad_view(p_ad_id uuid, p_viewer_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  inserted_count integer;
begin
  if p_ad_id is null or p_viewer_id is null then
    return;
  end if;

  if not exists (
    select 1 from public.homepage_ads
    where id = p_ad_id
      and is_active
      and starts_at <= now()
      and (ends_at is null or ends_at > now())
  ) then
    return;
  end if;

  insert into public.homepage_ad_views(ad_id, viewer_id)
  values (p_ad_id, p_viewer_id)
  on conflict (ad_id, viewer_id) do nothing;

  get diagnostics inserted_count = row_count;
  if inserted_count = 1 then
    update public.homepage_ads
    set view_count = view_count + 1
    where id = p_ad_id;
  end if;
end;
$$;

revoke all on function public.record_homepage_ad_view(uuid, uuid) from public;
grant execute on function public.record_homepage_ad_view(uuid, uuid) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'homepage-ads',
  'homepage-ads',
  true,
  52428800,
  array['image/jpeg','image/png','image/webp','video/mp4','video/webm']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "public_read_homepage_ad_media" on storage.objects
for select to anon, authenticated using (bucket_id = 'homepage-ads');

create policy "admin_upload_homepage_ad_media" on storage.objects
for insert to authenticated with check (bucket_id = 'homepage-ads' and public.is_admin());
create policy "admin_update_homepage_ad_media" on storage.objects
for update to authenticated using (bucket_id = 'homepage-ads' and public.is_admin())
with check (bucket_id = 'homepage-ads' and public.is_admin());
create policy "admin_delete_homepage_ad_media" on storage.objects
for delete to authenticated using (bucket_id = 'homepage-ads' and public.is_admin());
