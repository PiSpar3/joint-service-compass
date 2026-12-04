CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name varchar(120) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users read own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);

CREATE POLICY "users update own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_cjts_auth_user_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  _display_name text;
BEGIN
  _display_name := NULLIF(btrim(NEW.raw_user_meta_data ->> 'display_name'), '');
  IF _display_name IS NULL THEN
    _display_name := NULLIF(split_part(coalesce(NEW.email, ''), '@', 1), '');
  END IF;
  IF _display_name IS NULL THEN
    _display_name := 'CJTS User';
  END IF;

  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, left(_display_name, 120))
  ON CONFLICT (id) DO NOTHING;

  IF lower(coalesce(NEW.email, '')) = 'cjtslagosdivision@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role, state)
    VALUES (NEW.id, 'super_admin'::public.app_role, NULL)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_cjts_auth_user_signup() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER on_auth_user_created_cjts_profile_and_admin
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_cjts_auth_user_signup();