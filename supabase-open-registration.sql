-- Open registration for the 12 MagangHub accounts.
-- Run this migration after supabase-schema.sql.

DROP TRIGGER IF EXISTS create_profile_from_registration_invite ON auth.users;

DROP FUNCTION IF EXISTS public.create_profile_from_registration_invite ();

DROP FUNCTION IF EXISTS public.claim_participant_registration (TEXT, TEXT);

DROP TABLE IF EXISTS public.participant_registration_invites;

CREATE OR REPLACE FUNCTION public.create_profile_on_signup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_profile_count INTEGER;
    v_participant_code TEXT;
    v_full_name TEXT := NULLIF(
        pg_catalog.btrim(NEW.raw_user_meta_data ->> 'full_name'),
        ''
    );
BEGIN
    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtext('maganghub-open-registration')
    );

    SELECT pg_catalog.count(*)
    INTO v_profile_count
    FROM public.profiles;

    IF v_profile_count >= 12 THEN
        RAISE EXCEPTION 'Batas 12 peserta MagangHub sudah tercapai';
    END IF;

    v_participant_code := 'peserta-' ||
        pg_catalog.lpad((v_profile_count + 1)::TEXT, 2, '0');

    INSERT INTO public.profiles (
        id,
        participant_code,
        full_name
    )
    VALUES (
        NEW.id,
        v_participant_code,
        COALESCE(v_full_name, '')
    );

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.create_profile_on_signup ()
FROM
    PUBLIC,
    anon,
    authenticated,
    service_role;

DROP TRIGGER IF EXISTS create_profile_on_signup ON auth.users;

CREATE TRIGGER create_profile_on_signup
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.create_profile_on_signup();

-- Create profiles for accounts that were registered before open signup was enabled.
WITH existing_users AS (
    SELECT
        u.id,
        COALESCE(
            NULLIF(pg_catalog.btrim(u.raw_user_meta_data ->> 'full_name'), ''),
            'Peserta MagangHub'
        ) AS full_name,
        pg_catalog.row_number() OVER (
            ORDER BY u.created_at, u.id
        ) AS account_number
    FROM auth.users AS u
    LEFT JOIN public.profiles AS p ON p.id = u.id
    WHERE p.id IS NULL
),
numbered_users AS (
    SELECT
        eu.id,
        eu.full_name,
        (
            (SELECT pg_catalog.count(*) FROM public.profiles) +
            pg_catalog.row_number() OVER (ORDER BY eu.account_number)
        ) AS profile_number
    FROM existing_users AS eu
)
INSERT INTO public.profiles (id, participant_code, full_name)
SELECT
    nu.id,
    'peserta-' || pg_catalog.lpad(nu.profile_number::TEXT, 2, '0'),
    nu.full_name
FROM numbered_users AS nu
WHERE nu.profile_number <= 12
ON CONFLICT (id) DO NOTHING;