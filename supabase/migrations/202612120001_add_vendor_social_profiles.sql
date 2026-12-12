-- Add social verification details to vendor business applications.
alter table public.stores
  add column if not exists owner_social_platform text,
  add column if not exists owner_social_handle text,
  add column if not exists social_page_url_1 text,
  add column if not exists social_page_url_2 text;

alter table public.stores
  add constraint stores_owner_social_platform_check
  check (
    owner_social_platform is null
    or owner_social_platform in ('Instagram', 'Facebook', 'TikTok', 'X', 'YouTube', 'LinkedIn', 'Other')
  );

alter table public.stores
  add constraint stores_social_page_url_1_valid
  check (social_page_url_1 is null or social_page_url_1 ~* '^https?://');

alter table public.stores
  add constraint stores_social_page_url_2_valid
  check (social_page_url_2 is null or social_page_url_2 ~* '^https?://');
