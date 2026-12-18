# Keputusan dan pertanyaan terbuka

**Pembaruan terbaru:** detail eksemplar dari tautan QR/NFC atau tautan langsung boleh dilihat tanpa login. Peminjaman dan katalog tetap memerlukan login. Ini menggantikan keputusan sebelumnya yang mewajibkan login untuk detail buku.

**18 Desember 2026 — Keterlambatan:** pengguna meminta jumlah hari terlambat dilacak; nominal denda ditunda. Implementasi awal menghitung setiap periode 24 jam yang dimulai setelah waktu tenggat sebagai satu hari, dan mempertahankan hitungan berdasarkan waktu kembali dalam riwayat.

Catat keputusan dengan tanggal, alasan, pihak yang menyepakati, dan dampaknya. Usulan dari percakapan belum otomatis menjadi keputusan tim.

| Topik | Status | Pertanyaan / usulan |
|---|---|---|
| Nama | Terbuka | Gunakan TapIn? Proposal menyebut nama lain dalam satu skenario. |
| Stack | Usulan | Next.js/TypeScript, PostgreSQL, Prisma, Tailwind, IndexedDB. Disesuaikan dengan kemampuan tim. |
| Batas pinjaman | Terbuka (ditunda) | Belum ditetapkan; ditunda atas arahan pengguna (`MAX_ACTIVE_LOANS_PER_USER = null` sementara, tidak membatasi kuota sampai disepakati). |
| Durasi | Disepakati (17 Des 2026) | **7 hari** per peminjaman (`dueAt = borrowedAt + 7 hari`, dihitung server). |
| Pengembalian | Disepakati (17 Des 2026) | Dapat diproses oleh **peminjam sendiri atau admin**. Penyesuaian lokasi rak saat kembali masih memakai lokasi rak eksemplar saat ini sampai aturan rak final ditentukan. |
| Offline | Usulan | Permintaan menunggu dan divalidasi ulang server; tentukan aksi apa saja yang didukung. |
| Telegram | Terbuka | Mekanisme penghubungan akun, waktu pengingat, dan platform job terjadwal. |
| Deployment | Terbuka | Hosting aplikasi/database, domain HTTPS, backup demo, dan batas biaya. |
| Akun | Sebagian disepakati | Akun admin pertama ditetapkan manual oleh pengelola dari akun yang sudah terdaftar; prosedur teknis, akun demo dan aturan password masih perlu ditetapkan. |
| Jadwal | Terbuka | Tanggal mulai, tenggat aktual, dan perangkat yang tersedia. |

## Template keputusan

```text
ID / tanggal:
Topik:
Keputusan:
Alasan:
Disepakati oleh:
Dampak / dokumen yang diperbarui:
```

## Arah autentikasi yang disepakati

**Pembaruan 18 Desember 2026:** pengguna meminta login sebelum memakai fitur aplikasi, termasuk katalog, pemindai, dan detail buku setelah tap. Ini menggantikan ketentuan lama di bawah yang mengizinkan tamu melihat detail buku. Setelah login, pengguna diarahkan kembali ke tujuan yang aman.

- Gunakan Supabase Auth untuk login Google dan pendaftaran/login email serta password. Akun baru adalah mahasiswa; pemberian peran admin harus dilakukan secara aman oleh pengelola.
- Pengguna yang belum login boleh melihat detail buku, tetapi harus login dan melengkapi profil termasuk NIM sebelum peminjaman. Setelah login, kembalikan pengguna ke halaman buku yang dipindai.
- Simpan profil dan peran TapIn di database, terhubung ke identitas Supabase Auth. Jangan menyimpan password sendiri. Validasi hak admin di server.
- Tabel User dan Session lokal saat ini merupakan skema awal yang belum terintegrasi dengan Supabase Auth dan harus disesuaikan melalui migrasi yang menjaga data; jangan hapus atau reset data tanpa persetujuan.
- Proyek Supabase sudah terhubung; provider Google terlihat aktif pada dashboard, tetapi pengujian OAuth menyeluruh belum dikonfirmasi. Jangan mencatat kredensial di repository.

## Keputusan 12 Desember 2026 — admin awal

Pengguna memilih penetapan peran admin pertama secara manual oleh pengelola untuk akun yang sudah terdaftar. Pengguna biasa tidak boleh menaikkan haknya sendiri. Pada 17 Desember 2026, pengguna menyetujui akun yang dipakainya untuk login dan mengisi profil sebagai admin pertama; satu-satunya profil terdaftar telah ditetapkan sebagai ADMIN secara manual.

## Keputusan 17 Desember 2026 — aturan transaksi awal

- **Durasi pinjam:** 7 hari (dihitung di server saat transaksi dicatat).
- **Pengembalian:** boleh diproses oleh peminjam sendiri atau admin (`ALLOW_ADMIN_RETURN = true`).
- **Batas maksimal pinjaman aktif:** belum diputuskan (ditunda sementara; `MAX_ACTIVE_LOANS_PER_USER = null` di `src/server/loan-policy.ts` sehingga sistem tidak meng-hardcode batas buatan).
- **Masih terbuka:** kuota pinjam final, aturan pembaruan lokasi rak saat pengembalian, Telegram, dan deployment HTTPS.
