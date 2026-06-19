
create policy "public read shop-media" on storage.objects for select to anon, authenticated using (bucket_id = 'shop-media');
create policy "admin insert shop-media" on storage.objects for insert to authenticated with check (bucket_id = 'shop-media' and public.has_role(auth.uid(),'admin'));
create policy "admin update shop-media" on storage.objects for update to authenticated using (bucket_id = 'shop-media' and public.has_role(auth.uid(),'admin'));
create policy "admin delete shop-media" on storage.objects for delete to authenticated using (bucket_id = 'shop-media' and public.has_role(auth.uid(),'admin'));
