# Design System PhotoGallery

## Konsep

**Darkroom editorial.** Antarmuka mengambil bahasa visual ruang gelap fotografi: bidang arang gelap, tinta tulang, dan satu aksen merah safelight. Foto menjadi fokus utama; UI tidak bersaing dengannya.

Karakter:

- Modern, minimal, tenang, premium.
- Judul display memakai serif editorial; teks isi memakai sans-serif netral.
- Sudut nyaris siku (radius kecil), tanpa gradient, tanpa glow, tanpa glassmorphism.
- Pemisahan permukaan memakai langkah warna, bukan garis rambut atau bayangan saat diam.
- Bayangan hanya untuk elemen yang benar-benar mengambang (dialog).

## Token warna

Sumber utama: `src/app/globals.css` (`:root` + `@theme inline`). Jangan menulis warna langsung di komponen.

| Token                     | Nilai (OKLCH)                | Peran                       |
| ------------------------- | ---------------------------- | --------------------------- |
| `--background`            | `oklch(0.16 0.005 65)`       | Bidang utama (arang)        |
| `--foreground`            | `oklch(0.95 0.01 85)`        | Teks utama (tulang)         |
| `--card`                  | `oklch(0.205 0.005 65)`      | Permukaan naik satu tingkat |
| `--popover`               | `oklch(0.225 0.005 65)`      | Dialog, toast, menu         |
| `--primary`               | `oklch(0.69 0.19 35)`        | Aksen safelight (cinnabar)  |
| `--primary-foreground`    | `oklch(0.15 0.01 35)`        | Teks di atas aksen          |
| `--secondary` / `--muted` | `oklch(0.235–0.25 0.005 65)` | Latar sekunder              |
| `--muted-foreground`      | `oklch(0.73 0.008 80)`       | Teks sekunder               |
| `--accent`                | `oklch(0.27 0.006 65)`       | Hover/aksen halus           |
| `--destructive`           | `oklch(0.64 0.21 25)`        | Error / hapus               |
| `--border` / `--input`    | `oklch(0.30–0.34 0.005 65)`  | Garis bidang input/komponen |
| `--ring`                  | `oklch(0.69 0.19 35)`        | Fokus keyboard              |

Tema saat ini **dark-only** (`color-scheme: dark`). Belum ada theme toggle.

## Tipografi

Font dimuat lewat `next/font/google` di `src/app/layout.tsx`.

| Token                               | Font                   | Dipakai untuk                        |
| ----------------------------------- | ---------------------- | ------------------------------------ |
| `--font-display` / `--font-heading` | Instrument Serif (400) | Judul halaman, wordmark, angka besar |
| `--font-sans`                       | Geist                  | Teks isi, navigasi, tombol           |
| `--font-mono`                       | Geist Mono             | Kode saja (bukan label UI)           |

Skala yang dipakai:

- Display hero: `clamp(3.25rem, 9vw, 7.5rem)`, `leading-[0.88]`, `tracking-tight`.
- Judul halaman placeholder: `text-5xl` → `md:text-7xl`, `leading-[0.95]`.
- Judul seksi: `text-4xl` → `sm:text-5xl`.
- Teks isi: `text-base`–`text-lg`, `leading-relaxed`.
- Teks sekunder/navigasi: `text-sm`.

Aturan: maksimal dua keluarga font (serif display + sans), tidak memakai monospace untuk label, tidak memakai huruf kapital kecil ber-tracking lebar (eyebrow).

## Spacing

- Skala default Tailwind (`--spacing` 0.25rem).
- `--spacing-section: clamp(4.5rem, 9vw, 8rem)` → utilitas `py-section`, `pt-section` untuk jarak antar seksi.
- Lebar konten: `max-w-6xl` + padding horizontal `px-6 md:px-10` lewat komponen `Container`.
- Ritme: jarak antar seksi lebih besar daripada jarak di dalam seksi.

## Border radius

| Token         | Nilai                       | Pemakaian                          |
| ------------- | --------------------------- | ---------------------------------- |
| `--radius`    | `0.125rem`                  | Basis, tombol, input, card, dialog |
| `--radius-sm` | `calc(var(--radius) * 0.6)` | Elemen kecil                       |
| `--radius-md` | `calc(var(--radius) * 0.8)` | —                                  |
| `--radius-lg` | `var(--radius)`             | Tombol, input, textarea            |
| `--radius-xl` | `calc(var(--radius) * 1.4)` | Card, dialog                       |

Kesan visual: siku dengan sedikit pelembutan, bukan pill. Hindari `rounded-full` kecuali untuk elemen yang memang bulat secara semantik.

## Shadows

| Token              | Nilai                                  | Pemakaian                                  |
| ------------------ | -------------------------------------- | ------------------------------------------ |
| `--shadow-overlay` | `0 24px 80px -24px oklch(0 0 0 / 0.7)` | Hanya dialog/menu (elemen yang mengambang) |

Tidak ada bayangan pada card, tombol, atau elemen diam lain.

## Komponen dasar

Semua di `src/components/ui/` (shadcn/ui, preset `radix-nova`).

### Button (`button.tsx`)

Varian: `default` (aksen penuh), `outline`, `secondary`, `ghost`, `destructive`, `link`.

Ukuran: `default` (h-10), `sm` (h-9), `lg` (h-12, teks lebih besar), `icon` (size-10), plus varian `xs`/`icon-xs`/`icon-sm`/`icon-lg`.

Aturan: satu aksi utama per layar. Tombol tanpa ikon lebih diutamakan; ikon Lucide hanya bila memperjelas aksi.

### Input & Textarea (`input.tsx`, `textarea.tsx`)

- Tinggi `h-10`, latar `--background`, border `--input`, fokus `--ring` dengan ring 3px.
- Textarea `min-h-24`, `field-sizing-content`.
- Gunakan bersama `Label`; hubungkan pesan bantuan/error lewat `aria-describedby`.

### Card (`card.tsx`)

- Permukaan `--card` tanpa ring/bayangan; pemisahan dari latar lewat langkah warna.
- Subkomponen: `CardHeader`, `CardTitle` (font display), `CardDescription`, `CardAction`, `CardContent`, `CardFooter`.
- Ukuran: `default` dan `sm` (via prop `size`).

### Dialog / Modal (`dialog.tsx`)

- Overlay `bg-black/70` datar, tanpa blur.
- Konten `--popover`, padding 6, `shadow-overlay`, animasi fade + zoom halus.
- Tombol tutup memakai ikon X dengan teks tersembunyi "Tutup".
- Judul memakai font display; selalu sertakan `DialogTitle` (dan `DialogDescription` untuk aksesibilitas).

### Navigasi

- Desktop (≥768px): header atas berisi wordmark, tautan Galeri, dan item auth (Guest: Masuk/Daftar; pengguna login: Unggah, Foto saya, nama, Keluar).
- Mobile (<768px): header hanya wordmark; navigasi utama menjadi bottom navigation bar fixed dengan permukaan `--popover` tanpa border, ikon Lucide + label `text-xs`, item aktif berwarna `--primary`, dan `padding-bottom` mengikuti `env(safe-area-inset-bottom)`.
- Item Akun pada mobile membuka dialog konfirmasi logout yang menampilkan nama pengguna.

### Perilaku mobile (<768px)

- Target sentuh kontrol utama (tombol, input, ikon aksi) minimal 44px; ukuran desktop dipulihkan pada `md:`.
- Ritme vertikal halaman dirapatkan (`py-8`/`py-12`), dan padding atas mengikuti `env(safe-area-inset-top)`.
- Form unggah/edit tampil sebelum daftar info format di mobile; tombol aksi menumpuk penuh lebar.
- Daftar Foto saya memakai kartu ringkas (thumbnail, nama, deskripsi, tanggal, like, Edit/Hapus) di mobile; tabel penuh tetap tampil mulai `md:`.
- Pencarian Foto saya sejajar dalam satu baris; CTA ganda di empty state disembunyikan di mobile.

### Komponen lain

`badge`, `label`, `separator`, `skeleton` tersedia dari shadcn dan mengikuti token yang sama.

## Prinsip UI

Prinsip UI mengikuti [PRD.md](PRD.md) bagian 10 (Modern Photography Gallery). Foundation ini memakai tafsir visual gelap editorial; PRD mencantumkan dark mode sebagai future improvement, sehingga arah tema dapat ditinjau ulang sebelum fitur UI dibangun.

- Foto adalah bintang; chrome sesedikit mungkin.
- Hindari gradient, glassmorphism, glow, blob dekoratif, dan kartu berjajar identik dengan ikon di atas.
- Gunakan heading yang menyatakan isi; jangan menaruh pill/eyebrow kecil di atas judul.
- Kontras teks utama minimal 4.5:1; `--muted-foreground` hanya untuk teks sekunder.
- Semua kontrol harus punya fokus keyboard terlihat dan target sentuh memadai.
- Setiap layar yang menampilkan data wajib punya state loading, kosong, error, dan offline saat fiturnya dibangun.
- Gunakan Bahasa Indonesia untuk semua teks UI.
