-- The role tenant queries run as. It cannot log in, owns nothing and cannot bypass row-level
-- security; the application switches to it inside a transaction (SET LOCAL ROLE). Roles are
-- shared by every database in a Postgres instance, so this must tolerate the role existing.
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'athanic_app') THEN
    CREATE ROLE athanic_app NOLOGIN NOINHERIT;
  END IF;
END
$$;
