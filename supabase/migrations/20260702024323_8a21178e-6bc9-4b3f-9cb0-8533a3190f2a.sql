
DROP POLICY IF EXISTS "public read shop-media" ON storage.objects;
CREATE POLICY "public read shop-media" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'shop-media');
