# Rencana proyek

## Tujuan dan lingkup

TapIn adalah prototipe web mobile-first untuk mengenali eksemplar buku melalui QR/NFC, mencatat pinjam dan pengembalian, serta menyediakan dashboard pustakawan. Proposal mengusulkan interoperability, context awareness, autonomy, dan mobility.

Prioritas: login dan hak akses; katalog dan detail eksemplar; QR dan NFC; transaksi dan validasi konflik; dashboard; antrean offline dan sinkronisasi; pengingat Telegram; dokumentasi dan pengujian. Oper pinjam dan statistik lanjutan adalah tambahan setelah alur inti stabil, bukan fitur yang sudah tersedia.

## Pembagian kerja sesuai proposal

- **Hezkiel — Project Manager & Backend:** database, API, validasi, sinkronisasi server, integrasi.
- **Sahiva — System Analyst & Hardware/Tagging:** analisis, pembuatan QR, encoding NFC, pemindaian, pengujian perangkat.
- **Ribka — UI/UX, Frontend & Documentation:** desain, frontend/PWA, penyimpanan lokal, usability, laporan dan poster.
- **Semua anggota:** integrasi, pengujian, bukti kontribusi, demonstrasi, dan memahami keseluruhan sistem.

## Jadwal usulan dua minggu

| Hari | Target |
|---|---|
| 1–2 | Sepakati kebutuhan dan aturan; desain database, API, dan wireframe. |
| 3–4 | Setup repository, database, login, dan katalog awal. |
| 5 | QR/NFC mengenali eksemplar. |
| 6–7 | Alur online pinjam–kembali dan dashboard berjalan. |
| 8 | Validasi input dan konflik transaksi. |
| 9–10 | Antrean offline, sinkronisasi, dan pengingat jika siap. |
| 11–12 | Pengujian fungsional, perangkat, dan usability minimal 5 responden. |
| 13–14 | Laporan, poster, slide, video, bukti kontribusi, dan gladi bersih. |

Jadwal relatif dari awal proyek, bukan tanggal kalender atau tenggat yang sudah diverifikasi.

## Penyerahan sesuai aturan

Proposal PDF; source code ZIP/repository; laporan singkat PDF; poster A1/A2 dalam PDF dan PNG/JPG; slide PPTX/PDF; video MP4/tautan; serta bukti kontribusi. Seluruh anggota harus hadir dan menjelaskan pekerjaan saat presentasi sesuai aturan. Cantumkan sumber, library, template, dan bantuan AI.

## Prioritas lanjutan — 17 Desember 2026

Tampilan katalog `/books`, detail `/books/copy/[code]`, penyembunyian buku arsip, redirect tanpa sesi ke `/login`, pemindai `/scan` + generator QR `/admin`, migrasi relasi `Loan` → `Profile.authUserId`, serta transaksi pinjam–kembali inti (`7 hari`, pengembalian peminjam/admin, `/loans`, panel `Pinjaman aktif` di `/admin`) sudah diimplementasikan. Uji transaksi/konkurensi DB (`T02`, `T03`, `T04`) dan verifikasi rute tanpa login lulus menggunakan buku uji sementara yang sudah dihapus bersih kembali. Yang masih perlu dikerjakan/diuji berikutnya: klik pinjam–kembali terautentikasi dan submit form CRUD/QR di `/admin` dengan akun admin nyata, penolakan akun non-admin (`T14`), URL HTTPS publik untuk uji fisik `NTAG213` dan kamera HP, keputusan batas kuota pinjaman aktif (`MAX_ACTIVE_LOANS_PER_USER`), antrean offline (`SyncRequest` + IndexedDB + `/api/sync`), serta pengingat Telegram. Pengumpulan sampel buku masih menunggu teman pengguna; jangan menambahkan buku contoh otomatis. Urutan dan status terkini dirinci di `CHECKPOINT.md`.
