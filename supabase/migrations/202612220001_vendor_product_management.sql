-- Allow an approved vendor to delete only products owned by their own approved store.
-- Existing admin deletion permission remains unchanged.
drop policy if exists "products_vendor_delete_own_approved_store" on public.products;
create policy "products_vendor_delete_own_approved_store" on public.products
for delete to authenticated using (
  exists (
    select 1 from public.stores s
    where s.id = store_id
      and s.owner_id = (select auth.uid())
      and s.status = 'approved'
  )
);
