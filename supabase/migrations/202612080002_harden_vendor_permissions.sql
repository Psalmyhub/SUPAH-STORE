-- Harden vendor-created store records and product media permissions.
create or replace function public.protect_store_fields()
returns trigger language plpgsql as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      if new.owner_id <> auth.uid()
        or new.status not in ('draft', 'pending')
        or new.approved_at is not null
        or new.approved_by is not null
        or new.rejection_reason is not null then
        raise exception 'Vendor applications must start unapproved and belong to the signed-in vendor';
      end if;
    else
      if new.owner_id <> old.owner_id
        or (new.status is distinct from old.status and new.status not in ('draft', 'pending', 'rejected'))
        or (old.status in ('approved', 'suspended') and new.status is distinct from old.status)
        or new.approved_at is distinct from old.approved_at
        or new.approved_by is distinct from old.approved_by
        or new.rejection_reason is distinct from old.rejection_reason then
        raise exception 'You cannot change store ownership, approval or moderation fields';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists stores_protect_fields on public.stores;
create trigger stores_protect_fields
before insert or update on public.stores
for each row execute function public.protect_store_fields();

create policy "approved_vendor_update_product_media" on storage.objects
for update to authenticated using (
  bucket_id = 'product-images'
  and exists (select 1 from public.stores s
    where s.id::text = (storage.foldername(name))[1]
      and s.owner_id = (select auth.uid()) and s.status = 'approved')
) with check (
  bucket_id = 'product-images'
  and exists (select 1 from public.stores s
    where s.id::text = (storage.foldername(name))[1]
      and s.owner_id = (select auth.uid()) and s.status = 'approved')
);
