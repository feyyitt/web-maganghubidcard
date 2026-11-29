-- ============================================================
-- MagangHub Digital ID Card - Balai Bahasa Provinsi Sulut
-- Supabase Database & Security Schema
-- Jalankan seluruh script ini di Supabase SQL Editor
-- ============================================================

-- 1. Create the profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users (id) ON DELETE CASCADE PRIMARY KEY,
    participant_code TEXT UNIQUE NOT NULL CHECK (
        participant_code ~ '^[a-z0-9-]+$'
    ),
    full_name TEXT NOT NULL DEFAULT '',
    photo_url TEXT,
    institution TEXT NOT NULL DEFAULT 'Balai Bahasa Provinsi Sulawesi Utara',
    internship_position TEXT DEFAULT '',
    university TEXT DEFAULT '',
    major TEXT DEFAULT '',
    start_date DATE,
    end_date DATE,
    status TEXT NOT NULL DEFAULT 'AKTIF' CHECK (
        status IN ('AKTIF', 'SELESAI')
    ),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT valid_internship_dates CHECK (
        end_date IS NULL
        OR start_date IS NULL
        OR end_date >= start_date
    )
);

-- 2. Trigger: auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = pg_catalog.now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at ON public.profiles;

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 3. Trigger: prevent participant from changing id or participant_code
-- (menjaga agar QR Code permanen & mencegah pembajakan kode peserta)
CREATE OR REPLACE FUNCTION public.protect_immutable_profile_fields()
RETURNS TRIGGER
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
    IF NEW.institution IS DISTINCT FROM OLD.institution
      OR NEW.internship_position IS DISTINCT FROM OLD.internship_position
      OR NEW.start_date IS DISTINCT FROM OLD.start_date
      OR NEW.end_date IS DISTINCT FROM OLD.end_date
      OR NEW.status IS DISTINCT FROM OLD.status THEN
      RAISE EXCEPTION 'Data penugasan hanya dapat diubah oleh koordinator';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS protect_profile_immutable_fields ON public.profiles;

CREATE TRIGGER protect_profile_immutable_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_immutable_profile_fields();

-- 4. Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Hapus policy lama jika ada agar idempotent
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

DROP POLICY IF EXISTS "No one can delete profiles" ON public.profiles;

REVOKE ALL ON public.profiles FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.profiles TO authenticated;

GRANT
UPDATE (
    full_name,
    photo_url,
    university,
    major
) ON public.profiles TO authenticated;

-- Policy: Peserta hanya bisa membaca baris profil miliknya sendiri (melindungi UUID/internal fields)
-- Akses publik menggunakan view public_profiles di bawah.
CREATE POLICY "Users can view own profile" ON public.profiles FOR
SELECT USING (auth.uid () = id);

-- Policy: Peserta hanya bisa mengubah profil miliknya sendiri
CREATE POLICY "Users can update own profile" ON public.profiles FOR
UPDATE USING (auth.uid () = id)
WITH
    CHECK (auth.uid () = id);

-- Policy: Tidak ada delete publik
CREATE POLICY "No one can delete profiles" ON public.profiles FOR DELETE USING (false);

-- 5. Public view (hanya kolom aman untuk QR scan tanpa UUID/created_at/updated_at)
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT
    participant_code,
    full_name,
    photo_url,
    institution,
    internship_position,
    university,
    major,
    start_date,
    end_date,
    status
FROM public.profiles;

REVOKE ALL ON public.public_profiles
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- 6. Create Storage bucket "avatars" (Public, max 5MB, JPG/PNG/WebP)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 7. Storage RLS policies (folder harus sama dengan auth.uid())
DROP POLICY IF EXISTS "Users can upload own avatar" ON storage.objects;

DROP POLICY IF EXISTS "Users can update own avatar" ON storage.objects;

DROP POLICY IF EXISTS "Users can delete own avatar" ON storage.objects;

DROP POLICY IF EXISTS "Avatars are publicly accessible" ON storage.objects;

CREATE POLICY "Users can upload own avatar"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update own avatar"
  ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete own avatar"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Avatars are publicly accessible" ON storage.objects FOR
SELECT USING (bucket_id = 'avatars');

-- 8. Seed data peserta MagangHub - Balai Bahasa Provinsi Sulawesi Utara
-- Setelah membuat/invite akun user di Supabase Authentication -> Users,
-- salin UUID masing-masing user dan jalankan INSERT berikut:
/*
INSERT INTO public.profiles (id, participant_code, full_name, institution, internship_position, university, major, start_date, end_date, status)
VALUES
('uuid-user-01', 'peserta-01', 'Nama Peserta 1', 'Balai Bahasa Provinsi Sulawesi Utara', 'Staf Humas & Media', 'Universitas Sam Ratulangi', 'Ilmu Komunikasi', '2026-02-01', '2026-07-31', 'AKTIF'),
('uuid-user-02', 'peserta-02', 'Nama Peserta 2', 'Balai Bahasa Provinsi Sulawesi Utara', 'Asisten Peneliti Bahasa', 'Universitas Negeri Manado', 'Pendidikan Bahasa Indonesia', '2026-02-01', '2026-07-31', 'AKTIF');
*/