# Rencana pengujian dan bukti

Semua hasil di bawah **belum diuji**. Catat perangkat, browser, tanggal, langkah, hasil yang diharapkan, hasil aktual, status, dan bukti. Jangan membuat angka hasil uji atau responden fiktif.

| ID | Skenario | Hasil yang diharapkan |
|---|---|---|
| T01 | Scan QR dan NFC pada eksemplar yang sama | Kode identik; target waktu baca < 2 detik sesuai proposal |
| T02 | Pinjam eksemplar tersedia | Transaksi resmi tercatat dan status berubah |
| T03 | Kembalikan oleh pengguna yang berwenang | Pinjaman ditutup dan status diperbarui |
| T04 | Dua pengguna meminjam eksemplar yang sama bersamaan | Tepat satu berhasil; sisanya mendapat informasi yang benar |
| T05 | Tag tidak dikenal dan data salah | Ditolak dengan pesan jelas |
| T06 | Pengguna melebihi kuota, termasuk request bersamaan | Batas yang disepakati tidak terlampaui |
| T07 | Aksi offline pada alur yang didukung | Permintaan tersimpan dan ditandai menunggu |
| T08 | Koneksi kembali dan aplikasi aktif | Antrean diproses dan hasil ditampilkan |
| T09 | Pengiriman ulang request offline | Tidak menghasilkan transaksi duplikat |
| T10 | Konflik offline: buku telah dipinjam orang lain | Permintaan ditolak dengan alasan yang dapat dipahami |
| T11 | Uji Android NFC serta perangkat pembanding | Hasil kompatibilitas dicatat; QR diuji sebagai alternatif |
| T12 | Pengingat Telegram pada akun yang terhubung | Hasil pengiriman aktual dan log sesuai skenario uji |
| T13 | Usability minimal lima responden | Catat apakah tugas berhasil tanpa instruksi lisan, waktu, kesalahan, dan komentar |
| T14 | Akses mahasiswa ke API admin atau data orang lain | Ditolak sesuai hak akses |

## Template hasil

```text
ID dan nama uji:
Tanggal/waktu:
Pelaksana:
Perangkat, OS, browser, versi aplikasi:
Prasyarat dan data uji:
Langkah:
Hasil yang diharapkan:
Hasil aktual:
Lulus / gagal / terhalang:
Tautan screenshot, log, atau video:
Masalah dan tindak lanjut:
```

Siapkan video demonstrasi cadangan, jaringan/hotspot cadangan, serta hasil pengujian yang dapat dijelaskan jika demo langsung bermasalah.

## Hasil uji parsial terbaru (17 Desember 2026)

Seluruh skenario penuh `T01`–`T14` di atas **belum lulus penuh**. Berikut hasil uji parsial aktual yang sudah diverifikasi:

- **T05 (parsial — kode tidak dikenal & buku arsip via URL):** Pada `http://localhost:3100/books/copy/KODE_TES_404` dan `/books/copy/TMP-TEST-001` setelah `isArchived = true`, tampilan menampilkan `Buku tidak ditemukan.` dengan CSS lengkap tanpa galat konsol. Di `/scan` tab `Kode`, input `invalid code!!` ditolak dengan pesan jelas, sedangkan URL `https://tapin.example/books/copy/BK-TEST-99` mengekstrak `BK-TEST-99` dan mengarahkan ke halaman detail (`Buku tidak ditemukan.`). Pengujian pemindaian tag NFC/QR asing secara fisik belum dilakukan.
- **T01 / T11 (parsial — antarmuka `/scan` desktop):** Tab `NFC` menampilkan pesan fallback bagi browser non-Web NFC (arahan tap URL `NTAG213` di iPhone/Android atau beralih ke `Kamera QR`), tab `Kamera QR` menampilkan frame kamera dan tombol `Aktifkan kamera`, dan tautan `Scan NFC/QR` muncul di header `/books`. Uji fisik `NTAG213` dan kamera HP belum dilakukan (perlu URL HTTPS publik).
- **Relasi database (`Loan` → `Profile`):** Migrasi `20261217032200_link_loan_to_profile` diterapkan tanpa reset; query `information_schema` mengonfirmasi `Loan_userId_fkey` merujuk `Profile(authUserId)`.
- **T14 (parsial — akses tanpa sesi):** Pada browser tanpa sesi, `/dashboard` dan `/admin` mengarahkan ke `/login` tanpa menampilkan data/formulir admin. Penolakan akun `STUDENT` / non-admin yang sudah login belum diuji karena akun kedua belum tersedia.
- **Katalog, detail, & constraint database (uji sementara, sudah dibersihkan):**
  - Buku uji sementara `TMP-TEST-001` (ISBN `TEST-ONLY-000`) tampil rapi di `/books`, pencarian `/books?q=Sementara`, dan `/books/copy/TMP-TEST-001` (status `Tersedia`), lalu disembunyikan kembali setelah diarsipkan.
  - Duplikat `copyCode` ditolak database (`23505`); hapus `Book` saat masih punya `BookCopy` ditolak (`23503`).
  - Data uji sudah dihapus bersih (`Book=0`, `BookCopy=0`, `Loan=0`, `Profile=1`, `User=0`).
  - Uji submit form CRUD langsung di `/admin` dengan akun admin nyata dan proteksi riwayat `Loan` belum dijalankan.
- **T02 / T03 / T04 (parsial — level transaksi & konkurensi DB, dibersihkan):** Pada 2 eksemplar uji sementara (`TMP-TX-001` `AVAILABLE`, `TMP-TX-002` `READING_ROOM_ONLY`, ISBN `TEST-TX-000`), pengujian langsung dengan transaksi SQL `FOR UPDATE` (mengikuti logika `src/server/services/loans.ts`) menunjukkan:
  - `T04`: dua permintaan pinjam paralel menghasilkan `okCount=1`, `failCount=1` (`ALREADY_BORROWED`); indeks unik parsial `"Loan_one_active_copy"` juga menolak insert `ACTIVE` kedua (`23505`).
  - `T02`: durasi otomatis tepat `7` hari, status berubah ke `BORROWED` dengan `active_loans=1`; eksemplar `READING_ROOM_ONLY` ditolak (`READING_ROOM_ONLY`).
  - `T03`: pengembalian oleh UUID berbeda (`isAdmin=false`) ditolak (`FORBIDDEN`); pengembalian oleh peminjam menutup pinjaman (`status=RETURNED`, `returnedAt` terisi) dan mengembalikan status eksemplar ke `AVAILABLE`; pengembalian ulang ditolak (`ALREADY_RETURNED`).
  - Proteksi riwayat: hapus `BookCopy` yang masih memiliki baris `Loan` ditolak FK (`23503`).
  - Data uji telah dihapus bersih (`Book=0`, `BookCopy=0`, `Loan=0`, `Profile=1`, `User=0`). Klik tombol pinjam–kembali lewat browser terautentikasi dan `Proses kembali` di `/admin` belum diuji.
- **Tampilan rute sirkulasi tanpa login (`http://localhost:3100`, 0 galat konsol/jaringan):**
  - `/loans` redirect ke `/login`.
  - `/books` menampilkan navigasi `Scan NFC/QR`, `Pinjaman`, `Dashboard ↗` dengan CSS rapi.
  - `/books/copy/TMP-TX-001` menampilkan status `Tersedia`, CTA `Masuk untuk meminjam ↗` (`href="/login?next=%2Fbooks%2Fcopy%2FTMP-TX-001"`), dan tanpa identitas peminjam.
  - `/books/copy/TMP-TX-002` menampilkan status `Baca di tempat` dengan pemberitahuan dan tanpa tombol pinjam/login-pinjam.
- **Pemeriksaan kode statis:** `npm run lint` dan `npx tsc --noEmit --incremental false` lulus pada 17 Desember 2026 (kode keluar `0`) setelah memindahkan `Date.now()` ke helper server `isLoanOverdue` di `src/server/services/loans.ts`.
