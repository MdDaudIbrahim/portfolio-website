
-- Drop and recreate the projects table with proper ID handling
DROP TABLE IF EXISTS projects CASCADE;

-- Recreate projects table with proper ID configuration
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    tags TEXT[],
    demo_link TEXT,
    code_link TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Disable RLS temporarily
ALTER TABLE projects DISABLE ROW LEVEL SECURITY;

-- Enable RLS with permissive policy
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Create permissive policy
CREATE POLICY "Allow all operations"
ON projects FOR ALL
TO public
USING (true)
WITH CHECK (true);

-- Grant all permissions
GRANT ALL ON projects TO public;
GRANT ALL ON projects TO anon;
GRANT ALL ON projects TO authenticated;
GRANT USAGE ON SEQUENCE projects_id_seq TO public;
GRANT USAGE ON SEQUENCE projects_id_seq TO anon;
GRANT USAGE ON SEQUENCE projects_id_seq TO authenticated;
