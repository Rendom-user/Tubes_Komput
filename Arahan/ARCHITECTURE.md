# Arsitektur dan struktur kode

Peminjaman dan pengarsipan mengunci judul buku dalam transaksi sebelum memeriksa atau mengubah status, sehingga kedua aksi menggunakan urutan penguncian yang sama. Header keamanan dasar dikonfigurasi pada `next.config.ts`; CSP dan uji integrasi deployment masih perlu ditindaklanjuti.

**Pembaruan akses terbaru:** halaman detail eksemplar bersifat publik untuk mendukung tautan QR/NFC; katalog dan pemindai tetap memeriksa sesi di server. Peminjaman dan pengembalian tetap divalidasi dan diotorisasi di server.

**Pembaruan 18 Desember 2026:** katalog, detail buku dan pemindai memeriksa sesi pengguna di server. Akses tanpa sesi diarahkan ke login, dengan tujuan kembali dibatasi ke rute aplikasi yang dikenal. Ketentuan akses publik katalog pada catatan lama di bawah telah digantikan.

## Stack usulan — belum diputuskan tim

| Lapisan | Usulan |
|---|---|
| Frontend dan API | Next.js, React, TypeScript, Route Handlers |
| Antarmuka | Tailwind CSS |
| Data | PostgreSQL dan Prisma |
| Validasi | Zod |
| Login | Sesi server dengan cookie HTTP-only, Secure pada HTTPS, dan pengaturan SameSite yang sesuai |
| Identifikasi | QR kamera dan Web NFC bila didukung; tag NTAG213 |
| Offline | Service worker dan IndexedDB |
| Notifikasi | Telegram Bot API dan job terjadwal |
| Uji | Vitest dan uji manual di perangkat nyata |

Pilih versi dan library saat implementasi berdasarkan kompatibilitas dan kemampuan tim. Hosting serta mekanisme job terjadwal belum diputuskan.

## Arsitektur

```mermaid
flowchart LR
  TAG[QR / NFC pada eksemplar] --> PWA[PWA mahasiswa]
  PWA --> API[Next.js API]
  PWA --> Q[Antrean IndexedDB]
  Q --> API
  ADMIN[Dashboard admin] --> API
  API --> DB[(PostgreSQL)]
  JOB[Job pengingat] --> DB
  JOB --> TG[Telegram Bot API]
```

QR dan NFC mengandung URL atau kode eksemplar yang sama, bukan informasi pribadi. Aplikasi memakai HTTPS untuk deployment dan kemampuan browser yang mensyaratkan secure context. Uji dukungan NFC dan kamera pada perangkat demonstrasi.

## Rancangan struktur

```text
tapin/
├── AGENTS.md, CHECKPOINT.md, README.md, DESIGN.md, ...
├── prisma/                 # schema, migrasi, seed
├── public/                 # ikon, manifest, service worker
├── src/
│   ├── app/                # halaman dan route handlers API
│   │   ├── (auth)/login/
│   │   ├── (student)/      # dashboard, books, scan, loans, sync
│   │   ├── admin/          # buku, eksemplar, transaksi
│   │   └── api/            # auth, books, copies, loans, sync, admin
│   ├── components/         # UI, scanner, buku, layout
│   ├── lib/                # db, auth, validasi, offline, Telegram
│   ├── server/services/    # logika buku, transaksi, sync, notifikasi
│   └── types/
├── scripts/                # generate QR, job pengingat
├── tests/
├── .env.example
└── package.json
```

Route handler memeriksa sesi, hak akses, dan input; service menjalankan aturan bisnis; database menyimpan transaksi resmi. Nama dan struktur dapat disesuaikan saat implementasi.

## API usulan

| Method dan route | Fungsi / akses |
|---|---|
| POST `/api/auth/login`, `/api/auth/logout` | Mulai dan akhiri sesi |
| GET `/api/auth/me` | Identitas pengguna yang login |
| GET `/api/books`, `/api/books/:id` | Katalog dan detail judul |
| GET `/api/copies/:code` | Detail eksemplar hasil scan |
| POST `/api/loans` | Pinjam eksemplar |
| POST `/api/loans/:id/return` | Kembalikan oleh peminjam atau admin sesuai kebijakan |
| GET `/api/loans/me` | Riwayat pribadi |
| POST `/api/sync` | Kirim antrean offline dengan ID unik per permintaan |
| GET/POST/PATCH `/api/admin/...` | Pengelolaan katalog, eksemplar, dan transaksi oleh admin |

Gunakan respons kesalahan yang konsisten; jangan bocorkan detail server atau rahasia. Tetapkan kontrak lengkap sebelum frontend dan backend dikerjakan paralel.

## Integritas dan offline

- Gunakan transaksi database dan perubahan bersyarat/locking agar satu eksemplar hanya memiliki satu pinjaman aktif. Lindungi pula pemeriksaan kuota dari permintaan bersamaan.
- Offline berarti permintaan **menunggu**, bukan transaksi berhasil. Simpan ID unik, jenis aksi, kode eksemplar, waktu lokal, dan status di IndexedDB.
- Ketika aplikasi aktif kembali dan online, kirim antrean; server memverifikasi sesi, otorisasi, kuota, dan ketersediaan. Catat ID permintaan agar pengiriman ulang tidak menggandakan transaksi. Tampilkan hasil tiap item.
- Cache halaman/aset secara sengaja dan uji ketersediaannya; tidak semua halaman atau data dijamin ada saat offline. Jangan mengandalkan background sync universal.
- Server menetapkan waktu transaksi resmi. Konflik offline dapat ditolak; jangan menjanjikan keberhasilan berdasar urutan waktu perangkat.
- Hubungkan Telegram melalui proses yang disetujui pengguna, catat status pengiriman, dan hindari duplikasi pesan. Jangan menaruh token di klien.

## Status implementasi arsitektur saat ini (12 Desember 2026)

- **Yang sudah terpasang & berjalan di fondasi:** Next.js `16.5.1` (`cacheComponents: true`, `reactCompiler: true`), React `19.3.1`, TypeScript, Tailwind CSS v4, Prisma 7 (`@prisma/adapter-pg`), Supabase Auth (`@supabase/ssr` dengan refresh sesi di `src/proxy.ts`), serta `gsap` dan `framer-motion` untuk animasi antarmuka.
- **Halaman yang sudah ada:** Landing page `/` (komponen modular di `src/components/landing/` + `src/styles/landing.css`), `/login` (email/password & tombol Google), `/auth/callback`, `/dashboard` (placeholder cek sesi), dan `/profile` (simpan nama & NIM ke tabel `Profile`).
- **Yang masih rencana / belum dibuat:** Penyatuan `Profile` ke `Loan`, seluruh route API (`/api/books`, `/api/copies`, `/api/loans`, `/api/sync`, `/api/admin/...`), halaman katalog/detail eksemplar/scan/admin, Service Worker + antrean IndexedDB, serta job pengingat Telegram.

## Dashboard admin awal — 17 Desember 2026

Penambahan judul baru beserta unit-unitnya, maupun batch penambahan unit ke judul yang ada, memakai transaksi database: kesalahan membatalkan seluruh batch. Konflik kode unik dalam transaksi membatalkan batch dan ditampilkan sebagai kesalahan kode duplikat; pengujian konflik melalui UI masih diperlukan.

- **Dashboard admin:** Rute `/admin` memakai Server Components, `AddBookForm` (`src/app/admin/add-book-form.tsx`), dan Server Actions. Saat menambah judul buku baru, `saveBook` mendukung mode **`Otomatis`** (`copiesCount` `1–20`, default `1`, lokasi opsional, status awal) dan **`Isi sendiri`** (`customUnits` JSON divalidasi ketat di server: kode opsional per baris/otomatis jika kosong, lokasi opsional, status per unit). Jika judul/penulis/ISBN cocok dengan buku aktif yang sudah ada, UI dan server mendukung penggabungan unit ke `targetBookId` (`units_added`) atau pembuatan judul baru eksplisit (`allowDuplicate="1"`), serta memvalidasi keunikan kode manual sebelum membuat baris `Book` baru. Bagian `Status rinci` menampilkan `Kode buku`, `Status`, `Lokasi`, dan `ID Pinjam` aktif (8 karakter awal dari `Loan.id` saat unit berstatus `BORROWED`). Pada saat mengubah unit, `copyCode` tetap wajib agar kode pada tag NFC/QR tidak kosong. Hak ADMIN diperiksa di server pada pembacaan (memakai `getCurrentUser` + `getProfileByAuthUser` agar tidak memanggil `auth.getUser()` dua kali) dan setiap tindakan (`getAdmin`). Judul dapat ditambah, diubah dan diarsipkan/diaktifkan kembali; eksemplar dapat ditambah/diubah dan dihapus hanya tanpa riwayat pinjaman (dengan konfirmasi `DeleteCopy` dan `DeleteBook`). Setiap mutasi memanggil `revalidatePath("/admin")`, `revalidatePath("/books")`, dan `revalidatePath("/books/copy/[code]", "page")`. Daftar eksemplar menampilkan `CopyTagLink` untuk pratinjau halaman `/books/copy/[code]` dan salin URL tag NFC (disembunyikan jika judul diarsipkan). Status BORROWED tidak dapat diatur manual; data yang sedang dipinjam dibatasi. Tabel dan aturan pinjam belum diubah; pengujian submit form CRUD lewat akun admin nyata, non-admin, dan konflik transaksi masih diperlukan.

## Katalog awal — 17 Desember 2026

Rute /books dan /books/copy/[code] membaca data di server melalui Prisma, tanpa login sesuai keputusan produk. Judul yang diarsipkan disembunyikan, dan data peminjam tidak dikirim. Daftar dibatasi hingga 100 judul pertama dengan pencarian. Halaman eksemplar menerima kode huruf/angka/garis bawah/hubung dan menampilkan informasi serta status; belum menjalankan transaksi peminjaman. Karena komponen menggunakan streaming, halaman tidak ditemukan dapat merespons HTTP 200 setelah header dikirim.

## Pemindai NFC/QR & generator tag — 17 Desember 2026

- **Parser kode bersama:** `src/lib/copy-code.ts` mengekstrak kode eksemplar identik dari URL `/books/copy/[code]` maupun kode teks langsung untuk NFC, QR, dan input manual.
- **Rute `/scan`:** `src/app/scan/page.tsx` dan `src/components/scan/scanner-client.tsx` menyediakan 3 mode (`NFC` via Web NFC `NDEFReader` di Chrome Android + penjelasan fallback native URL tag bagi iPhone/non-NFC, `Kamera QR` via `getUserMedia` + `jsqr`, dan `Kode` manual). Tautan ke `/scan` tersedia dari `/dashboard` dan `/books`.
- **Generator QR di `/admin`:** `src/app/admin/copy-tag-link.tsx` memakai `qrcode` (render `<canvas>`) untuk menampilkan & mengunduh QR PNG dengan URL identik yang ditulis ke stiker NFC `NTAG213`.
- **Relasi database:** `Loan.userId` sudah dipindahkan ke `Profile.authUserId` melalui migrasi `20261217032200_link_loan_to_profile`.

## Transaksi pinjam–kembali & sirkulasi — 17 Desember 2026

- **Kebijakan transaksi (`src/server/loan-policy.ts`):** `LOAN_DURATION_DAYS = 7`, `ALLOW_ADMIN_RETURN = true`, `MAX_ACTIVE_LOANS_PER_USER: number | null = null` (kuota sengaja ditunda sampai disepakati pengguna).
- **Service transaksi (`src/server/services/loans.ts`):**
  - `borrowCopy` menjalankan transaksi Prisma dengan row-level locking (`FOR UPDATE` pada `Profile` dan `BookCopy`), validasi NIM terisi, pemeriksaan kuota opsional jika non-null, pembaruan bersyarat `status = 'AVAILABLE' -> 'BORROWED'`, serta penangkapan galat unik `P2002` (didukung indeks unik parsial `"Loan_one_active_copy"`).
  - `returnLoan` mengunci baris `Loan` dan `BookCopy` (`FOR UPDATE OF l, c`), memverifikasi kewenangan peminjam atau admin, memperbarui `status = 'RETURNED'` + `returnedAt`, dan mengembalikan status eksemplar ke `AVAILABLE`.
  - Menyediakan helper server `isLoanOverdue` dan `formatIndonesianDate` (`Asia/Jakarta`).
- **Server Actions (`src/app/books/copy/[code]/actions.ts`):** `borrowBookAction` dan `returnBookAction` memakai allow-list `safeReturnPath` serta memanggil `revalidatePath` untuk `/admin`, `/books`, `/books/copy/[code]` (`"page"`), `/loans`, dan `/dashboard`.
- **Antarmuka sirkulasi:** Aksi pinjam/kembali kontekstual di `/books/copy/[code]` (identitas peminjam hanya dirender bagi admin), halaman pribadi `/loans` (wajib login, aktif + terlambat + riwayat), panel `Pinjaman aktif` di `/admin`, serta tautan navigasi dari `/dashboard` dan `/books`.
- **Belum dibangun:** Antrean offline (`SyncRequest`, IndexedDB, Service Worker, `/api/sync`), pengingat Telegram (`Notification`, job terjadwal), dan endpoint REST terpisah `/api/*` jika nantinya dibutuhkan untuk sinkronisasi offline.
