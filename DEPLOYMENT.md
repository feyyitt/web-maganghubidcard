# Deploy ke Vercel

## 1. Tambahkan environment variables

Di Vercel: **Project → Settings → Environment Variables**, tambahkan:

- `VITE_SUPABASE_URL` = `https://project-ref.supabase.co`
- `VITE_SUPABASE_ANON_KEY` = publishable key Supabase
- `VITE_PRODUCTION_URL` = `https://web-maganghubidcard.vercel.app`

Aktifkan ketiganya untuk Production. Jangan tambahkan `service_role` key atau secret key Supabase.

Setelah deploy pertama dan domain produksi diketahui, ubah `VITE_PRODUCTION_URL`, simpan, lalu lakukan redeploy.

## 2. Pastikan konfigurasi QR

QR peserta dibuat sebagai:

`VITE_PRODUCTION_URL/id/peserta-xx`

Setiap peserta memiliki `participant_code` unik, jadi kontennya berbeda per akun.

## 3. Konfigurasi Supabase Auth

Di Supabase: **Authentication → URL Configuration**:

- Site URL: `https://domain-vercel-produksi.vercel.app`
- Redirect URLs:
  - `http://127.0.0.1:5173/**` untuk pengujian lokal
  - `http://localhost:5173/**` jika memakai localhost
  - `https://domain-vercel-produksi.vercel.app/**`

Simpan perubahan sebelum menguji login dan daftar akun pada domain produksi.

## 4. Database

Untuk setup database baru, jalankan skrip berikut di Supabase SQL Editor secara berurutan:

1. `supabase-schema.sql`
2. `supabase-open-registration.sql`
3. `supabase-coordinator.sql`

## 5. Deploy

Repository GitHub: `https://github.com/feyyitt/web-maganghubidcard`.

Push ke branch `main` memicu deployment otomatis jika integrasi GitHub Vercel aktif. Build command `npm run build`; output directory `dist`.
