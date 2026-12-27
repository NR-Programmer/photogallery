# Panduan Development

## Alur kerja

1. Ambil satu tugas/fitur kecil yang sesuai fase di [PRD.md](PRD.md).
2. Tentukan letak logika: domain/akses data di `src/features/<fitur>/`, UI di `src/components/` dan `src/app/`.
3. Tulis/ubah tipe di `src/types/` dan schema di `src/lib/validations/` bila perlu.
4. Implementasi, lalu jalankan verifikasi:
   ```bash
   npm run typecheck
   npm run lint
   npm run format:check
   npm run build
   ```
5. Update dokumentasi terkait bila ada keputusan baru.

## Konvensi kode

- **TypeScript strict** aktif. Hindari `any`; gunakan tipe eksplisit atau `unknown` lalu validasi dengan Zod.
- Jangan memakai `@ts-ignore` / `@ts-expect-error` untuk menutupi error.
- **Server Components default.** Tambahkan `"use client"` hanya bila butuh state, effect, event handler, atau API browser.
- **Bahasa**: teks UI dan dokumentasi `.md` dalam Bahasa Indonesia; nama variabel, fungsi, komponen, dan komentar kode dalam Inggris.
- **String UI** tidak di-hard-code di komponen shared; gunakan konstanta atau file terpusat saat fitur mulai bertambah.
- **Styling** hanya memakai token di `src/app/globals.css` (lihat [DESIGN.md](DESIGN.md)). Jangan menulis warna hex/oklch langsung di komponen.
- **Error handling**: fungsi akses data mengembalikan `ActionResult<T>` (lihat `src/types/index.ts`), bukan melempar exception untuk alur normal.
- **Supabase** hanya diimpor di `src/lib/supabase/` dan `src/features/`. Komponen UI tidak memanggil Supabase langsung.
- **Cookie auth**: gunakan `getClaims()`/`getUser()` di server, bukan `getSession()` untuk otorisasi.
- **Tidak ada service role key** di kode klien atau env `NEXT_PUBLIC_*`.
- **Like** hanya lewat RPC `like_photo`; jangan menambah INSERT policy langsung pada `photo_likes`.

### Pola folder fitur

Saat fitur dibangun, isi `src/features/<nama>/` dengan modul kecil, misalnya:

```text
src/features/photos/
├── queries.ts        # baca data (server)
├── actions.ts        # Server Actions + validasi + cek user
├── schema.ts         # atau impor dari lib/validations
└── types.ts          # tipe khusus fitur
```

Halaman di `src/app/` cukup merakit komponen dan memanggil fungsi fitur.

## Menambah komponen shadcn/ui

```bash
npx shadcn@latest add <nama-komponen>
```

Komponen masuk ke `src/components/ui/`. Setelah menambah, cek apakah class warna/radius sudah memakai token yang ada. Bila komponen memakai teks bawaan Inggris (mis. tombol Close), terjemahkan ke Bahasa Indonesia.

## Supabase dan migration

Project remote: `photogallery` (`krldexmcnuwaiqugtxxx`). Project ini dikelola lewat Supabase MCP; perubahan schema sebaiknya juga ditulis sebagai file migration di `supabase/migrations/` agar riwayat lokal dan remote sinkron.

Migration yang sudah diterapkan:

- `supabase/migrations/20261220122001_init_photogallery.sql`
- `supabase/migrations/20261220122040_revoke_trigger_function_execute.sql`

Versi nama file sama dengan versi di riwayat migration remote (`supabase_migrations.schema_migrations`). Jangan mengubah migration yang sudah diterapkan; buat migration baru.

### Membuat migration baru

1. Buat file migration baru:
   ```bash
   npx supabase migration new <nama_perubahan>
   ```
   atau buat manual `supabase/migrations/<timestamp>_<nama>.sql`.
   Bila menerapkan lewat MCP `apply_migration`, samakan nama file lokal dengan versi yang tercatat remote agar `supabase db push` tidak menganggapnya belum diterapkan.
2. Tulis SQL. Untuk tabel baru: aktifkan RLS, buat policy eksplisit per operasi, tambahkan index pada kolom FK/filter, dan gunakan `ON DELETE CASCADE` bila relasi dimiliki parent.
3. Uji perubahan lewat Supabase MCP (`execute_sql` dengan role `anon`/`authenticated`) atau stack lokal:
   ```bash
   npx supabase start
   npx supabase db reset
   ```
   `db reset` menjalankan ulang semua migration + `seed.sql`.
4. Terapkan ke remote:
   ```bash
   npx supabase db push
   ```
5. Bersihkan data uji setelah verifikasi.

### Mengakses Supabase lewat MCP

- Gunakan project ID `krldexmcnuwaiqugtxxx`.
- `list_tables` untuk memeriksa schema; `execute_sql` untuk query verifikasi; `apply_migration` untuk perubahan schema; `get_advisors` untuk cek security/performance.
- Jangan menaruh service role key atau secret di file yang di-commit. MCP memakai koneksi server, bukan env aplikasi.

Setelah schema berubah, generate tipe database:

```bash
npx supabase gen types typescript --project-id krldexmcnuwaiqugtxxx > src/types/database.ts
```

## Testing dan verifikasi

Belum ada test runner yang dipasang. Verifikasi minimum setiap perubahan:

```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm run format:check
npm run build       # Production build
```

Menjalankan dev server:

```bash
npm run dev
# http://localhost:3000
```

Untuk menguji hasil produksi secara lokal:

```bash
npm run build
npm run start -- -p 3103
```

Bila menambah test runner (mis. Vitest + Testing Library), minta persetujuan dulu sebelum menambah dependency dan catat alasannya di `ARCHITECTURE.md`.

## Menguji galeri secara lokal

- Galeri menampilkan 12 foto per halaman (`?page=N`). Untuk menguji pagination, modal, dan jumlah like, siapkan data uji sementara di `photos`, `photo_likes`, `profiles`, dan objek Storage bucket `photos`.
- Periksa halaman pertama, `/?page=2`, halaman di luar jangkauan (`?page=999`), buka/tutup modal (tombol Tutup, Escape, klik overlay), serta lebar mobile 390px tanpa overflow horizontal.
- Setelah verifikasi, hapus objek Storage user uji lewat Storage API, lalu `delete from auth.users where email = '...'` agar `profiles`, `photos`, dan `photo_likes` ikut terhapus (cascade). Pastikan hitungan `auth.users`, `profiles`, `photos`, `photo_likes`, dan `storage.objects` bucket `photos` kembali nol.
- Data uji dan akun uji tidak boleh tertinggal di project Supabase.

## Menguji pengelolaan foto secara lokal

- Login sebagai user uji, lalu uji `/upload`: file invalid (format/ukuran) ditolak dengan pesan, pratinjau muncul untuk file valid, dan submit sukses mengarah ke `/my-photos` dengan toast.
- Periksa baris `photos` dan objek Storage di `<user_id>/<uuid>.<ext>`; objek harus berada di folder user login.
- Di `/my-photos`, uji tabel, pencarian `?q=` (termasuk `%` dan `_` sebagai karakter literal), edit teks tanpa gambar, edit dengan gambar pengganti (objek lama terhapus, like dan `created_at` tetap), lalu hapus lewat dialog konfirmasi.
- Setelah hapus, pastikan baris `photos`, like terkait, dan objek Storage ikut hilang; Beranda dan Foto Saya ikut ter-update.
- Uji isolasi dengan dua user: user lain tidak melihat foto di `/my-photos` dan mendapat 404 saat membuka `/my-photos/<id>/edit` milik orang lain. RLS juga menolak UPDATE/DELETE lintas pemilik.
- Bersihkan akun uji (`delete from auth.users where email = '...'`) dan verifikasi `auth.users`, `profiles`, `photos`, `photo_likes`, serta `storage.objects` bucket `photos` kembali nol.

## Menguji like secara lokal

- Sebagai tamu (belum login), klik tombol like di kartu dan di modal detail; jumlah harus langsung naik tanpa membuka modal saat tombol kartu diklik.
- Klik berurutan beberapa kali untuk memastikan like tidak toggle dan baris `photo_likes` bertambah dengan `user_id` NULL.
- Login sebagai user uji lalu like lagi; baris baru harus punya `user_id` milik user tersebut.
- Reload Beranda dan buka `/my-photos`; jumlah like harus sama dengan database.
- Uji klik ganda cepat saat request lambat: hanya satu request yang dikirim dan jumlah naik satu.
- Uji kegagalan jaringan atau foto yang sudah dihapus: jumlah harus rollback dan toast error tampil.
- Uji modal detail pada lebar 390px: tombol like dan Tutup terlihat tanpa overflow horizontal.
- Bersihkan like/foto/user uji dan verifikasi `photo_likes` serta tabel uji lain kembali kosong.

## Environment lokal

- `.env.local` tidak di-commit (lihat `.gitignore`) dan sudah berisi URL + publishable key project `photogallery`.
- `.env.example` hanya berisi nama variabel kosong.
- Tanpa `.env.local`, halaman tetap dapat dirender; proxy melewati refresh sesi dan `createClient()` melempar error yang jelas bila dipanggil.

## Menguji auth secara lokal

1. Pastikan Supabase Dashboard → Authentication → URL Configuration berisi Site URL `http://localhost:3000` dan Redirect URL `http://localhost:3000/auth/callback`.
2. Project ini mewajibkan konfirmasi email (`mailer_autoconfirm: false`). Untuk pengujian manual tanpa email sungguhan, konfirmasi user lewat Dashboard (Authentication → Users → Confirm email) atau SQL `update auth.users set email_confirmed_at = now() where email = '...'` lewat Supabase MCP. Konfirmasi lewat SQL hanya untuk pengujian; alur produksi memakai tautan verifikasi email.
3. Supabase membatasi pengiriman email (rate limit). Hindari signup dan permintaan reset berulang dalam waktu singkat. SMTP bawaan membatasi 2 email/jam per proyek.
4. Untuk menguji reset kata sandi end-to-end, minta tautan dari `/forgot-password` memakai email uji yang bisa dibaca (mis. inbox publik Mailinator) lalu buka tautannya di browser yang sama dengan permintaan reset (PKCE verifier ada di cookie). Cek `recovery_sent_at` di `auth.users` bila perlu. Setelah password diubah, semua sesi user uji dicabut dan halaman `/login?notice=password-updated` tampil.
5. Setelah pengujian, hapus user uji (`delete from auth.users where email = '...'`); baris `profiles` ikut terhapus karena `ON DELETE CASCADE`.

## Menguji RLS dan Storage policies

Jalankan skrip sementara dengan `@supabase/supabase-js` dan publishable key (tanpa service role) untuk tiga peran: `anon`, pemilik A, dan pemilik B. Yang diharapkan:

- `anon` hanya bisa SELECT `profiles`, `photos`, `photo_likes`; INSERT/UPDATE/DELETE ditolak (`42501 permission denied`), upload Storage ditolak (`AccessDenied`), dan RPC `like_photo` tetap berhasil untuk foto yang ada (serta `P0002` untuk foto yang tidak ada).
- Pemilik B tidak bisa UPDATE/DELETE foto atau profil milik A (0 baris), tidak bisa INSERT foto dengan `user_id` A (RLS `42501`), tidak bisa INSERT/UPDATE/DELETE `photo_likes` langsung, tidak bisa upload ke folder A, dan tidak bisa menghapus/memindahkan objek A (0 baris/`NoSuchKey`).
- Pemilik B bisa upload ke foldernya sendiri, membuat foto dengan `user_id` sendiri, mengubah profilnya sendiri, dan memberi like lewat RPC dengan `user_id` B.
- Foto dan objek milik A tetap utuh dan dapat diakses publik setelah semua percobaan.
- Bersihkan foto/objek/akun uji dan pastikan `auth.users`, `profiles`, `photos`, `photo_likes`, dan `storage.objects` bucket `photos` kembali nol.

## Menguji responsive dan error handling

- Ukur `document.documentElement.scrollWidth - window.innerWidth` di 320px, 390px, 768px, dan 1440px untuk Beranda, modal detail, Foto Saya, dialog hapus, upload, edit, login, register, lupa kata sandi, dan reset kata sandi; hasilnya harus `0`.
- Di browser Playwright, `page.setViewportSize()` bisa tidak mengubah `window.innerWidth` bila sebelumnya ada emulasi perangkat; gunakan CDP `Emulation.setDeviceMetricsOverride` (dengan `mobile: true`) untuk viewport mobile.
- Uji error: validasi form (nama/deskripsi/email/password), file bukan gambar atau > 5 MB, kredensial salah, email belum diverifikasi, callback verifikasi invalid, `/auth/callback` tanpa parameter, edit foto milik orang lain/ID palsu (404), halaman tidak ada (404), offline notice (`context.setOffline(true)`), dan rollback like saat request gagal.
- Pastikan tidak ada `pageerror` dan console error selain 404 yang memang diharapkan untuk rute tidak ada.

## Menguji performa gambar

- `next/image` optimizer aktif untuk host Storage project lewat `images.remotePatterns` di `next.config.ts` (dibentuk dari `NEXT_PUBLIC_SUPABASE_URL`). Host lain harus ditolak (`400`) oleh `/_next/image`.
- Dengan build produksi (`npm run build && npm run start -- -p 3103`), ukur LCP dan CLS memakai `PerformanceObserver` di viewport mobile dan desktop; target LCP ≤ 2,5 dtk dan CLS ≤ 0,1.
- Bandingkan ukuran transfer gambar besar (mis. 1600×1200) sebelum/sesudah optimizer. Pada pengujian Phase 7, satu JPEG 568 KB menjadi ±60 KB di lebar 640; pastikan `currentSrc` memuat `/_next/image` dan `naturalWidth` sesuai `srcset`.
- Pratinjau file lokal (`blob:`) di form upload tetap memakai `unoptimized`; pratinjau foto tersimpan di halaman edit harus memuat lewat `/_next/image`.

## Git

- Conventional Commits, contoh:
  - `chore: setup photogallery foundation`
  - `feat(auth): add login form`
  - `feat(photos): upload photo to storage`
  - `docs: update database schema`
- Satu commit untuk satu perubahan logis.
- Jangan pernah meng-commit `.env.local`, kredensial, atau service role key.
