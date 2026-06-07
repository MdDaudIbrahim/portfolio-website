
-- First, remove existing RLS policies for projects
DO $$ 
BEGIN
    DROP POLICY IF EXISTS "Allow public to view projects" ON projects;
    DROP POLICY IF EXISTS "Allow authenticated users to create projects" ON projects;
    DROP POLICY IF EXISTS "Allow authenticated users to update projects" ON projects;
    DROP POLICY IF EXISTS "Allow authenticated users to delete projects" ON projects;
EXCEPTION
    WHEN OTHERS THEN NULL;
END $$;

-- Temporarily disable RLS to reset
ALTER TABLE projects DISABLE ROW LEVEL SECURITY;

-- Create more permissive policies
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Allow all operations for now (development mode)
CREATE POLICY "Allow all operations"
ON projects
FOR ALL
TO public
USING (true)
WITH CHECK (true);

-- Grant necessary permissions
GRANT ALL ON projects TO public;
GRANT ALL ON projects TO anon;
GRANT ALL ON projects TO authenticated;
GRANT USAGE ON SEQUENCE projects_id_seq TO public;
GRANT USAGE ON SEQUENCE projects_id_seq TO anon;
GRANT USAGE ON SEQUENCE projects_id_seq TO authenticated;
