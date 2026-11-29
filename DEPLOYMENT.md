# Deploy ke Vercel

## 1. Tambahkan environment variables

Di Vercel: **Project → Settings → Environment Variables**, tambahkan:

- `VITE_SUPABASE_URL` = `https://project-ref.supabase.co`
- `VITE_SUPABASE_ANON_KEY` = publishable key Supabase
- `VITE_PRODUCTION_URL` = URL domain produksi Vercel, misalnya `https://maganghub-digital-id.vercel.app`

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

## 4. Deploy

Karena folder ini belum terhubung ke Git atau Vercel CLI, opsi paling sederhana:

1. Push/project folder ke GitHub.
2. Di Vercel pilih **Add New → Project**.
3. Import repository GitHub.
4. Framework preset: Vite.
5. Build command: `npm run build`.
6. Output directory: `dist`.
7. Tambahkan environment variables lalu deploy.
