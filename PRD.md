# PRODUCT REQUIREMENTS DOCUMENT (PRD)

# PhotoGallery

**Versi:** 1.0.0  
**Status:** Draft / Ready for Development  
**Platform:** Web Application  
**Database:** Supabase PostgreSQL  
**Backend as a Service:** Supabase  
**Bahasa:** TypeScript

---

# 1. PROJECT OVERVIEW

## 1.1 Deskripsi Produk

PhotoGallery adalah aplikasi website galeri foto berbasis web yang memungkinkan pengguna membagikan foto, melihat koleksi foto dari pengguna lain, memberikan like, dan mengelola foto yang telah mereka unggah.

Website ini dirancang sebagai platform berbagi foto sederhana dengan tampilan modern, responsif, dan mudah digunakan.

Seluruh data foto, akun pengguna, deskripsi, serta jumlah like akan dikelola menggunakan Supabase.

## 1.2 Latar Belakang

Kebutuhan utama proyek ini adalah menyediakan platform untuk mengunggah dan membagikan foto secara online.

Permasalahan yang ingin diselesaikan:

1. Pengguna membutuhkan tempat untuk menyimpan dan membagikan foto.
2. Pengunjung membutuhkan galeri untuk melihat foto yang diunggah pengguna lain.
3. Pengguna membutuhkan fitur interaksi berupa like.
4. Pengguna membutuhkan sistem autentikasi untuk mengelola foto miliknya.
5. Pengguna membutuhkan halaman khusus untuk mengelola seluruh foto yang telah diunggah.

## 1.3 Tujuan Produk

- Menyediakan galeri foto yang dapat diakses publik.
- Memungkinkan pengguna membuat akun dan melakukan autentikasi.
- Memungkinkan pengguna mengunggah foto beserta informasi pendukung.
- Menyediakan sistem like pada setiap foto.
- Memungkinkan pengguna melakukan CRUD terhadap foto miliknya.
- Menyediakan tampilan yang responsif pada desktop, tablet, dan smartphone.
- Menggunakan Supabase sebagai infrastruktur backend.

## 1.4 Target Pengguna

| Pengguna        | Deskripsi                                    |
| --------------- | -------------------------------------------- |
| Guest           | Pengunjung yang belum login.                 |
| Registered User | Pengguna yang sudah memiliki akun dan login. |

---

# 2. TECHNOLOGY STACK

Teknologi yang direkomendasikan:

| Kategori       | Teknologi        | Fungsi                         |
| -------------- | ---------------- | ------------------------------ |
| Framework      | Next.js          | Framework utama website.       |
| Language       | TypeScript       | Bahasa pemrograman.            |
| Styling        | Tailwind CSS     | Styling dan responsive layout. |
| UI Components  | shadcn/ui        | Komponen antarmuka.            |
| Icons          | Lucide React     | Ikon aplikasi.                 |
| Backend        | Supabase         | Infrastruktur backend.         |
| Database       | PostgreSQL       | Penyimpanan data.              |
| Authentication | Supabase Auth    | Register, login, logout, reset |
| File Storage   | Supabase Storage | Penyimpanan gambar.            |
| Validation     | Zod              | Validasi data.                 |
| Forms          | React Hook Form  | Pengelolaan formulir.          |
| Notifications  | Sonner           | Notifikasi aplikasi.           |
| Deployment     | Vercel           | Hosting aplikasi.              |

### 2.1 Arsitektur Teknologi

Next.js menjadi lapisan aplikasi yang berinteraksi dengan Supabase.

Supabase menyediakan:

- Authentication untuk pengelolaan akun.
- PostgreSQL untuk penyimpanan data.
- Storage untuk penyimpanan file gambar.
- Row Level Security untuk mengatur hak akses data.

Aplikasi menggunakan Supabase JavaScript SDK dan `@supabase/ssr` untuk integrasi autentikasi berbasis cookie dengan Next.js.

---

# 3. USER ROLES & PERMISSIONS

Website memiliki dua jenis pengguna.

## 3.1 Guest

Guest adalah pengunjung yang belum melakukan login.

Hak akses:

- Melihat seluruh foto publik.
- Melihat detail foto.
- Melihat nama pemilik foto.
- Melihat deskripsi foto.
- Melihat jumlah like.
- Memberikan like.
- Mengakses halaman Register.
- Mengakses halaman Login.

Tidak memiliki akses:

- Upload foto.
- Mengelola foto.
- Mengakses halaman Foto Saya.
- Mengedit foto milik pengguna lain.
- Menghapus foto milik pengguna lain.

## 3.2 Registered User

Registered User adalah pengguna yang sudah memiliki akun dan berhasil login.

Hak akses:

- Seluruh hak akses Guest.
- Upload foto.
- Melihat seluruh foto miliknya.
- Mengedit foto miliknya.
- Menghapus foto miliknya.
- Melihat jumlah like pada setiap foto miliknya.
- Logout.

Catatan: Pengguna hanya boleh mengubah dan menghapus foto yang dimilikinya.

---

# 4. FUNCTIONAL REQUIREMENTS

# 4.1 Home Page

**Route:** `/`

Halaman utama merupakan halaman galeri yang menampilkan seluruh foto publik dari database.

### Fitur:

1. Menampilkan seluruh foto yang sudah diunggah.
2. Menampilkan foto dalam bentuk grid.
3. Menampilkan nama foto.
4. Menampilkan jumlah like.
5. Menampilkan informasi pemilik foto.
6. Foto dapat diklik untuk membuka detail.
7. Menyediakan navigasi menuju Login dan Register.
8. Menyediakan navigasi menuju Upload Foto dan Foto Saya apabila pengguna sudah login.

### Perilaku:

- Data foto diambil dari tabel `photos`.
- Gambar diambil dari Supabase Storage.
- Jumlah like diambil dari relasi tabel `photo_likes`.
- Foto terbaru ditampilkan terlebih dahulu.
- Galeri menggunakan pagination atau infinite scroll.

### Acceptance Criteria:

- Semua foto berstatus publik dapat ditampilkan.
- Foto menampilkan jumlah like yang sesuai database.
- Foto yang diklik membuka detail foto.
- Halaman dapat digunakan pada desktop dan mobile.
- Ketika belum ada foto, tampilkan empty state.

# 4.2 Photo Detail Popup

**Route:** Tidak memerlukan route khusus.

Popup muncul ketika pengunjung mengklik salah satu foto di halaman Home.

### Informasi yang ditampilkan:

| Informasi      | Deskripsi                  |
| -------------- | -------------------------- |
| Foto           | Gambar asli yang diunggah. |
| Nama           | Nama foto.                 |
| Deskripsi      | Deskripsi foto.            |
| Like           | Jumlah like.               |
| Username       | Nama pemilik foto.         |
| Tanggal Upload | Waktu foto diunggah.       |

### Fitur:

- Menampilkan gambar dalam ukuran lebih besar.
- Menampilkan informasi lengkap foto.
- Tombol Like.
- Menampilkan jumlah like secara real-time atau setelah data diperbarui.
- Tombol Close.
- Menutup popup ketika pengguna menekan tombol Escape.
- Menutup popup ketika pengguna mengklik area di luar modal.

### Acceptance Criteria:

- Informasi sesuai dengan foto yang dipilih.
- Popup tidak menampilkan data yang salah.
- Foto tetap proporsional.
- Popup responsif pada layar mobile.

# 4.3 Like Photo

**Fitur:** Memberikan like pada foto.

Setiap pengunjung dapat memberikan like sebanyak yang diinginkan.

### Fitur:

1. Tombol Like tersedia pada detail foto.
2. Setiap klik menambahkan satu data like.
3. Jumlah like bertambah sesuai jumlah interaksi.
4. Like langsung memperbarui jumlah yang ditampilkan.
5. Pengguna tidak diwajibkan melakukan login untuk memberikan like.

### Aturan Bisnis:

- Satu klik menghasilkan satu record like.
- Tidak ada batas jumlah like dari pengunjung.
- Pengunjung dapat memberikan like berkali-kali pada foto yang sama.
- Like tidak menggunakan sistem toggle.
- Like yang sudah tersimpan tidak otomatis dihapus ketika halaman ditutup.

### Acceptance Criteria:

- Jumlah like bertambah setiap kali tombol diklik.
- Data like tersimpan di database.
- Jumlah like tetap konsisten setelah halaman dimuat ulang.
- Like dapat diberikan oleh Guest maupun Registered User.

# 4.4 Register

**Route:** `/register`

Halaman untuk membuat akun baru.

### Form Input:

| Field            | Type     | Required | Validation                     |
| ---------------- | -------- | -------- | ------------------------------ |
| Nama             | Text     | Yes      | Minimal 3 karakter.            |
| Email            | Email    | Yes      | Format email valid dan unique. |
| Password         | Password | Yes      | Minimal 8 karakter.            |
| Confirm Password | Password | Yes      | Harus sama dengan password.    |

### Fitur:

- Registrasi akun menggunakan email dan password.
- Validasi seluruh input.
- Validasi email unik.
- Validasi password.
- Indikator tingkat keamanan kata sandi (Belum diisi, Lemah, Cukup, Kuat) dengan saran penggunaan angka atau simbol: Cukup = minimal 8 karakter dan 2 jenis karakter; Kuat = minimal 8 karakter dan 3 jenis karakter (huruf kecil, huruf besar, angka, simbol).
- Menampilkan pesan kesalahan apabila registrasi gagal.
- Menampilkan notifikasi ketika registrasi berhasil.
- Mengarahkan pengguna ke halaman Login atau halaman verifikasi email.

### Aturan Bisnis:

- Email tidak boleh digunakan oleh dua akun berbeda.
- Password minimal 8 karakter; penggunaan angka atau simbol bersifat anjuran, bukan syarat wajib.
- Password tidak boleh disimpan dalam bentuk plaintext.
- Password dikelola dan di-hash oleh Supabase Auth.
- Nama pengguna disimpan pada tabel `profiles`.
- Email disimpan dan dikelola oleh Supabase Auth.

### Acceptance Criteria:

- Pengguna dapat membuat akun baru.
- Email duplikat ditolak.
- Password tidak disimpan secara manual dalam tabel profil.
- Data profil berhasil dibuat.
- Pengguna dapat melanjutkan ke proses login.

# 4.5 Login

**Route:** `/login`

Halaman untuk masuk ke aplikasi.

### Form Input:

| Field    | Type     | Required |
| -------- | -------- | -------- |
| Email    | Email    | Yes      |
| Password | Password | Yes      |

### Fitur:

- Login menggunakan email dan password.
- Validasi input.
- Menampilkan pesan apabila email atau password salah.
- Menyimpan sesi autentikasi.
- Mengarahkan pengguna ke halaman Home setelah login berhasil.

### Acceptance Criteria:

- Pengguna dapat login menggunakan akun terdaftar.
- Kredensial yang salah ditolak.
- Sesi pengguna dapat dipertahankan ketika halaman dimuat ulang.
- Pengguna yang sudah login dapat mengakses halaman privat.

# 4.5.1 Lupa Kata Sandi

**Route:** `/forgot-password`, `/reset-password`

Halaman untuk meminta tautan reset dan membuat kata sandi baru.

### Fitur:

- Tautan "Lupa kata sandi?" pada halaman Login.
- Form email di `/forgot-password` untuk meminta tautan reset lewat Supabase Auth.
- Respons selalu generik agar tidak membocorkan apakah email terdaftar.
- Tautan email diarahkan ke `/auth/callback` lalu `/reset-password`.
- Form kata sandi baru dan konfirmasi di `/reset-password`.
- Indikator tingkat keamanan kata sandi (Belum diisi, Lemah, Cukup, Kuat) dengan saran penggunaan angka atau simbol: Cukup = minimal 8 karakter dan 2 jenis karakter; Kuat = minimal 8 karakter dan 3 jenis karakter (huruf kecil, huruf besar, angka, simbol).
- Notifikasi berhasil di halaman Login setelah kata sandi diperbarui.

### Aturan Bisnis:

- Password minimal 8 karakter; penggunaan angka atau simbol bersifat anjuran, bukan syarat wajib.
- Password di-hash dan dikelola Supabase Auth; aplikasi tidak menyimpan password.
- Halaman reset hanya bisa diakses dengan sesi recovery yang valid; tautan rusak atau kedaluwarsa diarahkan ke `/forgot-password?error=invalid`.
- Setelah kata sandi diperbarui, semua sesi pengguna dicabut.
- Tidak ada perubahan skema database.

### Acceptance Criteria:

- Pengguna dapat meminta tautan reset dari halaman Login.
- Email terdaftar menerima tautan reset; email tidak terdaftar tetap mendapat respons generik.
- Pengguna dapat membuat kata sandi baru dari tautan reset.
- Kata sandi lama tidak bisa digunakan lagi; kata sandi baru bisa digunakan untuk masuk.
- Seluruh sesi lama dicabut setelah reset.

# 4.6 Upload Foto

**Route:** `/upload`

Halaman ini hanya dapat diakses oleh pengguna yang sudah login.

### Form Input:

| Field     | Type       | Required | Validation               |
| --------- | ---------- | -------- | ------------------------ |
| Foto      | File/Image | Yes      | JPG, JPEG, PNG, WEBP.    |
| Nama Foto | Text       | Yes      | Minimal 3 karakter.      |
| Deskripsi | Textarea   | Yes      | Maksimal 1.000 karakter. |

### Fitur:

- Memilih satu gambar dari perangkat.
- Menampilkan preview gambar sebelum upload.
- Mengubah nama foto.
- Mengisi deskripsi.
- Mengunggah gambar ke Supabase Storage.
- Menyimpan informasi foto ke database.
- Menampilkan notifikasi berhasil atau gagal.
- Mengarahkan pengguna ke halaman Foto Saya setelah upload berhasil.

### Aturan Bisnis:

- Pengguna harus login.
- Satu proses upload hanya menerima satu gambar.
- Format file harus divalidasi.
- Ukuran gambar maksimal 5 MB.
- Setiap foto memiliki `user_id` sebagai pemilik.
- Foto disimpan pada bucket Supabase Storage bernama `photos`.

### Acceptance Criteria:

- Pengguna dapat mengunggah satu foto.
- Preview foto muncul sebelum upload.
- Data foto berhasil disimpan.
- File gambar berhasil tersimpan di Supabase Storage.
- Foto muncul di halaman Home dan Foto Saya.
- Guest tidak dapat mengakses fitur upload.

# 4.7 Foto Saya

**Route:** `/my-photos`

Halaman khusus untuk melihat dan mengelola foto yang diunggah oleh pengguna yang sedang login.

### Tampilan:

Data ditampilkan dalam bentuk tabel.

### Kolom Tabel:

| Kolom          | Deskripsi              |
| -------------- | ---------------------- |
| No             | Nomor urut.            |
| Foto           | Thumbnail foto.        |
| Nama           | Nama foto.             |
| Deskripsi      | Deskripsi foto.        |
| Like           | Jumlah like.           |
| Tanggal Upload | Tanggal foto diunggah. |
| Aksi           | Edit dan Delete.       |

### Fitur:

- Menampilkan seluruh foto milik pengguna.
- Menampilkan jumlah like setiap foto.
- Melakukan pencarian berdasarkan nama foto.
- Melakukan edit foto.
- Melakukan delete foto.
- Menampilkan konfirmasi sebelum menghapus foto.
- Menampilkan empty state jika pengguna belum mengunggah foto.

### Aturan Bisnis:

- Data hanya menampilkan foto milik pengguna yang sedang login.
- Pengguna tidak dapat mengakses foto milik pengguna lain melalui halaman ini.
- Setiap perubahan harus tersimpan di database.

### Acceptance Criteria:

- Hanya foto milik pengguna yang ditampilkan.
- Jumlah like sesuai database.
- Tombol Edit dapat digunakan.
- Tombol Delete dapat digunakan.
- Data diperbarui setelah operasi CRUD.

# 4.8 Edit Foto

**Route:** `/my-photos/[id]/edit`

Halaman untuk mengubah informasi foto.

### Fitur:

- Mengubah nama foto.
- Mengubah deskripsi.
- Mengganti gambar.
- Menyimpan perubahan.
- Membatalkan perubahan.

### Aturan Bisnis:

- Hanya pemilik foto yang dapat melakukan edit.
- Apabila gambar diganti, file gambar lama harus dihapus setelah gambar baru berhasil diunggah.
- Jumlah like tidak boleh berubah akibat proses edit.
- Tanggal upload asli tetap dipertahankan.

### Acceptance Criteria:

- Pengguna dapat mengedit foto miliknya.
- Foto milik pengguna lain tidak dapat diedit.
- Perubahan berhasil disimpan.
- Informasi terbaru muncul di Home dan Foto Saya.

# 4.9 Delete Foto

**Fitur:** Menghapus foto.

### Perilaku:

1. Pengguna menekan tombol Delete.
2. Sistem menampilkan konfirmasi.
3. Pengguna mengonfirmasi penghapusan.
4. Sistem menghapus file gambar dari Supabase Storage.
5. Sistem menghapus record foto dan data like terkait.
6. Galeri diperbarui.

### Aturan Bisnis:

- Hanya pemilik foto yang dapat menghapus foto.
- Penghapusan harus menggunakan relasi foreign key dengan `ON DELETE CASCADE` untuk data like.
- Penghapusan file dan database harus ditangani dengan aman agar tidak meninggalkan file yatim.

### Acceptance Criteria:

- Foto berhasil dihapus.
- File gambar tidak lagi tersedia.
- Record foto dihapus.
- Seluruh like terkait ikut dihapus.
- Foto tidak lagi muncul di halaman Home.

# 4.10 Logout

**Fitur:** Keluar dari akun.

### Perilaku:

- Menampilkan dialog konfirmasi sebelum logout agar tidak terjadi logout tidak sengaja.
- Menghapus sesi autentikasi pengguna setelah dikonfirmasi.
- Mengarahkan pengguna ke halaman Home.
- Mengubah navigasi menjadi tampilan Guest.
- Memblokir akses ke halaman privat.

### Acceptance Criteria:

- Klik tombol Keluar menampilkan dialog konfirmasi; tombol Batal menutup dialog tanpa mengakhiri sesi.
- Logout berhasil setelah konfirmasi.
- Session pengguna tidak lagi aktif.
- Halaman Upload tidak dapat diakses.
- Halaman Foto Saya tidak dapat diakses.
- Pengguna harus login kembali untuk menggunakan fitur privat.

---

# 5. NON-FUNCTIONAL REQUIREMENTS

## 5.1 Performance

- Halaman Home harus memuat gambar secara bertahap.
- Menggunakan lazy loading untuk gambar.
- Menggunakan pagination atau infinite scroll.
- Mengoptimalkan ukuran gambar sebelum atau saat ditampilkan.
- Menghindari query database yang tidak diperlukan.

## 5.2 Security

- Menggunakan Supabase Auth.
- Menggunakan Row Level Security (RLS).
- Memvalidasi seluruh input.
- Memvalidasi tipe dan ukuran file.
- Tidak mengekspos Supabase Secret Key ke browser.
- Memastikan pengguna hanya dapat mengelola foto miliknya.
- Menggunakan HTTPS pada deployment.
- Melindungi endpoint dan operasi sensitif.

## 5.3 Responsive Design

Website harus mendukung:

- Desktop: 1440px dan seterusnya.
- Laptop: 1024px–1439px.
- Tablet: 768px–1023px.
- Mobile: 320px–767px. Navigasi utama tampil sebagai bottom navigation bar; header mobile hanya menampilkan wordmark.

## 5.4 User Experience

- Navigasi sederhana.
- Feedback ketika melakukan aksi.
- Loading state.
- Error state.
- Empty state.
- Confirmation dialog untuk aksi penghapusan dan logout.
- Tampilan konsisten di seluruh halaman.

---

# 6. DATABASE DESIGN

Database menggunakan PostgreSQL yang disediakan oleh Supabase.

Terdapat tiga tabel utama:

1. `profiles`
2. `photos`
3. `photo_likes`

## 6.1 Table: profiles

Menyimpan informasi profil pengguna.

| Column     | Type         | Constraint                    |
| ---------- | ------------ | ----------------------------- |
| id         | UUID         | Primary Key, FK auth.users.id |
| full_name  | VARCHAR(100) | NOT NULL                      |
| created_at | TIMESTAMPTZ  | DEFAULT NOW()                 |
| updated_at | TIMESTAMPTZ  | DEFAULT NOW()                 |

Catatan:

- ID menggunakan UUID dari Supabase Auth.
- Nama berasal dari proses registrasi.
- Email tidak perlu diduplikasi pada tabel ini karena dikelola Supabase Auth.

## 6.2 Table: photos

Menyimpan informasi seluruh foto.

| Column      | Type         | Constraint     |
| ----------- | ------------ | -------------- |
| id          | UUID         | PRIMARY KEY    |
| user_id     | UUID         | FK profiles.id |
| name        | VARCHAR(150) | NOT NULL       |
| description | TEXT         | NOT NULL       |
| image_path  | TEXT         | NOT NULL       |
| created_at  | TIMESTAMPTZ  | DEFAULT NOW()  |
| updated_at  | TIMESTAMPTZ  | DEFAULT NOW()  |

Relasi:

- Satu pengguna dapat memiliki banyak foto.
- Setiap foto hanya memiliki satu pemilik.

## 6.3 Table: photo_likes

Menyimpan setiap interaksi like.

| Column     | Type        | Constraint               |
| ---------- | ----------- | ------------------------ |
| id         | UUID        | PRIMARY KEY              |
| photo_id   | UUID        | FK photos.id             |
| user_id    | UUID        | NULLABLE, FK profiles.id |
| created_at | TIMESTAMPTZ | DEFAULT NOW()            |

Relasi:

- Satu foto dapat memiliki banyak like.
- Satu pengguna dapat memberikan banyak like.
- Tidak menggunakan UNIQUE constraint pada kombinasi `photo_id` dan `user_id`.
- `user_id` dapat bernilai NULL untuk like dari Guest.

Jumlah like dihitung menggunakan `COUNT(*)` berdasarkan `photo_id`.

## 6.4 Entity Relationship Diagram

```text
          auth.users
              |
              | 1:1
              |
           profiles
              |
              | 1:N
              |
            photos
              |
              | 1:N
              |
         photo_likes

```

Relasi database:

- `auth.users.id` → `profiles.id`
- `profiles.id` → `photos.user_id`
- `photos.id` → `photo_likes.photo_id`
- `profiles.id` → `photo_likes.user_id`

---

# 7. SUPABASE STORAGE

## 7.1 Bucket

Nama bucket:

`photos`

Fungsi:
Menyimpan seluruh gambar yang diunggah pengguna.

## 7.2 Struktur Folder

```text
photos/
│
├── user-uuid-1/
│   ├── photo-uuid-1.webp
│   └── photo-uuid-2.jpg
│
├── user-uuid-2/
│   ├── photo-uuid-3.png
│   └── photo-uuid-4.webp
│
└── user-uuid-3/
    └── photo-uuid-5.jpg
```

## 7.3 Storage Rules

- Gambar dapat dibaca secara publik.
- Upload hanya diperbolehkan untuk pengguna yang login.
- Pengguna hanya boleh mengunggah ke folder miliknya.
- Pengguna hanya boleh menghapus gambar miliknya.
- Format yang diperbolehkan: JPG, JPEG, PNG, WEBP.
- Ukuran maksimal: 5 MB.

---

# 8. SECURITY & ROW LEVEL SECURITY

Seluruh tabel yang dapat diakses melalui Supabase Data API harus menggunakan RLS.

## 8.1 Profiles

| Operation | Permission                                                     |
| --------- | -------------------------------------------------------------- |
| SELECT    | Publik dapat membaca nama profil yang ditampilkan pada galeri. |
| INSERT    | Pengguna hanya dapat membuat profil dengan ID miliknya.        |
| UPDATE    | Pengguna hanya dapat mengubah profil miliknya.                 |
| DELETE    | Tidak tersedia untuk pengguna biasa.                           |

## 8.2 Photos

| Operation | Permission                 |
| --------- | -------------------------- |
| SELECT    | Publik dapat membaca foto. |
| INSERT    | Hanya pengguna login.      |
| UPDATE    | Hanya pemilik foto.        |
| DELETE    | Hanya pemilik foto.        |

## 8.3 Photo Likes

| Operation | Permission                           |
| --------- | ------------------------------------ |
| SELECT    | Publik dapat membaca jumlah like.    |
| INSERT    | Publik dapat memberikan like.        |
| UPDATE    | Tidak tersedia.                      |
| DELETE    | Tidak tersedia untuk pengguna biasa. |

## 8.4 Storage

| Operation | Permission                           |
| --------- | ------------------------------------ |
| SELECT    | Publik.                              |
| INSERT    | Pengguna login pada folder miliknya. |
| UPDATE    | Pemilik file.                        |
| DELETE    | Pemilik file.                        |

Catatan keamanan:

RLS harus menjadi lapisan otorisasi utama, bukan hanya pemeriksaan di frontend. Operasi upload dan delete juga harus memperhatikan kebijakan pada `storage.objects`.

---

# 9. APPLICATION ROUTES

| Route                  | Page               | Access           |
| ---------------------- | ------------------ | ---------------- |
| `/`                    | Home / Galeri Foto | Public           |
| `/login`               | Login              | Guest            |
| `/register`            | Register           | Guest            |
| `/forgot-password`     | Lupa Kata Sandi    | Guest            |
| `/reset-password`      | Reset Kata Sandi   | Recovery session |
| `/upload`              | Upload Foto        | Authenticated    |
| `/my-photos`           | Foto Saya          | Authenticated    |
| `/my-photos/[id]/edit` | Edit Foto          | Photo Owner      |

Detail foto ditampilkan menggunakan modal dari halaman Home.

---

# 10. UI/UX DESIGN REQUIREMENTS

## 10.1 Design Direction

Konsep desain:

**Modern Photography Gallery**

Karakteristik:

- Minimalis.
- Modern.
- Clean layout.
- Fokus pada gambar.
- Typography yang jelas.
- Spacing yang konsisten.
- Animasi ringan.
- Tidak terlalu banyak dekorasi.

## 10.2 Home Page

Komponen:

- Navbar.
- Hero section.
- Gallery grid.
- Photo card.
- Like counter.
- Photo detail modal.
- Footer.

Layout galeri menggunakan responsive grid.

## 10.3 Authentication Pages

Komponen:

- Form register.
- Form login.
- Form lupa kata sandi dan reset kata sandi.
- Input validation.
- Password visibility toggle.
- Indikator tingkat keamanan password dengan saran angka atau simbol.
- Error notification.
- Link antarhalaman autentikasi.

## 10.4 Upload Page

Komponen:

- Image upload area.
- Image preview.
- Input nama foto.
- Textarea deskripsi.
- Upload button.
- Cancel button.

## 10.5 My Photos Page

Komponen:

- Page heading.
- Upload button.
- Search input.
- Data table.
- Edit action.
- Delete action.
- Confirmation dialog.

---

# 11. ERROR HANDLING

Sistem harus menangani beberapa kondisi berikut:

| Kondisi                   | Expected Behavior                               |
| ------------------------- | ----------------------------------------------- |
| Email sudah digunakan     | Tampilkan pesan email sudah terdaftar.          |
| Password salah            | Tampilkan pesan kredensial tidak valid.         |
| Pengguna belum login      | Arahkan ke Login.                               |
| File terlalu besar        | Tolak upload dan tampilkan pesan.               |
| Format gambar tidak valid | Tolak upload.                                   |
| Upload gagal              | Tampilkan pesan kegagalan.                      |
| Foto tidak ditemukan      | Tampilkan not found state.                      |
| Bukan pemilik foto        | Tolak operasi.                                  |
| Koneksi gagal             | Tampilkan error dan opsi mencoba kembali.       |
| Galeri kosong             | Tampilkan empty state.                          |
| Penghapusan gagal         | Pertahankan data dan tampilkan pesan kegagalan. |

---

# 12. ACCEPTANCE TESTING

Website dinyatakan memenuhi kebutuhan tes apabila seluruh skenario berikut berhasil.

| ID    | Test Scenario                             | Expected Result             |
| ----- | ----------------------------------------- | --------------------------- |
| TC-01 | Membuka Home                              | Seluruh foto publik tampil. |
| TC-02 | Klik salah satu foto                      | Detail foto muncul.         |
| TC-03 | Memberikan like                           | Jumlah like bertambah.      |
| TC-04 | Like berkali-kali                         | Seluruh interaksi tercatat. |
| TC-05 | Register akun baru                        | Akun berhasil dibuat.       |
| TC-06 | Register email duplikat                   | Sistem menolak.             |
| TC-07 | Login                                     | Pengguna berhasil masuk.    |
| TC-08 | Login dengan password salah               | Sistem menolak.             |
| TC-09 | Upload foto                               | Foto berhasil tersimpan.    |
| TC-10 | Upload tanpa login                        | Sistem menolak.             |
| TC-11 | Membuka Foto Saya                         | Foto milik pengguna tampil. |
| TC-12 | Edit foto                                 | Perubahan tersimpan.        |
| TC-13 | Delete foto                               | Foto dan file terhapus.     |
| TC-14 | Logout                                    | Session berakhir.           |
| TC-15 | Membuka halaman privat setelah logout     | Akses ditolak.              |
| TC-16 | Mengakses foto pengguna lain untuk diedit | Operasi ditolak.            |
| TC-17 | Membuka website melalui smartphone        | Layout responsif.           |

---

# 13. DEVELOPMENT PRIORITIES

Pengembangan dibagi menjadi beberapa fase.

## Phase 1 — Project Setup

- [x] Membuat project Next.js.
- [x] Mengatur TypeScript.
- [x] Mengatur Tailwind CSS.
- [x] Menginstal shadcn/ui.
- [x] Menghubungkan Supabase.
- [x] Mengatur environment variables.
- [x] Membuat struktur folder.

## Phase 2 — Database & Backend

- [x] Membuat tabel profiles.
- [x] Membuat tabel photos.
- [x] Membuat tabel photo_likes.
- [x] Membuat foreign key.
- [x] Membuat index database.
- [x] Mengaktifkan RLS.
- [x] Membuat RLS policies.
- [x] Membuat bucket photos.
- [x] Mengatur Storage policies.

## Phase 3 — Authentication

- [x] Membuat halaman Register.
- [x] Membuat halaman Login.
- [x] Mengintegrasikan Supabase Auth.
- [x] Membuat profil pengguna.
- [x] Mengatur session management.
- [x] Membuat Logout.
- [x] Membuat protected routes.

## Phase 4 — Gallery

- [x] Membuat Navbar.
- [x] Membuat Home Page.
- [x] Membuat Photo Card.
- [x] Mengambil foto dari database.
- [x] Menampilkan jumlah like.
- [x] Membuat Photo Detail Modal.
- [x] Membuat responsive gallery.

## Phase 5 — Photo Management

- [x] Membuat Upload Page.
- [x] Membuat Image Preview.
- [x] Mengintegrasikan Supabase Storage.
- [x] Membuat halaman Foto Saya.
- [x] Membuat tabel foto.
- [x] Membuat fitur Edit.
- [x] Membuat fitur Delete.
- [x] Membuat confirmation dialog.

## Phase 6 — Like System

- [x] Membuat tombol Like.
- [x] Membuat insert like.
- [x] Menghitung jumlah like.
- [x] Mengoptimalkan query jumlah like.
- [x] Memastikan like tersimpan secara permanen.

## Phase 7 — Testing & Optimization

- [x] Menguji seluruh fitur CRUD.
- [x] Menguji autentikasi.
- [x] Menguji RLS.
- [x] Menguji Storage policies.
- [x] Menguji responsive design.
- [x] Menguji error handling.
- [x] Mengoptimalkan performa.
- [ ] Melakukan deployment.

---

# 14. PROJECT SUCCESS CRITERIA

Proyek dianggap selesai apabila:

1. Pengunjung dapat melihat seluruh foto publik.
2. Pengunjung dapat membuka detail foto.
3. Pengunjung dapat memberikan like tanpa batas jumlah klik.
4. Pengguna dapat melakukan register dan login.
5. Pengguna dapat mengunggah foto.
6. Pengguna dapat melihat seluruh foto miliknya.
7. Pengguna dapat mengedit foto miliknya.
8. Pengguna dapat menghapus foto miliknya.
9. Pengguna dapat melakukan logout.
10. Sistem dapat membatasi akses pengguna berdasarkan autentikasi dan kepemilikan data.
11. Seluruh data tersimpan menggunakan Supabase.
12. Website dapat digunakan pada desktop dan smartphone.

---

# 15. FUTURE IMPROVEMENTS

Fitur berikut tidak termasuk kebutuhan utama tes, tetapi dapat dikembangkan setelah versi pertama selesai.

- Kategori foto.
- Pencarian foto publik.
- Filter berdasarkan kategori.
- Sorting berdasarkan jumlah like.
- Profil pengguna.
- Halaman profil publik.
- Pagination yang lebih optimal.
- Infinite scrolling.
- Realtime like counter.
- Komentar pada foto.
- Bookmark foto.
- Dark mode.
- Image optimization.
- Moderasi foto.

---

# END OF DOCUMENT

**Project:** PhotoGallery  
**Version:** 1.0.0  
**Database:** Supabase PostgreSQL  
**Backend:** Supabase  
**Frontend:** Next.js + TypeScript
