# Database PhotoGallery

Schema mengikuti [PRD.md](PRD.md) v1.0.0 dan sudah diterapkan ke project Supabase `photogallery` (`krldexmcnuwaiqugtxxx`) melalui MCP.

File migration:

- `supabase/migrations/20261220122001_init_photogallery.sql`
- `supabase/migrations/20261220122040_revoke_trigger_function_execute.sql`

## Ringkasan schema

| Tabel                | Primary key                     | Fungsi                               |
| -------------------- | ------------------------------- | ------------------------------------ |
| `public.profiles`    | `id uuid` (= `auth.users.id`)   | Profil publik pengguna (`full_name`) |
| `public.photos`      | `id uuid` (`gen_random_uuid()`) | Metadata foto yang diunggah          |
| `public.photo_likes` | `id uuid` (`gen_random_uuid()`) | Catatan like dari user atau tamu     |

Bucket Storage: `photos`.

## Relasi

```text
auth.users 1 ──── 1 profiles
profiles   1 ──── N photos
photos     1 ──── N photo_likes
profiles   1 ──── N photo_likes (user_id, nullable = tamu)
```

Aturan `ON DELETE`:

- `profiles.id → auth.users.id`: `ON DELETE CASCADE` (hapus akun = hapus profil).
- `photos.user_id → profiles.id`: `ON DELETE CASCADE`.
- `photo_likes.photo_id → photos.id`: `ON DELETE CASCADE`.
- `photo_likes.user_id → profiles.id`: `ON DELETE SET NULL` (like yang pernah diberikan tetap dihitung sebagai like tamu).

`photo_likes` tidak memiliki `UNIQUE(photo_id, user_id)`; pengguna dan tamu boleh memberi like berkali-kali pada foto yang sama.

## Tabel `profiles`

| Kolom        | Tipe                    | Keterangan                                      |
| ------------ | ----------------------- | ----------------------------------------------- |
| `id`         | `uuid` PK               | Referensi `auth.users(id)`, `ON DELETE CASCADE` |
| `full_name`  | `varchar(100)` NOT NULL | Nama pengguna, panjang 1–100 setelah trim       |
| `created_at` | `timestamptz` NOT NULL  | Default `now()`                                 |
| `updated_at` | `timestamptz` NOT NULL  | Diperbarui trigger `profiles_set_updated_at`    |

Email tidak disimpan di tabel ini karena dikelola Supabase Auth.

Pembuatan profil otomatis:

- Trigger `on_auth_user_created` pada `auth.users` memanggil `public.handle_new_user()` (SECURITY DEFINER, `search_path = ''`).
- `full_name` diambil dari `raw_user_meta_data.full_name`; fallback ke bagian lokal email, lalu `Pengguna`.
- Fungsi trigger tidak dapat dipanggil lewat Data API (EXECUTE di-revoke dari `public`, `anon`, `authenticated`).

## Tabel `photos`

| Kolom         | Tipe                    | Keterangan                                                 |
| ------------- | ----------------------- | ---------------------------------------------------------- |
| `id`          | `uuid` PK               | Default `gen_random_uuid()`                                |
| `user_id`     | `uuid` NOT NULL         | FK ke `profiles(id)`, `ON DELETE CASCADE`                  |
| `name`        | `varchar(150)` NOT NULL | Nama foto, 3–150 karakter                                  |
| `description` | `text` NOT NULL         | Deskripsi, 1–1000 karakter                                 |
| `image_path`  | `text` NOT NULL         | Path objek di bucket `photos`, mis. `<user_id>/<file>.jpg` |
| `created_at`  | `timestamptz` NOT NULL  | Default `now()`                                            |
| `updated_at`  | `timestamptz` NOT NULL  | Diperbarui trigger `photos_set_updated_at`                 |

## Tabel `photo_likes`

| Kolom        | Tipe                   | Keterangan                                 |
| ------------ | ---------------------- | ------------------------------------------ |
| `id`         | `uuid` PK              | Default `gen_random_uuid()`                |
| `photo_id`   | `uuid` NOT NULL        | FK ke `photos(id)`, `ON DELETE CASCADE`    |
| `user_id`    | `uuid`                 | FK ke `profiles(id)`; NULL untuk like tamu |
| `created_at` | `timestamptz` NOT NULL | Default `now()`                            |

Jumlah like dihitung dengan `COUNT(*)` berdasarkan `photo_id`.

## Index

| Index                      | Tabel         | Kolom                                     | Dipakai untuk                       |
| -------------------------- | ------------- | ----------------------------------------- | ----------------------------------- |
| `photos_user_id_idx`       | `photos`      | `user_id`                                 | Daftar foto milik pengguna, cascade |
| `photos_created_at_idx`    | `photos`      | `created_at DESC`                         | Feed galeri terbaru                 |
| `photo_likes_photo_id_idx` | `photo_likes` | `photo_id`                                | Hitung like per foto                |
| `photo_likes_user_id_idx`  | `photo_likes` | `user_id` (partial `user_id IS NOT NULL`) | Like milik user                     |

## Row Level Security

RLS aktif di ketiga tabel. Role `anon` = pengunjung tanpa sesi, `authenticated` = pengguna login.

Hak tabel eksplisit (migration melakukan `REVOKE ALL` lalu `GRANT` sesuai daftar):

| Tabel         | anon   | authenticated                  |
| ------------- | ------ | ------------------------------ |
| `profiles`    | SELECT | SELECT, INSERT, UPDATE         |
| `photos`      | SELECT | SELECT, INSERT, UPDATE, DELETE |
| `photo_likes` | SELECT | SELECT                         |

### `profiles`

| Policy                             | Operasi | Role                | Aturan                                 |
| ---------------------------------- | ------- | ------------------- | -------------------------------------- |
| Profiles are viewable by everyone  | SELECT  | anon, authenticated | `true`                                 |
| Users can insert their own profile | INSERT  | authenticated       | `auth.uid() = id`                      |
| Users can update their own profile | UPDATE  | authenticated       | `auth.uid() = id` (using & with check) |

Tidak ada policy DELETE; profil terhapus lewat cascade saat akun `auth.users` dihapus.

### `photos`

| Policy                            | Operasi | Role                | Aturan                 |
| --------------------------------- | ------- | ------------------- | ---------------------- |
| Photos are viewable by everyone   | SELECT  | anon, authenticated | `true`                 |
| Users can upload their own photos | INSERT  | authenticated       | `auth.uid() = user_id` |
| Users can update their own photos | UPDATE  | authenticated       | `auth.uid() = user_id` |
| Users can delete their own photos | DELETE  | authenticated       | `auth.uid() = user_id` |

### `photo_likes`

| Policy                               | Operasi | Role                | Aturan |
| ------------------------------------ | ------- | ------------------- | ------ |
| Photo likes are viewable by everyone | SELECT  | anon, authenticated | `true` |

Tidak ada policy INSERT/UPDATE/DELETE dan tidak ada hak tulis langsung untuk `anon` maupun `authenticated`. Satu-satunya jalur menulis like adalah RPC `public.like_photo`.

## RPC `like_photo`

Signature:

```sql
public.like_photo(p_photo_id uuid) returns uuid
```

Perilaku (SECURITY DEFINER, `search_path = ''`):

1. Menolak dengan `PHOTO_NOT_FOUND` bila `p_photo_id` tidak ada di `photos`.
2. Menyisipkan baris ke `photo_likes` dengan `user_id = auth.uid()`:
   - User login: tercatat dengan `user_id` miliknya.
   - Tamu (tanpa sesi): `auth.uid()` NULL, tercatat sebagai like tamu.
3. Mengembalikan `id` like.

Hak akses: `EXECUTE` hanya untuk `anon` dan `authenticated`; `PUBLIC` di-revoke. Security advisor Supabase memberi WARN `security_definer_function_executable` untuk fungsi ini — disengaja karena tamu harus bisa memberi like tanpa INSERT policy langsung.

Catatan rate limit:

- PRD menyatakan tidak ada batas jumlah like dari pengunjung, sehingga RPC tidak membatasi jumlah klik per user.
- Bila penyalahgunaan menjadi masalah, tambahkan rate limiting berbasis IP di edge/server sebelum RPC dipanggil (mis. Route Handler), tanpa membuka INSERT policy langsung.

## Storage

Bucket `photos`:

| Properti             | Nilai                                   |
| -------------------- | --------------------------------------- |
| `public`             | `true` (public read)                    |
| `file_size_limit`    | `5242880` byte (5 MB)                   |
| `allowed_mime_types` | `image/jpeg`, `image/png`, `image/webp` |

Policy pada `storage.objects` (semua hanya untuk `bucket_id = 'photos'`):

| Policy                                           | Operasi | Role                | Aturan                                             |
| ------------------------------------------------ | ------- | ------------------- | -------------------------------------------------- |
| PhotoGallery: public read photos bucket          | SELECT  | anon, authenticated | `true`                                             |
| PhotoGallery: authenticated upload to own folder | INSERT  | authenticated       | `(storage.foldername(name))[1] = auth.uid()::text` |
| PhotoGallery: owners update own objects          | UPDATE  | authenticated       | folder pertama = `auth.uid()` (using & with check) |
| PhotoGallery: owners delete own objects          | DELETE  | authenticated       | folder pertama = `auth.uid()`                      |

Konvensi path: `<user_id>/<uuid>.<ext>`. Jangan menaruh foto di root bucket karena policy kepemilikan bergantung pada segmen folder pertama.

## Verifikasi yang sudah dilakukan

Lewat Supabase MCP pada project `krldexmcnuwaiqugtxxx`:

- Migration awal dan migration revoke trigger berhasil diterapkan.
- `rls = true` pada `profiles`, `photos`, `photo_likes`; seluruh policy dan bucket `photos` (5 MB, 3 MIME type) terverifikasi.
- Uji sementara dengan user + foto lalu dibersihkan:
  - Trigger `on_auth_user_created` membuat profil `DB Test User`.
  - Like tamu via `like_photo` tersimpan dengan `user_id = NULL`.
  - User login dapat like dua kali pada foto yang sama (`user_id` terisi).
  - INSERT langsung ke `photo_likes` sebagai `anon` ditolak (`permission denied`).
  - INSERT foto dengan `user_id` orang lain ditolak RLS.
  - Foto yang tidak ada menghasilkan `PHOTO_NOT_FOUND`.
  - Hapus `auth.users` meng-cascade profil, foto, dan like (sisa 0 baris).
- Uji Phase 7 dengan dua user uji (`owner` dan `other`), foto, dan objek Storage, lalu semuanya dibersihkan:
  - `anon`: SELECT `profiles`/`photos`/`photo_likes` berhasil; INSERT/UPDATE/DELETE ketiga tabel ditolak `42501 permission denied`; upload Storage ditolak `AccessDenied`; `like_photo` berhasil untuk foto valid dan `P0002` untuk foto tidak ada.
  - `other` terhadap data `owner`: UPDATE/DELETE foto dan UPDATE profil menghasilkan 0 baris; INSERT foto dengan `user_id` owner ditolak RLS `42501`; INSERT/UPDATE/DELETE `photo_likes` ditolak `42501`; upload ke folder owner ditolak `AccessDenied`; hapus/move objek owner menghasilkan 0 baris/`NoSuchKey`.
  - `other` terhadap datanya sendiri: upload ke folder sendiri, insert foto, update profil, dan like via RPC berhasil.
  - Data dan objek `owner` tetap utuh dan dapat diakses publik setelah semua percobaan.
  - Database akhir: 0 `auth.users`, 0 `profiles`, 0 `photos`, 0 `photo_likes`, 0 objek Storage bucket `photos`.
- `EXPLAIN ANALYZE` pada data kecil memakai Seq Scan (wajar untuk 13 baris); index `photos_user_id_idx`, `photos_created_at_idx`, dan `photo_likes_photo_id_idx` tersedia untuk skala data lebih besar. Query galeri tetap satu request PostgREST dengan agregat like.

## Menjalankan migration di lingkungan lain

```bash
npx supabase login
npx supabase link --project-ref krldexmcnuwaiqugtxxx
npx supabase db push
```

Atau lokal dengan Docker:

```bash
npx supabase start
npx supabase db reset
```
