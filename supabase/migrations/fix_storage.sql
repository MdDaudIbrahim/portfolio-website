-- Drop existing policies
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public viewing of images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to delete images" ON storage.objects;

-- Recreate bucket if needed
INSERT INTO storage.buckets (id, name, public)
VALUES ('images', 'images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Create simpler policies
CREATE POLICY "Enable all access"
ON storage.objects FOR ALL
TO authenticated
USING (bucket_id = 'images')
WITH CHECK (bucket_id = 'images');

CREATE POLICY "Enable public viewing"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'images');

-- Enable RLS
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
