-- Function to confirm users (development only)
CREATE OR REPLACE FUNCTION confirm_user(user_id uuid)
RETURNS void AS $$
BEGIN
  -- Update auth.users set confirmed_at
  UPDATE auth.users 
  SET email_confirmed_at = now(),
      confirmed_at = now()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION confirm_user TO authenticated;
GRANT EXECUTE ON FUNCTION confirm_user TO anon;
