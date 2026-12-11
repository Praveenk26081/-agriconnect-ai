-- ========================================================
-- AGRICONNECT AI - SUPABASE STORAGE BUCKETS & POLICIES
-- ========================================================

-- 1. Create Buckets
INSERT INTO storage.buckets (id, name, public)
VALUES 
    ('crop-disease-images', 'crop-disease-images', true),
    ('marketplace-products', 'marketplace-products', true),
    ('community-media', 'community-media', true),
    ('digital-id-cards', 'digital-id-cards', true),
    ('profile-avatars', 'profile-avatars', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 2. Storage Policies for Crop Disease Images
CREATE POLICY "Public Read Crop Disease Images"
ON storage.objects FOR SELECT
USING (bucket_id = 'crop-disease-images');

CREATE POLICY "Authenticated Farmers Upload Disease Images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'crop-disease-images' AND auth.role() = 'authenticated');

-- 3. Storage Policies for Marketplace Products
CREATE POLICY "Public Read Marketplace Images"
ON storage.objects FOR SELECT
USING (bucket_id = 'marketplace-products');

CREATE POLICY "Sellers Upload Product Images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'marketplace-products' AND auth.role() = 'authenticated');

-- 4. Storage Policies for Community Media
CREATE POLICY "Public Read Community Media"
ON storage.objects FOR SELECT
USING (bucket_id = 'community-media');

CREATE POLICY "Authenticated Users Upload Community Media"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'community-media' AND auth.role() = 'authenticated');

-- 5. Storage Policies for Profile Avatars
CREATE POLICY "Public Read Avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'profile-avatars');

CREATE POLICY "Users Upload Own Avatar"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'profile-avatars' AND auth.role() = 'authenticated');
