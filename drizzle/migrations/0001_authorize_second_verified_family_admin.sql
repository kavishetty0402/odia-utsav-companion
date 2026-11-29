CREATE OR REPLACE FUNCTION public.is_family_admin_email(candidate text)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path = public
AS $$ SELECT COALESCE(lower(candidate) IN ('zcahksh@ucl.ac.uk', 'kavishetty73@gmail.com'), false) $$;

CREATE OR REPLACE FUNCTION public.grant_verified_admin_role()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF public.is_family_admin_email(NEW.email) AND NEW.email_confirmed_at IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role FROM auth.users
WHERE public.is_family_admin_email(email) AND email_confirmed_at IS NOT NULL
ON CONFLICT (user_id, role) DO NOTHING;

DO $$ BEGIN
  IF NOT public.is_family_admin_email('zcahksh@ucl.ac.uk') THEN RAISE EXCEPTION 'Original admin must remain eligible'; END IF;
  IF NOT public.is_family_admin_email('kavishetty73@gmail.com') THEN RAISE EXCEPTION 'Second admin must be eligible'; END IF;
  IF public.is_family_admin_email('visitor@example.com') OR public.is_family_admin_email(NULL) THEN RAISE EXCEPTION 'Visitors must not be eligible'; END IF;
END $$;