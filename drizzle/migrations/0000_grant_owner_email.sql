CREATE OR REPLACE FUNCTION public.grant_designated_owner() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF lower(NEW.email)='msadq2msadq2130@gmail.com' THEN
    INSERT INTO public.user_roles(user_id,role) VALUES (NEW.id,'store_owner'),(NEW.id,'platform_owner') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.grant_designated_owner() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS on_auth_user_grant_owner ON auth.users;
CREATE TRIGGER on_auth_user_grant_owner AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.grant_designated_owner();
INSERT INTO public.user_roles(user_id,role)
SELECT u.id,r.role::public.app_role FROM auth.users u CROSS JOIN (VALUES ('store_owner'),('platform_owner')) r(role)
WHERE lower(u.email)='msadq2msadq2130@gmail.com' ON CONFLICT DO NOTHING;