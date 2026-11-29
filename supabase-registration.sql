-- One-time registration invitations for the 12 MagangHub participants.
-- Run this migration after supabase-schema.sql in Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS public.participant_registration_invites (
    participant_code TEXT PRIMARY KEY CHECK (
        participant_code ~ '^[a-z0-9-]+$'
    ),
    invite_code TEXT NOT NULL UNIQUE CHECK (
        invite_code ~ '^[a-f0-9]{32}$'
    ),
    claimed_by UUID UNIQUE REFERENCES auth.users (id) ON DELETE SET NULL,
    claimed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now ()
);

ALTER TABLE public.participant_registration_invites ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON
TABLE public.participant_registration_invites
FROM
    PUBLIC,
    anon,
    authenticated,
    service_role;

CREATE OR REPLACE FUNCTION public.claim_participant_registration(
    p_invite_code TEXT,
    p_full_name TEXT
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user_id UUID := auth.uid();
    v_participant_code TEXT;
    v_full_name TEXT := NULLIF(pg_catalog.btrim(p_full_name), '');
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Login diperlukan untuk mengklaim kode undangan';
    END IF;

    IF v_full_name IS NULL THEN
        RAISE EXCEPTION 'Nama lengkap wajib diisi';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = v_user_id
    ) THEN
        RAISE EXCEPTION 'Akun ini sudah memiliki profil';
    END IF;

    UPDATE public.participant_registration_invites
    SET claimed_by = v_user_id,
        claimed_at = pg_catalog.now()
    WHERE invite_code = pg_catalog.lower(pg_catalog.btrim(p_invite_code))
      AND claimed_by IS NULL
    RETURNING participant_code INTO v_participant_code;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Kode undangan tidak valid atau sudah digunakan';
    END IF;

    INSERT INTO public.profiles (id, participant_code, full_name)
    VALUES (v_user_id, v_participant_code, v_full_name);

    RETURN v_participant_code;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_participant_registration (TEXT, TEXT)
FROM PUBLIC, anon;

GRANT
EXECUTE ON FUNCTION public.claim_participant_registration (TEXT, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.create_profile_from_registration_invite()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_invite_code TEXT := NEW.raw_user_meta_data ->> 'registration_code';
    v_full_name TEXT := NULLIF(
        pg_catalog.btrim(NEW.raw_user_meta_data ->> 'full_name'),
        ''
    );
    v_participant_code TEXT;
BEGIN
    -- Allow accounts created manually by a Supabase administrator.
    -- Their profile can be activated later with the dashboard claim form.
    IF v_invite_code IS NULL OR v_full_name IS NULL THEN
        RETURN NEW;
    END IF;

    UPDATE public.participant_registration_invites
    SET claimed_by = NEW.id,
        claimed_at = pg_catalog.now()
    WHERE invite_code = pg_catalog.lower(pg_catalog.btrim(v_invite_code))
      AND claimed_by IS NULL
    RETURNING participant_code INTO v_participant_code;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Kode undangan tidak valid atau sudah digunakan';
    END IF;

    INSERT INTO public.profiles (id, participant_code, full_name)
    VALUES (NEW.id, v_participant_code, v_full_name);

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.create_profile_from_registration_invite ()
FROM
    PUBLIC,
    anon,
    authenticated,
    service_role;

DROP TRIGGER IF EXISTS create_profile_from_registration_invite ON auth.users;

CREATE TRIGGER create_profile_from_registration_invite
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.create_profile_from_registration_invite();

-- Run once after the migration to create 12 private, one-time codes.
-- Copy the results from the SELECT and send each code privately to its participant.
-- The invite table is not readable through the app API.
/*
INSERT INTO public.participant_registration_invites (participant_code, invite_code)
SELECT
'peserta-' || pg_catalog.lpad(participant_number::TEXT, 2, '0'),
pg_catalog.replace(pg_catalog.gen_random_uuid()::TEXT, '-', '')
FROM pg_catalog.generate_series(1, 12) AS sequence(participant_number)
ON CONFLICT (participant_code) DO NOTHING;

SELECT participant_code, invite_code
FROM public.participant_registration_invites
ORDER BY participant_code;
*/