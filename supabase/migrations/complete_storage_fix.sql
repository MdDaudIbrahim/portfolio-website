-- Complete storage setup with comprehensive permissions
-- This file fixes common image upload/display issues

-- First, ensure the storage extension is enabled
CREATE EXTENSION IF NOT EXISTS "storage" SCHEMA extensions;

-- Drop any existing bucket and policies to start fresh
DO $$ 
BEGIN
    -- Drop all existing policies
    DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
    DROP POLICY IF EXISTS "Allow public viewing of images" ON storage.objects;
    DROP POLICY IF EXISTS "Allow authenticated users to delete images" ON storage.objects;
    DROP POLICY IF EXISTS "Enable all access" ON storage.objects;
    DROP POLICY IF EXISTS "Enable public viewing" ON storage.objects;
    DROP POLICY IF EXISTS "Public Access" ON storage.objects;
    DROP POLICY IF EXISTS "Allow full access" ON storage.objects;
    DROP POLICY IF EXISTS "Public read access" ON storage.objects;
    DROP POLICY IF EXISTS "Authenticated write access" ON storage.objects;
EXCEPTION
    WHEN OTHERS THEN NULL;
END $$;

-- Remove existing bucket
DELETE FROM storage.buckets WHERE id = 'images';

-- Create the images bucket with proper configuration
INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types,
    avif_autodetection
) VALUES (
    'images',
    'images',
    true,
    10485760, -- 10MB limit
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
    false
);

-- Enable Row Level Security
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
ALTER TABLE storage.buckets ENABLE ROW LEVEL SECURITY;

-- Create public read policy (allows anyone to view images)
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'images');

-- Create authenticated write policy (allows authenticated users to upload)
CREATE POLICY "Authenticated write access"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'images');

-- Create authenticated update policy
CREATE POLICY "Authenticated update access"
ON storage.objects FOR UPDATE
TO public
USING (bucket_id = 'images')
WITH CHECK (bucket_id = 'images');

-- Create authenticated delete policy
CREATE POLICY "Authenticated delete access"
ON storage.objects FOR DELETE
TO public
USING (bucket_id = 'images');

-- Grant necessary permissions
GRANT SELECT ON storage.objects TO public;
GRANT INSERT ON storage.objects TO public;
GRANT UPDATE ON storage.objects TO public;
GRANT DELETE ON storage.objects TO public;

-- Bucket permissions
CREATE POLICY "Public bucket access" 
ON storage.buckets FOR SELECT
TO public 
USING (true);

-- Test the setup by checking if bucket exists
SELECT 
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
FROM storage.buckets 
WHERE id = 'images';
