# TapIn

**Sistem Peminjaman Buku Perpustakaan Mandiri Berbasis NFC dan QR Code**

TapIn adalah prototipe aplikasi web untuk membantu mahasiswa meminjam dan mengembalikan buku perpustakaan secara mandiri melalui NFC atau QR code. Pengelola dapat mengelola koleksi dan memantau pinjaman melalui dashboard admin.

Proyek ini dibuat untuk tugas besar mata kuliah **Komputasi Pervasif**, Program Studi Teknik Informatika, Institut Teknologi Sumatera.

## Anggota tim

| Nama | NIM | Peran berdasarkan proposal |
|---|---|---|
| Ribka Hana Josephine Situmorang | 123140103 | UI/UX, frontend, dan dokumentasi |
| Hezkiel Rajani Aritonang | 123140118 | Project manager dan backend |
| Sahiva Syamdo Vinoza | 123140194 | System analyst dan hardware/tagging |

## Rencana fitur

- Identifikasi eksemplar buku melalui QR code dan NFC pada perangkat yang mendukung.
- Katalog dan informasi ketersediaan buku.
- Peminjaman dan pengembalian mandiri dengan validasi di server.
- Dashboard pengelolaan koleksi dan riwayat transaksi.
- Antrean permintaan offline yang divalidasi kembali saat tersinkronisasi.
- Pengingat tenggat melalui Telegram.

Fitur di atas merupakan **rencana**, bukan klaim bahwa semuanya sudah diimplementasikan. Permintaan yang dibuat secara offline belum dianggap berhasil sampai dikonfirmasi oleh server.

## Teknologi

Aplikasi menggunakan Next.js `16.5.1`, React `19.3.1`, TypeScript, Tailwind CSS v4, PostgreSQL Supabase, Prisma 7 (`@prisma/adapter-pg`), dan Supabase Auth (email/password & Google OAuth). Pemindai mendukung Web NFC pada perangkat yang kompatibel, kamera QR (`jsqr`), dan input kode/URL tag, serta generator QR PNG (`qrcode`). Website di-host di Vercel. Antrean offline ditunda dan Telegram masih berupa rencana.

## Halaman utama

| Rute | Akses | Fungsi |
|---|---|---|
| `/` | Publik | Landing page, simulasi alur & ilustrasi tap NFC, tautan ke `/help`, `/privacy`, `/terms` |
| `/books/copy/[code]` | Publik | Detail buku & status dari tautan QR/NFC (tombol pinjam tetap meminta login & NIM) |
| `/help`, `/privacy`, `/terms` | Publik | Bantuan/FAQ, kebijakan privasi, dan syarat penggunaan |
| `/login` | Publik | Masuk/daftar email & password atau Google OAuth |
| `/dashboard` | Login | Pusat navigasi akun (fokus NFC, katalog, pinjaman, profil, admin bila `ADMIN`) |
| `/books` | Login | Katalog buku dan pencarian judul/penulis |
| `/scan` | Login | Pemindai NFC (`NDEFReader`), kamera QR, dan input kode manual |
| `/loans` | Login | Pinjaman aktif, hari keterlambatan, dan riwayat pengembalian pribadi |
| `/profile` | Login | Pengaturan nama dan NIM unik (belum diverifikasi ke institusi) |
| `/admin` | Admin | Kelola buku/unit (`Otomatis` / `Isi sendiri`), deteksi duplikat, QR PNG, arsip, dan pengembalian |

## Struktur proyek saat ini

```text
Tubes Komput/
├── AGENTS.md           # Aturan kerja bersama dan AI
├── README.md           # Gambaran proyek, anggota tim, dan status terkini
├── Arahan/             # Perencanaan, desain, ERD, keputusan, pengujian, dan checkpoint
├── Referensi Awal/     # Proposal dan aturan tugas besar
├── prisma/             # Skema Prisma dan 5 file migrasi SQL
├── public/             # Gambar latar perpustakaan
└── src/                # Aplikasi Next.js (landing, help, privacy, terms, auth, dashboard, profile, books, scan, loans, admin, DB)
```

Mulai dari [Arahan/README.md](Arahan/README.md) dan [Arahan/CHECKPOINT.md](Arahan/CHECKPOINT.md). Anggota tim dan asisten AI perlu mengikuti [AGENTS.md](AGENTS.md) dan memperbarui checkpoint setiap ada perubahan proyek.

## Status (18 Desember 2026)

- **Sudah tersedia:** landing page (`/` dengan ilustrasi tap NFC, footer 3 kolom seimbang, dan branding `TapIn.`), `/help`, `/privacy`, `/terms`, login email/Google, `/profile`, `/dashboard` berikon buku bertumpuk & fokus NFC, `/admin` (`AddBookForm` mode `Otomatis`/`Isi sendiri`, deteksi buku sama, `Status rinci`, generator QR PNG & salin URL tag, `Pinjaman aktif`), `/books`, `/books/copy/[code]` (publik untuk tautan QR/NFC), `/scan`, `/loans` (termasuk pelacakan hari keterlambatan), dan header keamanan dasar di `next.config.ts`.
- **Aturan transaksi saat ini:** durasi pinjam **7 hari**, pengembalian oleh **peminjam atau admin**, tiap bagian dari 24 jam setelah tenggat dihitung **1 hari terlambat**, lock baris `Book` lalu `BookCopy` saat peminjaman/pengarsipan. Batas jumlah pinjaman aktif dan nominal denda belum ditetapkan.
- **Keamanan dependensi:** `package.json` memiliki override `@prisma/config > effect: 3.22.6` untuk advisory GHSA-7589-6fvf-x4pw; tinjau ulang saat upgrade Prisma.
- **Sudah dicoba/diperiksa:** peminjaman & pengembalian `BK-001` oleh akun pengguna, penolakan `/admin` untuk akun non-admin, perubahan data buku/lokasi unit, respons HTTP 200 & 4 header keamanan pada Vercel (`/` dan `/help` sebelum perubahan footer/`TapIn.`), serta `npm run lint` dan `npx tsc --noEmit --incremental false` lulus pada 18 Desember 2026 (`npm run build` terakhir lulus pada commit `cad7669`).
- **Belum selesai / masih perlu diuji:** tampilan visual terbaru footer & `TapIn.` di browser/HP, login Google di Vercel dan kembali ke buku setelah login, tap fisik `NTAG213` & kamera QR di Android/iPhone, pengarsipan via `/admin`, pengembalian oleh admin, CSP, pengujian keamanan lintas akun/server actions & race condition penuh, serta verifikasi NIM ke institusi. Antrean offline **ditunda** dan pengingat Telegram **belum dibuat**.

Lihat [Arahan/CHECKPOINT.md](Arahan/CHECKPOINT.md) untuk rincian perubahan dan batas pengujian terbaru.

## Menjalankan secara lokal

Salin `.env.example` menjadi `.env`, isi konfigurasi Supabase milikmu, jalankan `npm ci` dan `npm run dev`, lalu buka http://localhost:3100. Instalasi otomatis menjalankan `prisma generate` melalui `postinstall`. Jangan membagikan atau meng-commit isi `.env`.

## Repository & deployment

- **GitHub:** [Rendom-user/Tubes_Komput](https://github.com/Rendom-user/Tubes_Komput) (branch `main`).
- **Vercel:** [tubes-komput.vercel.app](https://tubes-komput.vercel.app) (terhubung ke GitHub `main`).
- **Environment hosting:** konfigurasikan `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` di dashboard Vercel; jangan masukkan nilainya ke Git. Build produksi memakai `npm run build` (`next build --webpack`).
- Pastikan redirect URL Supabase dan origin Google OAuth sudah sesuai dengan domain Vercel, serta tinjau isi `/privacy` dan `/terms` sebelum mengajukan verifikasi publik Google.

## Supabase

Halaman informasi pengguna tersedia di `/privacy` dan `/terms`, dengan tautan pada footer halaman awal. Tinjau isinya sesuai praktik pengelolaan data sebelum mengajukan verifikasi Google.

Koneksi `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` disimpan di `.env` lokal, yang tidak boleh dibagikan atau di-commit. Lima migrasi sudah diterapkan di proyek Supabase yang digunakan untuk pengembangan; data buku contoh dan riwayat uji dapat ada di sana. Jangan mereset database untuk menjalankan proyek.
