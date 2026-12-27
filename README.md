# PhotoGallery

Platform berbagi foto sesuai [PRD.md](PRD.md) v1.0.0: pengunjung dapat melihat galeri dan memberi like tanpa login; pengguna terdaftar dapat mendaftar, masuk, mengunggah, mengedit, dan menghapus foto miliknya. Tahap saat ini adalah **autentikasi, galeri publik, pengelolaan foto, sistem like, serta testing dan optimasi**; yang tersisa hanya deployment (Phase 7).

## Video Penjelasan

- [Video demo PhotoGallery](https://drive.google.com/file/d/1bhT0EZDQdddu8LBiEPF6zTWX9OfxgV-o/view?usp=sharing)

## Database (.sql)

Struktur database tersedia dalam file SQL migration berikut:

- [`20261220122001_init_photogallery.sql`](supabase/migrations/20261220122001_init_photogallery.sql) — tabel, relasi, constraint, index, trigger, RLS, RPC `like_photo`, bucket Storage `photos`, dan policy-nya
- [`20261220122040_revoke_trigger_function_execute.sql`](supabase/migrations/20261220122040_revoke_trigger_function_execute.sql) — pencabutan izin eksekusi function trigger dari `public`, `anon`, dan `authenticated`

Detail schema dan hasil verifikasi ada di [DATABASE.md](DATABASE.md).

## Teknologi

| Lapisan         | Teknologi                                                          |
| --------------- | ------------------------------------------------------------------ |
| Framework       | Next.js 16.5 (App Router, Cache Components, proxy)                 |
| Bahasa          | TypeScript strict                                                  |
| UI              | React 19, Tailwind CSS v4, shadcn/ui (Radix), Lucide React, Sonner |
| Backend         | Supabase (PostgreSQL, Auth, Storage, Row Level Security)           |
| Klien Supabase  | `@supabase/supabase-js`, `@supabase/ssr`                           |
| Form & validasi | React Hook Form, Zod                                               |
| Kualitas kode   | ESLint, Prettier + `prettier-plugin-tailwindcss`                   |
| Package manager | npm                                                                |

## Persyaratan

- Node.js 20.9 atau lebih baru dan npm
- Project Supabase (sudah dibuat: `photogallery`, ref `krldexmcnuwaiqugtxxx`)
- Supabase CLI (`npx supabase`) untuk mengelola migration
- Docker (opsional) bila ingin menjalankan stack Supabase lokal

## Menjalankan proyek

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Environment variables dibaca dari `.env.local` (tidak di-commit). Tanpa environment variables Supabase, halaman tetap tampil dan proxy melewati pemeriksaan sesi; fitur yang membutuhkan Supabase akan gagal dengan pesan konfigurasi.

## Deploy

Deployment belum dijalankan (repo belum memiliki remote Git dan akses Vercel). Langkah yang perlu dilakukan saat deploy:

1. Push repo ke GitHub/GitLab, lalu impor project di Vercel (atau host Node.js lain yang mendukung Next.js 16).
2. Set environment variables produksi: `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (jangan memakai service role key).
3. Di Supabase Dashboard → Authentication → URL Configuration, ubah Site URL ke domain produksi dan tambahkan `https://<domain>/auth/callback` ke Redirect URLs.
4. Jalankan `npm run build` lalu `npm run start` (atau biarkan Vercel memakai `next build`).
5. Smoke test setelah deploy: Beranda, register/login, verifikasi email, upload/edit/hapus, like tamu dan login, serta gambar termuat lewat `/_next/image`.

### Script

| Script                 | Fungsi                                  |
| ---------------------- | --------------------------------------- |
| `npm run dev`          | Development server                      |
| `npm run build`        | Production build                        |
| `npm run start`        | Menjalankan hasil build                 |
| `npm run lint`         | ESLint                                  |
| `npm run typecheck`    | Pemeriksaan TypeScript (`tsc --noEmit`) |
| `npm run format`       | Format seluruh proyek dengan Prettier   |
| `npm run format:check` | Cek format tanpa mengubah file          |

## Environment variables

Salin `.env.example` menjadi `.env.local`, lalu isi:

| Variabel                               | Sumber di Supabase Dashboard                                         |
| -------------------------------------- | -------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Project Settings → Data API → Project URL                            |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Project Settings → API Keys → Publishable key (`sb_publishable_...`) |

Catatan keamanan:

- Jangan pernah meng-commit `.env.local` atau kredensial asli.
- Jangan memakai `service_role` key di browser atau di variabel `NEXT_PUBLIC_*`.
- Publishable key aman untuk browser karena akses data dibatasi RLS.
- `.env.local` saat ini sudah berisi URL dan publishable key project `photogallery`; nilainya tidak ditulis di dokumentasi.

## Status Supabase

Project `photogallery` (`krldexmcnuwaiqugtxxx`, region `ap-southeast-2`) dikelola lewat Supabase MCP. Yang sudah diterapkan:

- Tabel `profiles`, `photos`, `photo_likes` beserta FK, check constraint, trigger, dan index.
- RLS dan policy pada ketiga tabel.
- RPC `public.like_photo(p_photo_id uuid)` untuk like tamu dan user tanpa INSERT policy langsung.
- Bucket Storage `photos` (public read, maks 5 MB, `image/jpeg`, `image/png`, `image/webp`) beserta policy kepemilikan folder.

File migration lokal:

- `supabase/migrations/20261220122001_init_photogallery.sql`
- `supabase/migrations/20261220122040_revoke_trigger_function_execute.sql`

Keduanya sudah tercatat di riwayat migration remote dengan versi yang sama. Detail schema dan hasil verifikasi ada di [DATABASE.md](DATABASE.md).

### Menjalankan migration di lingkungan lain

```bash
npx supabase login
npx supabase link --project-ref krldexmcnuwaiqugtxxx
npx supabase db push
```

Atau jalankan stack lokal (butuh Docker):

```bash
npx supabase start
npx supabase db reset   # menjalankan migration + seed.sql
```

Lalu ambil URL dan publishable key dari output `npx supabase status` dan masukkan ke `.env.local`.

### Pengaturan manual di Dashboard

Pengguna manusia mengelola Supabase Dashboard secara manual. Untuk alur email verifikasi dan reset kata sandi, atur:

- Authentication → URL Configuration → Site URL: `http://localhost:3000`
- Authentication → URL Configuration → Redirect URLs: `http://localhost:3000/auth/callback` (tambahkan URL produksi dengan path yang sama saat deploy). Route ini dipakai untuk verifikasi email (`next` default `/`) dan reset kata sandi (`next=/reset-password`).
- Email confirmation aktif (default project ini `mailer_autoconfirm: false`), sehingga pengguna baru harus klik tautan verifikasi sebelum bisa masuk.
- Opsional untuk verifikasi lintas perangkat atau bila email dibuka di browser lain: ganti template email Confirm signup agar mengarah ke route callback dengan `token_hash` dan `type`:
  `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=signup`
  Template default `{{ .ConfirmationURL }}` sudah bekerja di browser yang sama karena memakai PKCE `code` yang tersimpan di cookie.
- Opsional untuk reset kata sandi lintas perangkat: ganti template email Reset password agar mengarah ke route callback:
  `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password`
  Template default `{{ .ConfirmationURL }}` bekerja di browser yang sama. Tautan dari template default yang dibuka di perangkat/browser lain bisa gagal karena PKCE verifier tidak ada di browser tersebut.
- SMTP bawaan Supabase membatasi pengiriman email (2 email/jam per proyek). Untuk produksi, pasang SMTP kustom di Authentication → SMTP Settings agar email reset tidak masuk spam dan tidak cepat terkena rate limit.
- Jangan menaruh service role key di kode aplikasi.

> Database, RLS, RPC, alur auth (register, verifikasi email, login, lupa kata sandi + reset lewat email, sesi, logout, proteksi rute), galeri publik, pengelolaan foto (upload, edit, hapus), like (tamu + pengguna login), responsive design, error handling, dan optimasi gambar sudah diuji end-to-end terhadap project Supabase `photogallery`. Halaman profil belum diimplementasikan dan deployment belum dijalankan.

## Struktur singkat

```text
src/
├── app/            # Route App Router: (public), (auth), (dashboard)
├── components/     # ui (shadcn), layout, gallery, auth, photos, shared
├── features/       # Modul fitur: auth, gallery, photos, likes (sudah ada)
├── hooks/          # Custom React hooks
├── lib/            # supabase, utils, photo, validations (auth, photo)
├── types/          # Tipe domain (Profile, Photo, PhotoLike, ActionResult)
└── constants/      # Konstanta aplikasi dan rute
supabase/           # config, migrations, seed.sql
PRD.md              # Product Requirements Document
```

## Dokumentasi

- [PRD.md](PRD.md) — kebutuhan produk, aturan bisnis, acceptance criteria
- [ARCHITECTURE.md](ARCHITECTURE.md) — arsitektur, alur data, auth, storage
- [DATABASE.md](DATABASE.md) — schema, relasi, index, RLS, storage policies
- [DEVELOPMENT.md](DEVELOPMENT.md) — workflow, konvensi, migration, komponen
- [DESIGN.md](DESIGN.md) — design system dan token visual

## Status tahap saat ini

Sudah ada:

- Scaffold Next.js + TypeScript strict + Tailwind CSS v4 + shadcn/ui
- Klien Supabase browser & server, proxy pembaruan sesi, proteksi rute `/upload` dan `/my-photos`
- Design token dan komponen dasar (button, input, textarea, label, card, dialog, badge, skeleton, separator)
- Schema Zod untuk auth (`loginSchema`, `registerSchema`, `forgotPasswordSchema`, `resetPasswordSchema`) dan foto (`photoInputSchema`, `photoIdSchema`, `getPhotoFileError`)
- Migration database + storage + RLS + RPC like yang sudah diterapkan ke project Supabase
- Autentikasi lengkap:
  - Register dengan validasi React Hook Form + Zod, profil otomatis lewat trigger `on_auth_user_created`, deteksi email duplikat, dan redirect ke halaman masuk setelah verifikasi email
  - Verifikasi email lewat route `/auth/callback` (mendukung PKCE `code` dan `token_hash` + `type`)
  - Login dengan pesan error yang jelas, sesi tersimpan di cookie, redirect ke Beranda
  - Lupa kata sandi: tautan di form login, `/forgot-password` mengirim email reset lewat Supabase Auth dengan respons generik (tanpa enumerasi email), tautan dikonfirmasi lewat `/auth/callback` menuju `/reset-password`, password baru disimpan lewat `updatePasswordAction`, lalu semua sesi dicabut dan pengguna diarahkan ke `/login` dengan notice
  - Logout lewat Server Action yang menghapus sesi lokal dan mengembalikan tampilan Guest
  - Header dan Beranda dinamis sesuai status sesi (Guest: Masuk/Daftar; pengguna: Unggah, Foto saya, nama, Keluar)
  - Navigasi responsif: header desktop di ≥768px; bottom navigation bar fixed di mobile (<768px) dengan item aktif, safe-area, dan tab Akun berisi nama + konfirmasi logout
  - Dialog konfirmasi logout mencegah logout tidak sengaja (tombol Batal + Keluar)
  - Halaman `/upload`, `/my-photos`, dan `/my-photos/[id]/edit` dijaga di server (`requireUser()`) selain oleh proxy
  - Pengguna yang sudah login diarahkan dari `/login` dan `/register` ke Beranda
- Galeri publik lengkap:
  - Query `photos` + `profiles(full_name)` + hitungan `photo_likes` dalam satu request PostgREST, urut terbaru, 12 foto per halaman (`?page=N`)
  - Kartu foto dengan gambar lazy-load, nama foto, nama pemilik, tombol like, dan jumlah like
  - Modal detail foto (gambar, nama, deskripsi, pemilik, tanggal upload, jumlah like, tombol like) yang menutup lewat tombol Tutup, Escape, atau klik area luar
  - State loading (skeleton), kosong, error, halaman di luar jangkauan, dan offline
  - Grid responsif mobile, tablet, dan desktop
- Sistem like lengkap:
  - Tombol like di kartu galeri dan modal detail; setiap klik menambah satu like tanpa toggle
  - `likePhotoAction` memvalidasi UUID dan memanggil RPC `like_photo` untuk tamu maupun pengguna login, lalu me-revalidate Beranda
  - Update jumlah optimistis, kunci klik ganda per foto saat request berjalan, rollback jumlah + toast error bila gagal, dan jumlah tetap konsisten setelah reload
  - Hitungan like memakai agregat `photo_likes(count)` dalam query galeri yang sama dengan dukungan index `photo_likes_photo_id_idx`
- Pengelolaan foto lengkap:
  - Upload `/upload`: satu JPEG/PNG/WebP maksimal 5 MB, validasi nama (3–150 karakter) dan deskripsi (wajib, maksimal 1.000 karakter), preview gambar sebelum upload, state loading, toast berhasil/gagal, dan redirect ke Foto Saya
  - Server Action `createPhotoAction`: verifikasi user, upload ke bucket `photos` pada `<user_id>/<uuid>.<ext>`, simpan baris `photos`, hapus objek jika insert gagal, dan revalidate Beranda + Foto Saya
  - Foto Saya `/my-photos`: hanya foto milik user login, tabel No/Foto/Nama/Deskripsi/Like/Tanggal Upload/Aksi, pencarian nama case-insensitive lewat `?q=`, state loading/kosong/tanpa hasil/error/offline, responsif mobile tanpa overflow halaman
  - Edit `/my-photos/[id]/edit`: khusus pemilik; ubah nama, deskripsi, dan opsional gambar; gambar baru diunggah sebelum update database dan gambar lama dihapus setelah update berhasil; like dan tanggal unggah asli dipertahankan; foto milik orang lain atau ID tidak valid menghasilkan 404
  - Hapus: dialog konfirmasi Radix (Batal, Escape, klik overlay), `deletePhotoAction` menghapus objek Storage lalu baris `photos` (like ikut terhapus lewat `ON DELETE CASCADE`), revalidate Beranda + Foto Saya, dan toast
  - Batas body Server Action `6mb` di `next.config.ts` untuk memberi ruang multipart di atas batas file 5 MB
- Testing dan optimasi (Phase 7):
  - Uji E2E CRUD foto, auth (register, validasi, login, logout, proteksi rute, callback verifikasi), RLS, dan Storage policies dengan dua user uji; seluruh data uji sudah dibersihkan
  - Responsive 390px/768px/1440px tanpa overflow horizontal pada galeri, modal, Foto Saya, dialog hapus, upload, edit, login, dan register
  - Error handling: validasi form, file invalid/terlalu besar, kredensial salah, email belum diverifikasi, halaman 404, offline notice, like rollback, dan toast error
  - Optimasi gambar: `next/image` optimizer diaktifkan dengan `images.remotePatterns` yang dibatasi ke host/path Storage project; gambar 1600×1200 turun dari ±568 KB menjadi ±60 KB pada lebar 640; LCP lokal ±0,65–0,70 dtk dan CLS 0 (throttling 4x CPU + Fast 3G)
  - Optimasi query: galeri tetap satu request PostgREST dengan agregat `photo_likes(count)`; tidak ada N+1

Belum ada (tahap berikutnya sesuai fase di PRD):

- Deployment ke hosting produksi (lihat bagian Deploy)
- Halaman edit profil dan akses profil pengguna lain
- Pengujian otomatis (belum ada test runner yang dipasang)
