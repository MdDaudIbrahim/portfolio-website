-- First, drop all existing storage policies
DO $$ 
BEGIN
    DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
    DROP POLICY IF EXISTS "Allow public viewing of images" ON storage.objects;
    DROP POLICY IF EXISTS "Allow authenticated users to delete images" ON storage.objects;
    DROP POLICY IF EXISTS "Enable all access" ON storage.objects;
    DROP POLICY IF EXISTS "Enable public viewing" ON storage.objects;
    DROP POLICY IF EXISTS "Public Access" ON storage.objects;
EXCEPTION
    WHEN OTHERS THEN NULL;
END $$;

-- Reset RLS
ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Create bucket without restrictions
DELETE FROM storage.buckets WHERE id = 'images';
INSERT INTO storage.buckets (id, name, public, avif_autodetection)
VALUES ('images', 'images', true, false);

-- Create a single permissive policy
CREATE POLICY "Allow full access"
ON storage.objects
FOR ALL
TO public
USING (true)
WITH CHECK (true);

-- Grant all permissions
GRANT ALL ON storage.objects TO public;
GRANT ALL ON storage.buckets TO public;
