
-- Add admin role check
CREATE OR REPLACE FUNCTION public.is_admin(userid uuid)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM auth.users
    WHERE id = userid
    AND raw_user_meta_data->>'role' = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update project policies to check for admin role
CREATE POLICY "Admin users can manage all projects"
ON projects
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));
