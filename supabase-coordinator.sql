-- Coordinator role migration for manual participant assignment management.
-- Run this after supabase-schema.sql and supabase-open-registration.sql.

CREATE OR REPLACE FUNCTION public.is_coordinator()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'coordinator',
    FALSE
  );
$$;

DROP POLICY IF EXISTS "Coordinators can view all profiles" ON public.profiles;

CREATE POLICY "Coordinators can view all profiles" ON public.profiles FOR
SELECT USING (public.is_coordinator ());

DROP POLICY IF EXISTS "Coordinators can update all profiles" ON public.profiles;

CREATE POLICY "Coordinators can update all profiles" ON public.profiles FOR
UPDATE USING (public.is_coordinator ())
WITH
    CHECK (public.is_coordinator ());

REVOKE UPDATE ON public.profiles FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.profiles TO authenticated;

GRANT
UPDATE (
    full_name,
    photo_url,
    institution,
    internship_position,
    university,
    major,
    start_date,
    end_date,
    status
) ON public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.protect_immutable_profile_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.role() = 'authenticated' THEN
    IF NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'ID peserta tidak dapat diubah';
    END IF;

    IF NEW.participant_code IS DISTINCT FROM OLD.participant_code THEN
      RAISE EXCEPTION 'Kode peserta tidak dapat diubah';
    END IF;

    IF NOT public.is_coordinator()
      AND (
        NEW.institution IS DISTINCT FROM OLD.institution
        OR NEW.internship_position IS DISTINCT FROM OLD.internship_position
        OR NEW.start_date IS DISTINCT FROM OLD.start_date
        OR NEW.end_date IS DISTINCT FROM OLD.end_date
        OR NEW.status IS DISTINCT FROM OLD.status
      ) THEN
      RAISE EXCEPTION 'Data penugasan hanya dapat diubah oleh koordinator';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_immutable_fields ON public.profiles;

CREATE TRIGGER protect_profile_immutable_fields
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.protect_immutable_profile_fields();

-- Give the developer account the coordinator role while preserving peserta-01.
UPDATE auth.users
SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb)
|| '{"role":"coordinator"}'::jsonb
WHERE email = 'faith911416@gmail.com';