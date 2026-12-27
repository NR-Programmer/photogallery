# Arsitektur PhotoGallery

## Ringkasan

PhotoGallery adalah aplikasi Next.js App Router yang memakai Supabase sebagai backend terkelola: PostgreSQL untuk data, Supabase Auth untuk identitas, dan Supabase Storage untuk berkas foto. Tidak ada server backend terpisah dan tidak ada Cloud Functions. Kebutuhan produk mengacu pada [PRD.md](PRD.md).

Prinsip utama:

- **Server Components secara default.** Client Component hanya untuk interaksi yang butuh state browser.
- **RLS adalah lapisan keamanan utama.** Proxy dan pengecekan UI hanya membantu pengalaman pengguna, bukan otorisasi data.
- **Business logic terpisah dari UI.** Logika domain dan akses data berada di `features/`, bukan di komponen.
- **Kredensial tidak pernah masuk source code.** Hanya URL dan publishable key publik yang dipakai di klien.

## Struktur folder

```text
photogallery/
├── public/
├── src/
│   ├── app/
│   │   ├── (public)/page.tsx          # Beranda / galeri publik
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   ├── forgot-password/page.tsx
│   │   │   └── reset-password/page.tsx
│   │   ├── auth/callback/route.ts     # Verifikasi email & recovery Supabase (code / token_hash)
│   │   ├── (dashboard)/
│   │   │   ├── upload/page.tsx
│   │   │   └── my-photos/
│   │   │       ├── page.tsx
│   │   │       └── [id]/edit/page.tsx
│   │   ├── layout.tsx                 # Root layout: font, header, footer, Toaster
│   │   ├── globals.css                # Design token + Tailwind + shadcn
│   │   └── not-found.tsx
│   ├── components/
│   │   ├── ui/                        # Komponen shadcn/ui
│   │   ├── layout/                    # SiteHeader, SiteFooter, Container
│   │   ├── gallery/                   # PhotoGallery, LikeButton, pagination, skeleton, state galeri
│   │   ├── photos/                    # PhotoForm, tabel Foto Saya, dialog hapus, state foto
│   │   ├── auth/                      # Form auth (login/register/lupa/reset), PasswordInput, PasswordStrengthMeter, AuthShell, LogoutButton
│   │   └── shared/                    # Komponen reusable lintas fitur (OfflineNotice)
│   ├── features/
│   │   ├── auth/                      # queries (getCurrentUser, requireUser), actions, types
│   │   ├── gallery/                   # Query galeri publik (getGalleryPhotos, tipe GalleryPhoto)
│   │   ├── photos/                    # Query, Server Action, dan tipe pengelolaan foto
│   │   └── likes/                     # Server Action likePhotoAction + tipe like
│   ├── hooks/
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── env.ts                 # Pembacaan env + error yang jelas
│   │   │   ├── client.ts              # Browser client
│   │   │   ├── server.ts              # Server client (cookies)
│   │   │   └── middleware.ts          # updateSession() untuk proxy
│   │   ├── photo.ts                   # URL publik Storage + format tanggal foto
│   │   ├── password-strength.ts       # Skor tingkat keamanan + saran password
│   │   ├── utils.ts                   # cn() helper
│   │   └── validations/
│   │       ├── auth.ts                # Schema Zod login/register/lupa/reset password
│   │       └── photo.ts               # Schema Zod foto + validasi file upload
│   ├── types/index.ts                 # Tipe domain
│   ├── constants/app.ts               # Nama app, rute, batas upload
│   └── proxy.ts                       # Entry point proxy Next.js 16
├── supabase/
│   ├── config.jsonc
│   ├── migrations/
│   │   ├── 20261220122001_init_photogallery.sql
│   │   └── 20261220122040_revoke_trigger_function_execute.sql
│   └── seed.sql
├── .env.example
├── components.json
├── next.config.ts
└── tsconfig.json
```

## Tanggung jawab layer

| Layer                           | Tanggung jawab                                                | Boleh mengimpor                                         |
| ------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------- |
| `app/`                          | Routing, metadata, komposisi halaman, Server Component/Action | Semua layer di bawah                                    |
| `components/ui/`                | Primitive UI tanpa logika bisnis                              | `lib/utils`                                             |
| `components/layout/`, `shared/` | Kerangka tampilan reusable                                    | `components/ui`, `constants`                            |
| `features/<nama>/`              | Use case, query/mutation Supabase, validasi domain            | `lib/supabase`, `lib/validations`, `types`, `constants` |
| `lib/supabase/`                 | Konfigurasi klien Supabase dan sesi                           | `@supabase/*`, `next/headers`, `next/server`            |
| `lib/validations/`              | Schema Zod yang dipakai bersama form dan server action        | `zod`                                                   |
| `types/`                        | Tipe domain murni                                             | Tidak ada                                               |
| `constants/`                    | Nilai konstan aplikasi                                        | Tidak ada                                               |

Aturan dependensi:

- Komponen UI tidak memanggil Supabase langsung.
- Halaman sebaiknya memanggil fungsi di `features/` atau Server Action, bukan menyusun query kompleks di dalam JSX.
- Browser client (`lib/supabase/client.ts`) hanya diimpor dari file `"use client"`.
- Server client (`lib/supabase/server.ts`) hanya diimpor dari kode server.

## Alur komunikasi Next.js dan Supabase

```text
Browser
  │
  ├── Request halaman ──► src/proxy.ts ─► updateSession()
  │                          │                 │
  │                          │                 ├─ refresh token via getClaims()
  │                          │                 └─ tulis cookie ke request + response
  │                          ▼
  │                     Server Component / Server Action
  │                          │
  │                          ├─ lib/supabase/server.ts (createServerClient + cookies())
  │                          │        └─ query ke PostgreSQL/Storage dengan JWT user
  │                          │
  │                          └─ HTML / RSC payload
  │
  └── Interaksi Client Component
           └─ lib/supabase/client.ts (createBrowserClient, singleton)
                    └── query langsung ke Supabase dengan publishable key
```

Tiga jalur klien:

1. **Browser client** — `createBrowserClient` dari `@supabase/ssr`. Menyimpan sesi di cookie agar konsisten dengan server.
2. **Server client** — `createServerClient` dari `@supabase/ssr` dengan `cookies()` Next.js. Dibuat baru per request.
3. **Proxy session refresh** — memanggil `supabase.auth.getClaims()` setelah membuat klien, tanpa kode lain di antaranya. Cookie hasil refresh diteruskan ke request (untuk server) dan response (untuk browser), termasuk header cache dari library.

### Konfigurasi Supabase

Project Supabase `photogallery` (`krldexmcnuwaiqugtxxx`) sudah dibuat dan dikelola lewat Supabase MCP. Kredensial publik ada di `.env.local` (tidak di-commit).

- `readSupabaseEnv()` mengembalikan `null` bila env kosong. Proxy lalu melewati refresh sesi supaya scaffold dan build tetap bisa dirender tanpa kredensial.
- `requireSupabaseEnv()` dipakai `createClient()` browser/server dan melempar error yang jelas bila env belum diisi.
- Skema database yang diterapkan mengikuti PRD v1.0.0: `profiles.full_name`, `photos.name`, `photos.description`, `photos.image_path`, `photo_likes.user_id` nullable untuk tamu.

### Catatan Next.js 16

- `middleware.ts` sudah diganti nama menjadi `proxy.ts`. File helper tetap diberi nama `lib/supabase/middleware.ts` sesuai permintaan, tetapi diekspor dan dipanggil dari `src/proxy.ts`.
- `next.config.ts` mengaktifkan `cacheComponents` dan `partialPrefetching`. Konsekuensinya:
  - Membaca `cookies()`, `headers()`, atau `searchParams` di komponen harus berada di dalam `<Suspense>` atau memakai `"use cache: private"`.
  - Halaman yang membaca sesi user saat implementasi fitur perlu mengikuti pola _authentication with cache components_ dari dokumentasi Next.js.
  - `getCurrentUser()` memanggil `await io()` sebelum mengakses Supabase agar proses prerender menampilkan fallback `<Suspense>` dan tidak menjalankan jam sesi Supabase saat build.
  - Proxy berjalan terpisah dari render dan tidak terkena aturan prerender.

## Authentication flow

Alur yang sudah diimplementasikan:

1. **Session refresh otomatis** — setiap request non-asset masuk ke `src/proxy.ts` → `updateSession()`. Proxy membuat server client, memanggil `getClaims()` (memvalidasi tanda tangan JWT dan memperbarui sesi bila perlu), lalu mengembalikan response dengan cookie terbaru.
2. **Proteksi rute** — `PROTECTED_ROUTES` di `src/constants/app.ts` berisi `/upload` dan `/my-photos`. Bila `getClaims()` tidak menghasilkan claims dan path dilindungi, proxy mengarahkan ke `/login`. Halaman privat juga memanggil `requireUser()` di Server Component di dalam `<Suspense>` sebagai lapisan kedua; `requireUser()` mengarahkan ke `/login` bila tidak ada user.
3. **Register** — `registerAction` (Server Action) memvalidasi input dengan `registerSchema`, memanggil `supabase.auth.signUp` dengan `options.data.full_name`, dan mengembalikan `ActionResult` berisi `requiresEmailConfirmation`. Bila `data.user.identities` kosong atau error email sudah terdaftar, action mengembalikan pesan "Email sudah terdaftar". Trigger `on_auth_user_created` mengisi `profiles.full_name`. Bila konfirmasi email diperlukan, pengguna diarahkan ke `/login` dengan toast instruksi verifikasi.
4. **Verifikasi email** — `emailRedirectTo` diarahkan ke `${origin}/auth/callback`. Route `src/app/auth/callback/route.ts` menerima `code` (PKCE `exchangeCodeForSession`) atau `token_hash` + `type` (`verifyOtp`), lalu mengarahkan ke parameter `next` yang tervalidasi sebagai path relatif (default `/`). Kegagalan verifikasi diarahkan ke `/login?error=verification`; kegagalan tautan recovery (`next=/reset-password` atau `type=recovery`) diarahkan ke `/forgot-password?error=invalid`.
5. **Login** — `loginAction` memvalidasi `loginSchema`, memanggil `signInWithPassword`, memetakan error (kredensial salah, email belum diverifikasi, rate limit, jaringan) ke pesan Bahasa Indonesia, lalu mengembalikan sukses. Client form melakukan `router.replace("/")` + `router.refresh()` dan menampilkan toast Sonner. Sesi disimpan di cookie oleh `@supabase/ssr`.
6. **Lupa kata sandi** — Tautan "Lupa kata sandi?" di form login menuju `/forgot-password`. `requestPasswordResetAction` memvalidasi `forgotPasswordSchema`, memanggil `supabase.auth.resetPasswordForEmail` dengan `redirectTo` `${origin}/auth/callback?next=%2Freset-password`, dan selalu mengembalikan pesan sukses generik untuk email terdaftar maupun tidak (kecuali rate limit/konfigurasi) agar tidak membocorkan keberadaan akun. Halaman `/forgot-password` mengarahkan pengguna yang sudah login ke Beranda.
7. **Reset kata sandi** — `/reset-password` mensyaratkan sesi dari tautan recovery; tanpa sesi diarahkan ke `/forgot-password?error=invalid`. `ResetPasswordForm` memvalidasi `resetPasswordSchema` lalu memanggil `updatePasswordAction`. Action memeriksa claims sesi, memanggil `supabase.auth.updateUser({ password })`, mencabut semua sesi lewat `signOut({ scope: "global" })` (fallback `local` bila gagal), dan mengembalikan `ActionResult`. Client mengarahkan ke `/login?notice=password-updated`; halaman login menampilkan notice.
8. **Logout** — `logoutAction` memanggil `signOut({ scope: "local" })` (menghapus cookie sesi lokal tanpa menggantung bila jaringan gagal), `revalidatePath("/", "layout")`, lalu `redirect("/")`. Tombol logout memakai `useFormStatus` untuk status pending.
9. **Pembacaan user** — `getCurrentUser()` di `features/auth/queries.ts` dibungkus `cache()` per request. Fungsi ini memanggil `getClaims()`, membaca `profiles.full_name`, dan fallback ke `user_metadata.full_name`/prefix email/"Pengguna". Bila env kosong, sesi tidak valid, atau Supabase gagal, fungsi mengembalikan `null` (_fail closed_ ke tampilan Guest).
10. **Navigasi dinamis** — `SiteHeader` merender tautan Galeri statis dan `AuthNavItems` di dalam `<Suspense>` untuk desktop (≥768px). Guest melihat Masuk/Daftar; pengguna login melihat Unggah, Foto saya, nama lengkap, dan tombol Keluar. Pada mobile (<768px), `MobileNav` merender bottom navigation bar fixed berisi Galeri/Masuk/Daftar untuk guest atau Galeri/Unggah/Foto saya/Akun untuk pengguna login; item aktif mengikuti `usePathname()` dan item Akun membuka dialog konfirmasi logout. `body` diberi padding bawah setinggi bottom bar + safe-area agar konten dan footer tidak tertutup. Beranda juga menyesuaikan tombol aksi. Halaman `/login`, `/register`, dan `/forgot-password` mengarahkan pengguna yang sudah login ke Beranda.

Aturan keamanan:

- Password sepenuhnya dikelola Supabase Auth. Jangan membuat hashing sendiri.
- Jangan memakai `supabase.auth.getSession()` untuk otorisasi di server; gunakan `getClaims()` atau `getUser()`.
- Reset password selalu memberi respons generik untuk mencegah enumerasi email; tautan reset hanya diproses lewat `/auth/callback` dengan `next` relatif yang tervalidasi.
- Setelah password diubah, semua sesi dicabut (`signOut({ scope: "global" })`) agar sesi yang bocor tidak tetap aktif.
- Proxy bukan satu-satunya penjaga. Setiap query data tetap dibatasi RLS, dan Server Action harus memeriksa user sendiri.
- Service role key tidak pernah dipakai di kode aplikasi atau env `NEXT_PUBLIC_*`.

## Gallery flow

Alur galeri publik yang sudah diimplementasikan:

1. **Query terpaginasi** — `getGalleryPhotos()` di `features/gallery/queries.ts` dipanggil Server Component Home di dalam `<Suspense>`. Fungsi memanggil `await io()` lebih dulu, lalu menjalankan satu query PostgREST ke `photos` dengan embed `profiles(full_name)` dan `photo_likes(count)`, `count: "exact"`, urut `created_at desc, id desc`, dan `range` 12 baris (`GALLERY_PAGE_SIZE`). Jumlah like dihitung sebagai agregat dalam request yang sama (bukan query per kartu) dan didukung index `photo_likes_photo_id_idx`. Parameter `?page=N` divalidasi sebagai bilangan bulat positif. Halaman di luar jangkauan (`PGRST103`) memicu query `head: true` untuk mengambil total, lalu UI menampilkan state "Halaman X tidak tersedia".
2. **URL gambar** — `image_path` diubah menjadi URL publik `${NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/photos/<path>` dengan setiap segmen di-encode. URL tidak disimpan di database.
3. **Kartu dan modal** — `PhotoGallery` (`components/gallery/photo-gallery.tsx`) adalah Client Component yang menyimpan daftar foto (termasuk jumlah like lokal), ID foto terpilih, dan status pending like. Kartu memakai `next/image` `fill` + `loading="lazy"` dan tombol overlay untuk membuka `Dialog` Radix (Escape, tombol Tutup, klik overlay). Modal menampilkan gambar, nama, deskripsi, pemilik, tanggal upload (format `id-ID`, zona `Asia/Jakarta`), dan jumlah like. Tombol `LikeButton` tersedia di kartu dan modal; jumlah di kartu dan modal memakai state yang sama. `PhotoGallery` diberi `key={page}` agar state lokal di-reset saat pindah halaman galeri.
4. **State** — `GallerySkeleton` (Suspense fallback), `GalleryEmptyState` (membedakan guest dan pengguna login), `GalleryErrorState` (env kosong atau query gagal), `GalleryOutOfRangeState`, dan `OfflineNotice` (`navigator.onLine` + event online/offline lewat `useSyncExternalStore`).
5. **Gambar** — `next/image` memakai optimizer bawaan Next.js dengan `images.remotePatterns` yang dibatasi ke host dan path Storage project (`/storage/v1/object/public/photos/**`), dibentuk dari `NEXT_PUBLIC_SUPABASE_URL` di `next.config.ts`. Kartu galeri, modal detail, dan thumbnail Foto Saya memakai `sizes` yang sesuai sehingga browser memilih lebar `srcset` yang tepat; gambar kartu tetap `loading="lazy"`. Pratinjau file lokal di form upload (`blob:` URL) memakai `unoptimized` agar tidak melewati optimizer, sedangkan pratinjau foto tersimpan di halaman edit memakai optimizer. Host lain tetap ditolak optimizer (`400`).

## Like flow

Alur like yang sudah diimplementasikan:

1. **Tombol** — `LikeButton` (`components/gallery/like-button.tsx`) dirender di kartu galeri dan modal detail. Tombol di kartu berada di atas overlay pembuka modal (`z-20`) sehingga klik like tidak membuka modal. Label aksesibel menyertakan nama foto dan jumlah suka terbaru.
2. **Server Action** — `likePhotoAction(photoId)` di `features/likes/actions.ts` memvalidasi UUID dengan `photoIdSchema`, memeriksa env Supabase, lalu memanggil RPC `like_photo` lewat server client. Tidak ada pengecekan login karena tamu dan pengguna login sama-sama boleh memberi like; RPC mengisi `user_id` dengan `auth.uid()` (NULL untuk tamu). Respons RPC hanya `id` like; action memetakan `PHOTO_NOT_FOUND` menjadi "Foto tidak ditemukan." dan memanggil `revalidatePath("/")` saat sukses.
3. **Optimistic UI dan rollback** — `PhotoGallery` menaikkan jumlah like segera, menandai foto pending, dan mengunci klik berikutnya untuk foto yang sama sampai request selesai (state + ref). Jika action mengembalikan error atau request jaringan gagal, jumlah dikembalikan dan toast error ditampilkan. Like tidak memakai toggle, sehingga klik berurutan menambah baris baru tanpa batas sesuai PRD.
4. **Persistensi** — Like disimpan sebagai baris `photo_likes`; reload halaman mengambil jumlah terbaru dari query galeri. Semua like terkait ikut terhapus saat foto dihapus lewat `ON DELETE CASCADE`.

## Photo management flow

Alur pengelolaan foto yang sudah diimplementasikan:

1. **Upload (`/upload`)** — Halaman Server Component memanggil `requireUser()` di dalam `<Suspense>` lalu merender `PhotoForm` (Client Component). Form memakai React Hook Form + `photoInputSchema` untuk nama (3–150 karakter) dan deskripsi (wajib, maksimal 1.000 karakter). Input file tunggal (`accept` JPEG/PNG/WebP) divalidasi dengan `getPhotoFileError` (ukuran 1 byte–5 MB, MIME `image/jpeg`, `image/png`, `image/webp`). File valid dipratinjau memakai object URL yang di-revoke saat berubah/unmount; pilihan invalid mereset state file dan pratinjau. Submit memanggil `createPhotoAction`; sukses menampilkan toast dan `router.push("/my-photos")`, gagal menampilkan toast + pesan inline.
2. **Server Action upload (`createPhotoAction`)** — Memvalidasi ulang input dan file di server, memverifikasi user lewat `getCurrentUser()`, mengunggah ke bucket `photos` pada path `<user_id>/<uuid>.<ext>`, lalu insert baris `photos`. Jika insert gagal atau terjadi exception setelah upload, objek yang sudah terunggah dihapus kembali (best-effort) agar tidak menjadi file yatim. Setelah sukses, `revalidatePath("/")` dan `revalidatePath("/my-photos")` dipanggil. Body Server Action dibatasi `6mb` lewat `experimental.serverActions.bodySizeLimit` di `next.config.ts` agar multipart 5 MB + overhead tetap diterima.
3. **Foto Saya (`/my-photos`)** — Halaman memanggil `requireUser()` lalu `getMyPhotos(user.id, query)`. Query PostgREST memfilter `.eq("user_id", userId)`, mengurutkan `created_at desc, id desc`, dan menyertakan `photo_likes(count)`. Pencarian nama memakai `ilike` case-insensitive dengan karakter wildcard `%`, `_`, dan `\` di-escape. Parameter `?q=` dibatasi 150 karakter dan form pencarian memakai GET biasa. Tabel menampilkan No, Foto, Nama, Deskripsi, Like, Tanggal Upload, dan Aksi; di layar kecil kolom tambahan disembunyikan dan detailnya dipindahkan ke sel Nama. State: skeleton (`Suspense`), kosong (belum ada foto), tanpa hasil pencarian, error, dan `OfflineNotice`.
4. **Edit (`/my-photos/[id]/edit`)** — Halaman memvalidasi UUID, memanggil `getPhotoForEdit(user.id, id)` yang memfilter `user_id`, dan memanggil `notFound()` untuk ID tidak valid, foto tidak ada, atau foto milik orang lain. `PhotoForm` mode edit terisi data lama dan memanggil `updatePhotoAction(id, formData)`. Action memverifikasi kepemilikan, jika ada file baru mengunggahnya lebih dulu, lalu update `name`, `description`, dan opsional `image_path` tanpa menyentuh `created_at` maupun like. Objek lama dihapus hanya setelah update database berhasil; jika update gagal, file baru dibersihkan. `revalidatePath` untuk Beranda dan Foto Saya dipanggil setelah sukses.
5. **Hapus** — Tombol hapus membuka `DeletePhotoDialog` (Dialog Radix) berisi konfirmasi dan peringatan bahwa like ikut terhapus; tombol Batal, Escape, dan klik overlay menutup dialog saat tidak pending. Konfirmasi memanggil `deletePhotoAction(id)`. Action memvalidasi UUID, memverifikasi user dan kepemilikan, menghapus objek Storage terlebih dahulu (jika gagal, baris foto tetap utuh dan bisa dicoba lagi), lalu menghapus baris `photos` sehingga `photo_likes` ikut terhapus lewat `ON DELETE CASCADE`. Setelah sukses, `revalidatePath` dipanggil dan dialog memanggil `router.refresh()`.

## Database relationship

```text
auth.users (Supabase)
   │ 1
   │
   │ 1
public.profiles (full_name)
   │ 1
   │
   │ N
public.photos (name, description, image_path)
   │ 1
   │
   │ N
public.photo_likes
   └── user_id ──► profiles.id (nullable; NULL = like tamu)
```

- `profiles.id` = `auth.users.id` (one-to-one, `ON DELETE CASCADE`).
- Trigger `on_auth_user_created` membuat baris `profiles` otomatis saat signup.
- `photos.user_id` → `profiles.id` dengan `ON DELETE CASCADE`.
- `photo_likes.photo_id` → `photos.id` dengan `ON DELETE CASCADE`.
- `photo_likes.user_id` → `profiles.id` dengan `ON DELETE SET NULL`; like yang pernah diberikan tetap dihitung setelah akun dihapus.
- Tidak ada `UNIQUE(photo_id, user_id)` agar pengunjung dapat memberi like berkali-kali pada foto yang sama.
- Like ditulis hanya lewat RPC `public.like_photo(p_photo_id uuid)`; tidak ada INSERT policy atau hak INSERT langsung pada `photo_likes`.

Detail lengkap ada di [DATABASE.md](DATABASE.md).

## Storage architecture

- Bucket: `photos`, publik untuk dibaca.
- Path wajib: `<user_id>/<nama_file>`, mis. `<user_id>/<uuid>.webp`.
- Upload hanya untuk `authenticated` dan folder pertama harus sama dengan `auth.uid()`.
- Update/delete hanya pemilik folder.
- Batas bucket: 5 MB, tipe `image/jpeg`, `image/png`, `image/webp` (JPG/JPEG, PNG, WEBP).
- Baris `photos.image_path` menyimpan path objek di dalam bucket (bukan URL penuh). URL publik dibentuk saat menampilkan foto.
- Karena tidak ada Cloud Functions, penghapusan baris `photos` dan objek Storage dilakukan bersama dari Server Action `deletePhotoAction`: objek Storage dihapus lebih dulu (jika gagal, baris tetap utuh), lalu baris `photos` dihapus sehingga like ikut cascade. Saat mengganti gambar, unggah gambar baru dulu, perbarui database, baru hapus file lama (PRD 4.8). Kegagalan insert/update setelah upload dibersihkan dengan menghapus objek baru.
- Foto tidak disimpan inline sebagai Base64 di database.
- Foto daftar galeri dimuat dari bucket publik; gambar memakai lazy loading dan optimizer `next/image` yang dibatasi ke host Storage project lewat `images.remotePatterns` (PRD 5.1, lihat bagian Gallery flow).

## Keputusan arsitektur saat ini

- **Auth memakai Server Actions + redirect di klien.** Action mengembalikan `ActionResult` tanpa redirect server; form melakukan navigasi (`router.replace`/`router.push` + `router.refresh()`) dan menampilkan toast Sonner. Logout dikecualikan: action memanggil `redirect("/")` dan `revalidatePath("/", "layout")`.
- **Logout `scope: "local"`.** Cookie sesi lokal dihapus lebih dulu; kegagalan jaringan tidak membuat pengguna terjebak login. Refresh token global tidak dicabut karena tidak ada panggilan jaringan tambahan.
- **Verifikasi email lewat `/auth/callback`.** Mendukung `code` (PKCE, template default Supabase) dan `token_hash` + `type` (untuk template kustom/verifikasi lintas perangkat). `next` hanya menerima path relatif yang diawali `/` dan bukan `//` atau `\` untuk mencegah open redirect.
- **Galeri memakai pagination bernomor (`?page=N`).** PRD mengizinkan pagination atau infinite scroll; pagination dipilih agar tetap Server Component, mendukung tombol back/deep link, dan tidak menumpuk state di klien. Ukuran halaman 12 foto.
- **Modal detail memakai `Dialog` Radix (shadcn).** Menyediakan focus trap, Escape, klik overlay, dan atribut ARIA tanpa menulis ulang logika aksesibilitas.
- **Upload dan edit memakai Server Action dengan kompensasi manual.** Validasi diulang di server, path Storage selalu `<user_id>/<uuid>.<ext>`, objek baru dibersihkan bila insert/update database gagal, dan objek lama baru dihapus setelah update berhasil. Tidak ada transaksi lintas Storage dan PostgreSQL karena tidak memakai Cloud Functions.
- **Hapus foto menghapus objek Storage lebih dulu, lalu baris database.** Kegagalan Storage tidak merusak data foto dan bisa diulang; kegagalan database setelah objek terhapus sangat kecil karena kepemilikan sudah diverifikasi dan RLS mengizinkan delete pemilik. Penghapusan baris sekaligus menjalankan `ON DELETE CASCADE` pada `photo_likes`.
- **Pratinjau gambar memakai object URL, bukan Base64.** `URL.createObjectURL` di-revoke saat file diganti, dipilih ulang, atau komponen unmount; file hanya dikirim ke server saat form disubmit.
- **Pencarian Foto Saya memakai GET `?q=`.** Tetap Server Component, bisa di-bookmark/di-refresh, dan wildcard `ilike` di-escape di sisi server.
- **Tabel Foto Saya responsif tanpa scroll halaman.** Kolom tambahan disembunyikan pada breakpoint kecil dan detailnya dipindahkan ke sel Nama; pada 390px tabel muat penuh sehingga tombol Edit/Hapus langsung terlihat.
- **Tema dark editorial** (`dark-only`) dipilih sebagai identitas visual awal. PRD mencantumkan dark mode sebagai future improvement; bila ingin default terang, token warna di `src/app/globals.css` perlu disusun ulang.
- **Belum ada test runner.** Validasi memakai `typecheck`, `lint`, `build`, pengecekan runtime browser, dan verifikasi SQL lewat Supabase MCP.
- **Tipe database manual.** `src/types/index.ts` berisi tipe domain (`Profile`, `Photo`, `PhotoLike`). Setelah fitur mulai memakai query kompleks, generate tipe resmi dengan `npx supabase gen types typescript --project-id krldexmcnuwaiqugtxxx > src/types/database.ts` lalu pakai sebagai generic klien.
- **Like tamu tanpa identitas tamu.** PRD tidak memiliki kolom guest dan tidak membatasi jumlah like pengunjung, sehingga RPC hanya menyimpan `user_id` (NULL untuk tamu). Rate limiting berbasis IP belum ada dan dapat ditambahkan di edge/server bila diperlukan.
- **Deployment belum dijalankan.** Repo belum memiliki remote Git dan Vercel CLI/login belum tersedia di lingkungan ini. Langkah deploy ada di README; checklist PRD Phase 7 untuk deployment sengaja dibiarkan terbuka sampai aplikasi benar-benar ter-deploy.
- **Optimasi gambar memakai optimizer `next/image` yang di-scope.** `images.remotePatterns` di `next.config.ts` hanya mengizinkan host dan path Storage project (`/storage/v1/object/public/photos/**`) yang dibentuk dari `NEXT_PUBLIC_SUPABASE_URL`, sehingga optimizer tidak menjadi open proxy. Gambar kartu, modal, dan thumbnail memakai `sizes` agar `srcset` memilih lebar sesuai viewport; pratinjau `blob:` di form memakai `unoptimized`. Hasil ukur lokal (produksi, throttling 4x CPU + Fast 3G): LCP ±0,65–0,70 dtk, CLS 0, dan satu gambar 1600×1200 turun dari ±568 KB (langsung) menjadi ±60 KB pada lebar 640.
- **Like memakai Server Action + optimistic UI.** Komponen tidak memanggil Supabase langsung; `likePhotoAction` memvalidasi UUID dan memanggil RPC `like_photo`. UI menaikkan jumlah segera, mengunci klik ganda per foto, dan rollback + toast bila gagal. Server Action tetap bekerja untuk tamu karena tidak memerlukan sesi; `revalidatePath("/")` menjaga cache Beranda tetap segar setelah like tersimpan.
