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

Aplikasi menggunakan Next.js, React, TypeScript, Tailwind CSS, PostgreSQL Supabase, Prisma, dan Supabase Auth. Pemindai mendukung Web NFC pada perangkat yang kompatibel, kamera QR, dan input kode. Antrean offline dan Telegram masih berupa rencana.

## Struktur proyek saat ini

```text
Tubes Komput/
├── AGENTS.md           # Aturan kerja bersama dan AI
├── README.md           # Gambaran proyek dan status terkini
├── Arahan/             # Perencanaan, desain, ERD, keputusan, dan checkpoint
├── Referensi Awal/     # Proposal dan aturan tugas besar
├── prisma/             # Skema Prisma dan 5 file migrasi SQL
├── public/             # Ikon dan gambar latar perpustakaan
└── src/                # Aplikasi Next.js (landing page, auth, dashboard, profil, admin, katalog, scan, DB)
```

Mulai dari [Arahan/README.md](Arahan/README.md) dan [Arahan/CHECKPOINT.md](Arahan/CHECKPOINT.md). Anggota tim dan asisten AI perlu mengikuti [AGENTS.md](AGENTS.md) dan memperbarui checkpoint setiap ada perubahan proyek.

## Status

Login email/Google, profil, dashboard admin, katalog, detail buku, pinjam–kembali, riwayat pinjaman, generator QR, dan halaman pemindai sudah dibuat. Peminjaman berlangsung 7 hari; batas jumlah pinjaman masih menunggu keputusan. Peminjaman dan pengembalian BK-001 oleh akun pengguna sudah dicoba, begitu juga penolakan halaman admin untuk akun non-admin serta perubahan data buku dan lokasi unit.

Uji pengarsipan melalui dashboard, pengembalian oleh admin, perlindungan akses secara menyeluruh, dan uji fisik NFC/QR masih diperlukan. Antrean offline ditunda dan pengingat Telegram belum dibuat. Lihat [checkpoint](Arahan/CHECKPOINT.md) untuk rincian dan batas pengujian.

Salin `.env.example` menjadi `.env`, isi konfigurasi Supabase milikmu, jalankan `npm ci` dan `npm run dev`, lalu buka http://localhost:3100. Instalasi otomatis menghasilkan Prisma Client. Pada 17 Desember 2026, `npm run lint`, `npx tsc --noEmit --incremental false`, dan `npm run build` lulus. Jangan membagikan isi `.env`.

## Repository

### Persiapan deployment

Instalasi dependensi menjalankan `prisma generate` melalui `postinstall`, karena Prisma Client yang dihasilkan tidak disertakan dalam repository. Konfigurasikan `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` pada lingkungan hosting; jangan masukkan nilainya ke Git. Siapkan URL aplikasi HTTPS dan konfigurasi redirect Supabase sebelum menguji OAuth dan tag di perangkat lain. Build produksi lokal `npx next build --webpack` lulus pada 17 Desember 2026; deployment dan pengujian pada hosting belum dilakukan.

[Rendom-user/Tubes_Komput](https://github.com/Rendom-user/Tubes_Komput). Simpan konfigurasi rahasia hanya di lingkungan lokal atau hosting, dan ikuti `AGENTS.md` untuk memperbarui checkpoint.

## Supabase

Halaman informasi pengguna tersedia di `/privacy` dan `/terms`, dengan tautan pada footer halaman awal. Tinjau isinya sesuai praktik pengelolaan data sebelum mengajukan verifikasi Google.

Koneksi `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` disimpan di `.env` lokal, yang tidak boleh dibagikan atau di-commit. Lima migrasi sudah diterapkan di proyek Supabase yang digunakan untuk pengembangan; data buku contoh dan riwayat uji dapat ada di sana. Jangan mereset database untuk menjalankan proyek.
