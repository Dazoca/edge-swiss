-- Members. Supabase Auth owns sign-in (auth.users); public.users is the member profile with the same id.
CREATE OR REPLACE FUNCTION public.handle_new_member() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.users (id, email, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'given_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'family_name', '')
  )
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.handle_new_member() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_member();

-- A member reads their own row and may change only their name and consents.
-- Roles, exclusion, ID fields, phone and email are server only.
DROP POLICY IF EXISTS "member reads own profile" ON public.users;
CREATE POLICY "member reads own profile" ON public.users FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "member updates own profile" ON public.users;
CREATE POLICY "member updates own profile" ON public.users FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid())) WITH CHECK (id = (SELECT auth.uid()));

REVOKE INSERT, UPDATE, DELETE ON public.users FROM anon, authenticated;
GRANT UPDATE (first_name, last_name, marketing_consent_at, publicity_consent) ON public.users TO authenticated;
