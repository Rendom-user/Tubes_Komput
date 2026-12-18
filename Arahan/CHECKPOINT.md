# Checkpoint proyek TapIn

## Pembaruan README — 18 Desember 2026

- Memperbarui `README.md` agar sesuai kondisi aktual per 18 Desember 2026: daftar rute & aturan akses terbaru (`/books/copy/[code]` publik; katalog/scan/akun/transaksi login), deployment Vercel (`https://tubes-komput.vercel.app`), aturan transaksi & keterlambatan, override `effect@3.22.6`, status pengujian aktual vs yang belum diuji, serta penundaan antrean offline. Tabel **Anggota tim** dipertahankan.
- File diubah: `README.md`, `Arahan/CHECKPOINT.md`.
- Tidak ada perubahan kode aplikasi atau pengujian ulang kode dalam sesi dokumentasi ini; perubahan masih lokal (belum di-commit/push).

## Penyeragaman kapitalisasi logo `TapIn.` — 18 Desember 2026

- Mengganti seluruh penulisan logo dan wordmark yang terlihat dari `tapin.` menjadi `TapIn.` pada landing page (navbar, menu mobile, brand footer, dan wordmark besar footer), `/dashboard`, `/admin`, `/books`, `/books/copy/[code]`, `/loans`, `/scan`, `/help`, dan `/login`. Nama file gambar, kelas CSS, serta identifier kode tidak diubah.
- File diubah: `src/components/landing/hero-section.tsx`, `src/components/landing/closing-sections.tsx`, `src/app/dashboard/page.tsx`, `src/app/admin/page.tsx`, `src/app/books/page.tsx`, `src/app/books/copy/[code]/page.tsx`, `src/app/loans/page.tsx`, `src/app/scan/page.tsx`, `src/app/help/page.tsx`, `src/app/login/page.tsx`, `Arahan/DESIGN.md`, `Arahan/CHECKPOINT.md`.
- Pemeriksaan: pencarian case-sensitive `tapin[.<]` di `src/` menghasilkan `0` temuan; `npm run lint` dan `npx tsc --noEmit --incremental false` lulus (kode keluar `0`). `npm run build` dan tampilan visual di browser/HP belum dicek ulang. Perubahan masih lokal (belum di-commit/push).

## Perapihan footer dan kontras CTA landing — 18 Desember 2026

- Menyeragamkan tautan **Bantuan** (`/help`) dengan gaya teks tautan footer lainnya (menghapus kelas tombol kapsul `.tp-help-link` yang sebelumnya menonjol sendiri) dan menyeimbangkan tiga kolom menjadi 4 tautan per kolom (`Jelajahi`, `Akun & Layanan`, `Informasi & Sumber`).
- Merapikan visual footer: gradasi transisi tipis, garis pemisah di bawah kolom tautan, badge status berbentuk kapsul lembut hijau-krem, animasi garis bawah saat hover (dengan dukungan `prefers-reduced-motion`), dan ikon `ArrowUpRight` untuk tautan eksternal GitHub.
- Memperbarui teks status footer dan deskripsi CTA penutup agar sesuai kondisi aktual (login, katalog, pemindai, dan sirkulasi sudah ada; antrean offline ditunda), serta memperkuat gradasi gelap bagian bawah foto CTA agar teks jaminan lebih terbaca.
- File diubah: `src/components/landing/tapin-landing-data.ts`, `src/components/landing/closing-sections.tsx`, `src/styles/landing.css`, `Arahan/DESIGN.md`, `Arahan/CHECKPOINT.md`.
- Pemeriksaan: `npm run lint` dan `npx tsc --noEmit --incremental false` lulus (kode keluar `0`). `npm run build` tidak dijalankan ulang; tampilan visual browser/HP dan deployment Vercel belum diperiksa (perubahan masih lokal, belum di-commit/push).

## Halaman Bantuan terpisah

- Bagian FAQ dipindahkan dari landing ke `/help`; tombol Bantuan tersedia di footer. Isi pertanyaan dan kontak tetap tersedia di halaman tersebut. Lint dan build lulus; tampilan browser setelah deployment perlu diperiksa.

## Penyelarasan ikon header dashboard

- Mengganti simbol huruf pada header dashboard menjadi ikon tumpukan buku hijau dan titik emas agar sesuai dengan logo landing dan favicon. `npm run lint` dan `npm run build` lulus; tampilan browser setelah deployment perlu diperiksa.

## Favicon TapIn

- Mengganti `src/app/favicon.ico` bawaan dengan ikon buku bertumpuk hijau dan titik emas berdasarkan logo TapIn yang sudah ada. File ICO menyertakan beberapa ukuran; penampilan di tab browser dan pembaruan cache setelah deployment perlu dicek pengguna.

## Bantuan pada landing page

- Menambahkan menu Bantuan dan bagian pertanyaan umum yang dapat dibuka/tutup tentang login, NFC/QR, peminjaman, pengembalian, tenggat, dan keterlambatan; kontak memakai email dukungan yang telah dicantumkan. `npm run lint` dan `npm run build` lulus; tampilan visual browser belum diperiksa.

## Perbaikan keamanan setelah pemeriksaan — 18 Desember 2026

- Menambahkan kunci baris `Book` sebelum peminjaman dan pengarsipan, dengan urutan lock judul lalu eksemplar untuk mencegah pengarsipan bersamaan dengan transaksi pinjam. Uji read-only dua transaksi pada BK-001 memverifikasi transaksi kedua menunggu lock; pengujian penuh aksi paralel masih diperlukan.
- Menambahkan header `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, dan `Permissions-Policy` melalui Next.js; header telah terverifikasi pada server produksi lokal. CSP belum diterapkan dan memerlukan desain serta uji kompatibilitas OAuth.
- Memaksa paket turunan `@prisma/config > effect` ke 3.22.6 untuk advisory GHSA-7589-6fvf-x4pw tanpa downgrade Prisma; `npm install` dan `prisma generate` berhasil, `npm audit --omit=dev` melaporkan 0 kerentanan pada saat pengujian. Override harus ditinjau kembali pada upgrade Prisma.
- `npm run lint` dan `npm run build` lulus. Login Google, kamera QR, header produksi, pengujian race lengkap, IDOR lintas akun dan pembatasan laju masih memerlukan verifikasi. NIM tetap diisi sendiri dan belum diverifikasi institusi; keputusan integrasi dan data acuan belum tersedia.

## Pemeriksaan keamanan terbatas — 18 Desember 2026

- Pemeriksaan read-only pada deployment tanpa sesi: `/admin`, `/books`, `/loans`, `/profile`, dan `/scan` menampilkan redirect login melalui streaming; formulir admin tidak teramati. Detail BK-001 publik sesuai keputusan. Callback tanpa code dengan `next` eksternal menuju login lokal; alur callback dengan code valid belum diuji.
- Supabase REST menggunakan publishable key tanpa sesi menolak pembacaan `Profile`, `Loan`, `Book`, `BookCopy`, dan `_prisma_migrations` (401 / 42501); tidak ada data yang diubah. Pengujian peran authenticated dan seluruh kebijakan RLS belum dilakukan.
- `npm audit --omit=dev`: tiga entri high (`effect` dan rantai `@prisma/config`/`prisma`) merujuk satu advisory ReDoS GHSA-7589-6fvf-x4pw. Eksploitabilitas pada alur aplikasi belum dibuktikan; audit menyarankan perubahan major Prisma sehingga jangan melakukan downgrade otomatis tanpa evaluasi.
- Header `Content-Security-Policy`, `X-Frame-Options`, dan `X-Content-Type-Options` tidak teramati pada respons yang diuji. Perlu evaluasi dan konfigurasi yang kompatibel dengan Next.js dan OAuth.
- Potensi race condition antara pengarsipan judul dan peminjaman perlu pengujian konkurensi: peminjaman mengunci eksemplar sedangkan pengarsipan mengubah judul berdasarkan pemeriksaan status. Belum ada bukti eksploitasi atau perubahan data dari pemeriksaan ini.
- Login mahasiswa tidak memverifikasi kepemilikan NIM ke institusi; peran admin perlu terus ditetapkan oleh pengelola. Pengujian pengguna non-admin terhadap server actions, IDOR lintas akun, pembatasan laju dan pemindaian keamanan menyeluruh belum dilakukan. Hasil ini bukan sertifikasi aman.

## Akses publik untuk detail buku dari tautan

- Atas arahan terbaru pengguna, detail buku `/books/copy/[code]` dapat dilihat tanpa login ketika membuka tautan QR/NFC atau tautan langsung. Katalog, pemindai, akun dan transaksi tetap meminta login; pinjam tetap memerlukan profil dan NIM, dan identitas peminjam hanya ditampilkan kepada pihak berwenang.
- `npm run lint` dan `npm run build` lulus. Pemeriksaan server produksi lokal tanpa sesi menunjukkan BK-001 menampilkan detail dan tombol masuk untuk meminjam, sedangkan katalog mengirim redirect login dalam respons streaming.
- Uji setelah deployment: buka tautan buku tanpa sesi, pastikan informasi buku muncul dan tombol pinjam meminta login; buka katalog tanpa sesi dan pastikan diarahkan ke login. QR/NFC fisik serta alur OAuth masih perlu dikonfirmasi pengguna.

## 18 Desember 2026 — Simulasi NFC pada landing

- Menambahkan ilustrasi animasi ponsel mendekat ke stiker NFC putih di kiri atas buku; ini simulasi, bukan pembacaan NFC. Mendukung pengaturan reduced motion. Menghapus bagian target rancangan proposal dari landing atas permintaan pengguna.
- `npm run lint` dan `npm run build` lulus; tampilan visual di browser masih perlu diperiksa pengguna.


## 18 Desember 2026 — Pelacakan keterlambatan

- Hari terlambat ditampilkan pada pinjaman aktif, detail buku untuk peminjam/admin, dashboard admin, dan riwayat pengembalian pengguna. Hitungan berasal dari selisih waktu tenggat ke sekarang atau waktu kembali; setiap bagian dari 24 jam setelah tenggat dihitung satu hari. Belum ada nominal atau pembayaran denda.
- Uji batas hitung pada saat sebelum, tepat, dan setelah tenggat serta batas 24 jam lulus; `npm run lint` dan `npm run build` lulus. Pengujian browser terautentikasi dan transaksi terlambat nyata masih diperlukan.

## 18 Desember 2026 — Login untuk fitur aplikasi

- Atas permintaan pengguna, katalog `/books`, detail buku hasil tap/scan, dan pemindai `/scan` kini memeriksa sesi di server dan mengarahkan pengguna tanpa sesi ke login. Landing, login, dan halaman informasi tetap publik.
- Tujuan kembali setelah login dibatasi ke daftar rute internal dan kode eksemplar yang valid; login Google/email dapat kembali ke katalog, pemindai, atau buku yang dipilih. Otorisasi admin dan transaksi tetap diperiksa di server.
- `npm run lint` dan `npm run build` lulus. Uji HTTP tanpa sesi pada server produksi lokal menunjukkan redirect login dalam streaming untuk `/books`, `/scan`, dan `/books/copy/BK-001` (HTTP 200 karena streaming). Uji login terautentikasi, kembali ke buku setelah OAuth, dan scan fisik pada deployment masih diperlukan.

## 18 Desember 2026 — Kartu menu dashboard

- Menambahkan ikon berbeda, tombol berbentuk pil, dan respons hover/fokus pada kartu menu dashboard; palet hijau-krem dan tata letak responsif dipertahankan. Tampilan nyata setelah deployment perlu diperiksa pengguna.
- `npm run lint` dan `npm run build` lulus; pemeriksaan visual browser belum dilakukan oleh Codex.

## 18 Desember 2026 — Fokus NFC pada dashboard

- Dashboard menampilkan area NFC yang lebih menonjol dengan tombol menuju pemindai, alternatif QR/kode, dan tata letak responsif. Kartu katalog, pinjaman, profil, dan admin tetap tersedia.
- `npm run lint` dan `npm run build` lulus; build mencakup pemeriksaan TypeScript. Tampilan visual browser belum diperiksa oleh Codex.
- NFC fisik dan tampilan akun terautentikasi pada berbagai perangkat tetap memerlukan pengujian pengguna.

## 18 Desember 2026 — Tampilan halaman profil

- Menindaklanjuti screenshot pengguna: halaman `/profile` tampil tanpa tata letak dan gaya formulir pada website yang sudah di-deploy. Halaman memakai kelas utilitas lama yang tidak terlihat pada hasil pengguna; penyebab detail pipeline CSS belum dipastikan.
- `src/app/profile/page.tsx`, `profile-form.tsx`, dan `profile.module.css`: mengganti kelas lama dengan CSS module terisolasi, memperjelas formulir nama dan NIM, serta menambahkan tautan kembali ke dashboard. Fungsi simpan dan validasi server tetap sama.
- `npm run lint`, `npm run build`, dan `npx tsc --noEmit --incremental false` lulus. Pemeriksaan TypeScript pertama bersamaan dengan build gagal karena file `.next/types` sedang dibuat ulang; pengulangan setelah build lulus.
- Setelah deployment, pengguna perlu memuat ulang `/profile` dan memeriksa tampilan serta penyimpanan profil; uji browser terautentikasi belum dijalankan oleh Codex.

## 18 Desember 2026 — Halaman kebijakan dan deployment

- Pengguna melaporkan deployment Vercel berhasil pada `https://tubes-komput.vercel.app` dan redirect Supabase sudah diatur; login online belum diverifikasi dalam sesi ini.
- Menambahkan `/privacy` dan `/terms`, tautan pada footer landing, serta gaya bersama. Kontak menggunakan email dukungan yang diberikan pengguna pada pengaturan Google. Kebijakan disusun sesuai implementasi yang diketahui dan perlu ditinjau pengelola, terutama penghapusan dan retensi data, sebelum verifikasi publik Google.
- Pemeriksaan `npm run lint`, `npx tsc --noEmit --incremental false`, dan `npm run build` lulus; build menghasilkan rute statis `/privacy` dan `/terms`. Tampilan browser dan deployment baru belum diverifikasi saat pencatatan ini.
- Berikutnya: pastikan deployment baru selesai, buka kedua halaman dan masukkan URL ke Google Cloud Branding. Tambahkan origin Vercel ke OAuth client, pertahankan callback Supabase, dan uji login serta peminjaman melalui Vercel.

## 17 Desember 2026 — Persiapan repository GitHub

- Pengguna meminta inisialisasi dan push pertama ke `Rendom-user/Tubes_Komput`; remote diperiksa dan belum memiliki commit sebelum pengiriman. Commit awal `5ecd1aa` berhasil dikirim ke branch `main`.
- `.env`, dependensi, hasil build, dan berkas sementara dikecualikan melalui `.gitignore`; hanya `.env.example` disertakan. Jangan memasukkan kredensial ke Git.
- Lint, TypeScript, dan build produksi lulus pada pemeriksaan sebelumnya. Uji arsip melalui UI, pengembalian oleh admin, NFC/QR fisik, dan deployment masih belum selesai; offline ditunda, Telegram belum dibangun.

## 17 Desember 2026 — Integritas penambahan buku

- `src/app/admin/actions.ts`: pembuatan judul baru beserta semua unit, dan penambahan beberapa unit ke judul yang sudah ada, kini dijalankan dalam transaksi database. Jika salah satu operasi gagal, seluruh perubahan pada batch dibatalkan. Konflik kode otomatis di dalam transaksi membatalkan batch dan meminta pengulangan; tidak dilakukan retry di dalam transaksi yang sudah gagal.
- Pengguna memilih menunda fitur antrean offline. Pengingat Telegram, uji arsip melalui UI, pengembalian oleh admin, pengujian NFC/QR fisik, serta keputusan kuota tetap belum selesai.
- `npm run lint`, `npx tsc --noEmit --incremental false`, dan `npm run build` lulus. Pengujian UI untuk pembatalan batch dan tabrakan kode bersamaan masih diperlukan; integritas batch belum diuji langsung di database.

## Persiapan build produksi — 17 Desember 2026

- `package.json`: tambahkan `postinstall: prisma generate` agar Prisma Client yang diabaikan Git dibuat saat instalasi, termasuk pada lingkungan deployment; perintah build memakai Webpack. Build Turbopack gagal di lingkungan Windows ini karena pembuatan junction ditolak, bukan karena galat TypeScript.
- `npm run postinstall` dan `npm run build` (Webpack) lulus secara lokal setelah perubahan. Deployment, `npm ci` pada checkout bersih, serta pengujian autentikasi pada hosting belum dilakukan.
- Pengguna telah mengonfirmasi uji peminjaman dan pengembalian BK-001 dengan akun non-admin, halaman admin menolak akun tersebut, dan perubahan penerbit serta lokasi unit bertahan setelah refresh. Pengujian arsip melalui UI, pengembalian oleh admin, dan NFC fisik belum selesai.
- Antrean offline dan Telegram belum dibuat; cakupan aksi offline, mekanisme dan jadwal Telegram, serta batas pinjaman masih menunggu keputusan. Lanjutkan penyiapan deployment tanpa menganggap fitur tersebut telah selesai; jangan init/commit/push tanpa instruksi eksplisit.

**Pembaruan awal:** 11 Desember 2026  
**Pembaruan terakhir:** 17 Desember 2026  
**Tahap:** fondasi, autentikasi, admin awal, katalog, relasi `Profile`–`Loan`, pemindai NFC/QR, dan transaksi pinjam–kembali inti  
**Repository:** https://github.com/Rendom-user/Tubes_Komput.git (terakhir diperiksa 11 Desember 2026: remote dapat diakses namun kosong; folder lokal belum memiliki `.git`).  
**Status implementasi dan pengujian:** landing page, autentikasi awal, profil, admin awal (`/admin` + generator QR/salin URL tag + panel `Pinjaman aktif`), katalog (`/books`, `/books/copy/[code]` dengan aksi pinjam/kembali kontekstual), `/loans` (`Pinjaman saya`), pemindai `/scan` (Web NFC `NTAG213` + kamera QR `jsqr` + kode manual), migrasi ke-5 (`Loan` → `Profile.authUserId`), serta service transaksi pinjam–kembali (`FOR UPDATE` row locks, durasi 7 hari, pengembalian peminjam/admin, kuota ditunda `null`) sudah dibuat dan diterapkan tanpa reset DB. Pengguna sudah berhasil menambahkan 1 judul buku contoh (`buku kabayan`) dan membuat kode buku otomatis (`BK-001`) di `/admin`. Form **Tambah judul buku** memakai `AddBookForm` (`Otomatis` / `Isi sendiri`, 1–20 unit, deteksi buku yang sama di UI & server), bagian `Eksemplar` di `/admin` diganti menjadi **Status rinci**, dan banner status di `/admin`, `/loans`, serta `/books/copy/[code]` kini memakai `FlashBanner` (hapus query string lewat `history.replaceState` agar tidak muncul ulang saat refresh + tombol `×`). Lint & TypeScript lulus 17 Desember 2026; uji konkurensi & transaksi DB dan verifikasi browser tanpa login sudah lulus. Uji klik form `Otomatis`/`Isi sendiri`/gabung buku sama, refresh banner, pinjam–kembali terautentikasi di browser, uji fisik `NTAG213` & kamera HP (perlu URL HTTPS publik), non-admin `STUDENT`, offline sync, Telegram, dan keputusan kuota final belum selesai/diuji.
## Yang sudah tersedia

- [x] Proposal proyek dan dokumen aturan tugas dibaca.
- [x] Rencana lingkup, arsitektur, ERD, desain, dan pengujian awal didokumentasikan dalam paket ini.
- [x] Fondasi Next.js `16.5.1`, TypeScript, Tailwind CSS, Prisma 7, serta 5 migrasi SQL (`init`, `admin_sessions_archive`, `enable_rls`, `supabase_profile`, `link_loan_to_profile`) disiapkan dan diterapkan pada Supabase tanpa reset DB.
- [x] Halaman `/login` (email/password & tombol Google OAuth), `/auth/callback`, proxy sesi (`src/proxy.ts`), `/dashboard` awal, `/profile` (nama + NIM unik), dan landing page `/` selesai dibuat pada tingkat fondasi (pengujian visual dan alur akun penuh di browser pengguna masih berlanjut).
- [ ] Repository Git lokal diinisialisasi dan disinkronkan ke remote GitHub.
- [x] Admin pertama ditetapkan; dashboard admin (`/admin` + salin URL tag & QR PNG), katalog (`/books`, `/books/copy/[code]`), dan pemindai `/scan` (Web NFC + kamera QR `jsqr` + kode manual) dibuat; pengujian nyata pada HP & akun admin/non-admin masih diperlukan.
- [x] Transaksi pinjam–kembali inti (durasi 7 hari, pengembalian peminjam/admin, `/loans`, panel `Pinjaman aktif` di `/admin`, kuota ditunda `null`) sudah dibuat dan teruji pada level transaksi/konkurensi DB serta tampilan browser tanpa login.
- [ ] Uji klik pinjam–kembali terautentikasi, uji fisik `NTAG213`/kamera HP, antrean offline, pengingat Telegram, keputusan kuota final, dan pengujian menyeluruh (`T01`–`T14`) selesai.

Centang di atas hanya menyatakan bagian fondasi yang telah dibuat dan diperiksa secara teknis, bukan penyelesaian fitur sirkulasi maupun pengujian fungsional/usability.

## Tugas berikutnya

1. Uji alur terautentikasi penuh di browser pengguna (`http://localhost:3100`): login admin, tambah sampel buku sementara/nyata (tunggu sampel dari teman untuk katalog final), uji tombol pinjam–kembali di `/books/copy/[code]`, `/loans`, serta `Proses kembali` dan QR PNG di `/admin`.
2. Siapkan URL HTTPS publik (mis. deployment atau tunnel sementara) untuk uji fisik tag `NTAG213` dan pembacaan kamera QR pada Android dan iPhone (`localhost` tidak dipakai sebagai URL tag final).
3. Bangun antrean offline (`SyncRequest` + IndexedDB + Service Worker + `/api/sync`) dan pengingat Telegram (`Notification` + penautan chat + job terjadwal) setelah alur online & NFC fisik terverifikasi.
4. Putuskan batas maksimal pinjaman aktif (`MAX_ACTIVE_LOANS_PER_USER`, saat ini `null`), aturan lokasi rak saat pengembalian, serta siapkan 1 akun kedua non-admin (`STUDENT`) untuk uji `T14`.
5. Jalankan pengujian `T01`–`T14` lengkap (termasuk usability minimal 5 responden) dan siapkan laporan, poster, slide, video, serta bukti kontribusi.
6. Rapikan dan hubungkan repository GitHub hanya saat diminta pengguna; jangan commit `.env` atau melakukan init/commit/push tanpa instruksi.
## Papan status fitur

| Bagian | Status terkini | Penanggung jawab usulan | Bukti / catatan |
|---|---|---|---|
| Database dan migrasi | Relasi `Loan` → `Profile` aktif | Hezkiel | 5 migrasi diterapkan di Supabase tanpa reset; FK `Loan_userId_fkey` terverifikasi ke `Profile(authUserId)`, RLS aktif, `Profile=1`, `Book=0`, `BookCopy=0`, `Loan=0`, `User=0`. `SyncRequest`/`Notification` belum dibuat |
| Login dan otorisasi | Tahap awal (admin pertama ditetapkan) | Hezkiel | Supabase Auth email/Google, `/login`, `/auth/callback`, `src/proxy.ts`, `/profile`, dan `getAdmin` ada; OAuth Google & uji browser penuh serta akun non-admin kedua masih perlu diuji |
| Landing page & desain awal | Dikerjakan (menunggu tinjauan) | Ribka, Hezkiel | Adaptasi *Cairn Agents Landing* + `GSAP` di `/`, palet hijau-krem, 3 foto perpustakaan, simulasi 4 tahap; `lint` & `tsc` lulus |
| Katalog dan dashboard | Dashboard admin, katalog, & panel pinjaman aktif terverifikasi sebagian | Ribka, Hezkiel | `/books`, `/books/copy/[code]`, `/loans`, `/admin` (termasuk `Pinjaman aktif`, `DeleteCopy`, `CopyTagLink` + QR PNG), tautan `/scan` & `/loans` di `/books` dan `/dashboard`; uji submit form CRUD admin nyata & non-admin menunggu |
| Pinjam dan pengembalian | Inti dibuat & teruji DB/konkurensi (belum uji klik terautentikasi) | Hezkiel, Ribka | `loan-policy.ts` (7 hari, peminjam/admin, kuota `null`), `services/loans.ts` (`FOR UPDATE`), `copy/[code]/actions.ts`, `/loans`, aksi di `/books/copy/[code]` & `/admin`. Race `T04`, `T02`, `T03`, `READING_ROOM_ONLY`, `23505`, `23503`, `FORBIDDEN`, double-return lulus di DB (dibersihkan) |
| QR dan NFC | Halaman `/scan` & generator QR dibuat (belum uji fisik) | Sahiva | `src/lib/copy-code.ts`, `/scan` (Web NFC `NDEFReader`, kamera QR `jsqr`, kode manual), serta QR PNG di `/admin` tersedia; tab NFC/QR/Kode terverifikasi di browser desktop; uji fisik `NTAG213` & kamera Android/iPhone perlu URL HTTPS publik |
| Antrean dan sinkronisasi offline | Belum dimulai | Ribka, Hezkiel | Baru simulasi konsep di landing page; Service Worker, IndexedDB, `SyncRequest`, dan `/api/sync` belum dibuat |
| Pengingat Telegram | Belum dimulai | Hezkiel | Belum ada tabel `Notification`, penautan `telegram_chat_id`, dan job terjadwal |
| Usability dan dokumentasi | Belum dimulai | Ribka, seluruh tim | Rencana `T01`–`T14` ada di `TESTING.md`; belum ada pengujian ke responden nyata (minimal 5 responden sesuai proposal) |

## Catatan sesi

### 17 Desember 2026 — Perbaikan banner pemberitahuan tetap muncul saat refresh (`FlashBanner`)

- **Tanggal/waktu dan zona:** 17 Desember 2026, ~19:48 WIB
- **Pelaksana:** Antigravity (menindaklanjuti tangkapan layar pengguna; pesan `Kode buku BK-001 berhasil dibuat.` juga mengonfirmasi pembuatan kode otomatis berhasil).
- **Tujuan:** Menghilangkan banner pemberitahuan yang terus muncul ulang ketika halaman di-refresh karena parameter URL (`?status=`, `?code=`, `?count=`, `?tx=`) masih tersisa di address bar.
- **Perubahan dan lokasi file:**
  - `src/components/ui/flash-banner.tsx`: komponen klien baru yang membersihkan parameter query pemberitahuan melalui `window.history.replaceState` setelah tampil (tanpa memicu request ulang ke server) serta menyediakan tombol tutup `×`.
  - `src/app/admin/page.tsx`, `src/app/loans/page.tsx`, dan `src/app/books/copy/[code]/page.tsx`: memakai `FlashBanner` dengan constant array stabil (`ADMIN_BANNER_PARAMS`, `TX_PARAMS`) dan `key` dinamis.
  - `src/app/globals.css`: menambahkan `.flash-banner` dan `.flash-banner-close`.
  - `Arahan/CHECKPOINT.md`: diperbarui.
- **Status tugas:** Selesai diterapkan; menunggu uji refresh oleh pengguna.
- **Pengujian dan hasil aktual:** `npm run lint` dan `npx tsc --noEmit --incremental false` lulus (kode keluar `0`). Konfirmasi visual dari pengguna menunjukkan `BK-001` berhasil dibuat di `/admin`.
- **Masalah / hal yang belum diuji:** Uji refresh setelah aksi di `/admin`, `/loans`, `/books/copy/[code]`, alur pinjam–kembali terautentikasi, non-admin `STUDENT`, serta uji fisik `NTAG213` / kamera HP belum diuji.
- **Keputusan baru / tautan DECISIONS.md:** Tidak ada.
- **Langkah berikutnya:** Uji tombol `×`/refresh banner di `/admin`, lalu lanjut uji alur pinjam–kembali (`BK-001` → `/loans` → kembali) dan siapkan URL HTTPS untuk uji fisik `NTAG213`.
- **Branch / commit jika ada:** Belum ada `.git` lokal maupun commit/push.

### 17 Desember 2026 — Toggle `Otomatis` / `Isi sendiri` & deteksi buku sama di form `/admin`

- **Tanggal/waktu dan zona:** 17 Desember 2026, ~19:45 WIB
- **Pelaksana:** Antigravity (atas masukan UX dan tangkapan layar form tambah judul buku dari pengguna).
- **Tujuan:** Menambahkan pilihan mode pengisian unit fisik (`Otomatis` vs `Isi sendiri`) langsung di form **Tambah judul buku** `/admin` serta menangani kasus buku yang sama (menggabungkan unit ke judul yang ada atau tetap membuat judul baru).
- **Perubahan dan lokasi file:**
  - `src/app/admin/add-book-form.tsx`: komponen klien baru dengan toggle `Otomatis` (jumlah unit `1–20`, lokasi opsional, status awal) / `Isi sendiri` (baris unit dinamis `1–20` dengan kode opsional/otomatis jika kosong, lokasi opsional, status per unit), serta deteksi real-time buku serupa (berdasarkan `ISBN` atau `Judul`/`Penulis`) dengan radio `Gabungkan ke buku yang ada` / `Tetap buat sebagai judul baru` dan peringatan jika judul cocok sedang diarsipkan.
  - `src/app/admin/actions.ts`: menambahkan `parseUnitSpecs` dan `createUnitsForBook`; memvalidasi JSON `customUnits` di server (format kode, duplikasi case-insensitive dalam 1 submit, status valid, jumlah `1–20`); mengecek ketersediaan kode manual sebelum membuat judul baru (mencegah judul kosong yatim); mendukung penggabungan ke `targetBookId` (`units_added`); serta menambahkan pengaman duplikat judul/penulis/ISBN di server (`duplicate_book` bila tanpa `allowDuplicate="1"`). Semua `finish()` dipindahkan keluar dari blok `try/catch` agar `NEXT_REDIRECT` tidak tertangkap sebagai `book_error`.
  - `src/app/admin/page.tsx`: memakai `<AddBookForm>` dengan `key` reset pasca `book_created`/`units_added` dan menambahkan pesan status `units_added`, `duplicate_code`, dan `duplicate_book`.
  - `src/app/globals.css`: menambahkan gaya `.admin-add-form`, `.admin-form-three`, `.admin-duplicate-box`, `.admin-unit-config`, `.admin-mode-toggle`, `.admin-manual-row`, `.admin-row-remove`, dan `.admin-submit-row` (responsif mobile).
  - Dokumen diperbarui: `Arahan/CHECKPOINT.md`, `Arahan/ARCHITECTURE.md`, `Arahan/DESIGN.md`.
- **Status tugas:** Selesai diterapkan; menunggu uji pengguna di `/admin`.
- **Pengujian dan hasil aktual:** `npm run lint` dan `npx tsc --noEmit --incremental false` lulus (kode keluar `0`).
- **Masalah / hal yang belum diuji:** Uji interaksi langsung toggle `Otomatis`/`Isi sendiri`, gabung buku sama (mis. ketik ulang `buku kabayan`), deteksi kode duplikat, unduh QR PNG, klik pinjam–kembali terautentikasi, non-admin `STUDENT`, serta uji fisik `NTAG213` / kamera HP belum diuji.
- **Keputusan baru / tautan DECISIONS.md:** Tidak ada.
- **Langkah berikutnya:** Pengguna muat ulang `/admin`, coba ketik `buku kabayan` untuk menguji opsi **Gabungkan ke buku yang ada** (mode `Otomatis` atau `Isi sendiri`), lalu uji QR dan alur pinjam–kembali.
- **Branch / commit jika ada:** Belum ada `.git` lokal maupun commit/push.

### 17 Desember 2026 — Auto-generate kode saat tambah buku & tampilan `Status rinci` di `/admin`

- **Tanggal/waktu dan zona:** 17 Desember 2026, ~19:40 WIB
- **Pelaksana:** Antigravity (atas masukan UX dan tangkapan layar pengguna).
- **Tujuan:** Menyederhanakan pengelolaan buku di `/admin` agar penambahan judul langsung menghasilkan kode buku fisik (`BK-001`, ...), serta mengganti istilah *Eksemplar* menjadi **Status rinci** berisi Kode buku, Status, Lokasi, dan ID Pinjam aktif.
- **Perubahan dan lokasi file:**
  - `src/app/admin/actions.ts`: `saveBook` saat membuat judul baru sekarang otomatis membuat `copiesCount` unit fisik (default `1`, batas `1–20`) dengan kode `BK-001`, `BK-002`, ... dan lokasi rak opsional, lalu redirect dengan `status=book_created&code=<kode>&count=<jumlah>`.
  - `src/app/admin/page.tsx`:
    - Menambahkan input `Lokasi rak (opsional)` dan `Jumlah unit fisik` pada form **Tambah judul buku**.
    - Memuat relasi `loans` aktif (`status: "ACTIVE"`, `take: 1`) pada query unit fisik agar `ID Pinjam` (8 karakter awal UUID dengan tooltip UUID penuh), nama/NIM peminjam, dan tenggat langsung tampil di **Status rinci** maupun panel **Pinjaman aktif**.
    - Mengganti bagian `Eksemplar` menjadi **Status rinci** (Kode buku, Status, Lokasi, ID Pinjam) dan menambahkan tombol 1-klik **Buat kode buku otomatis** untuk judul lama yang belum punya unit.
    - Mengganti label `Tambah eksemplar` menjadi `Tambah unit lain (jika punya lebih dari 1 buku sama)` dan hanya tampil bila unit sudah ada.
  - `src/app/globals.css`: menambahkan `.admin-unit-meta`, `.admin-loan-hint`, serta gaya `code` badge untuk `ID Pinjam` (responsif 4 kolom desktop → 2 kolom mobile).
  - Dokumen diperbarui: `Arahan/CHECKPOINT.md`, `Arahan/ARCHITECTURE.md`, `Arahan/DESIGN.md`.
- **Status tugas:** Selesai diterapkan; menunggu uji pengguna di `/admin`.
- **Pengujian dan hasil aktual:** `npm run lint` dan `npx tsc --noEmit --incremental false` lulus (kode keluar `0`).
- **Masalah / hal yang belum diuji:** Uji klik `Buat kode buku otomatis`, tambah judul baru otomatis, unduh QR PNG, klik pinjam–kembali terautentikasi, non-admin `STUDENT`, serta uji fisik `NTAG213` / kamera HP belum diuji.
- **Keputusan baru / tautan DECISIONS.md:** Tidak ada.
- **Langkah berikutnya:** Pengguna muat ulang `/admin`, klik `Buat kode buku otomatis` pada `buku kabayan` (atau tambah buku baru), lalu uji QR & alur pinjam–kembali.
- **Branch / commit jika ada:** Belum ada `.git` lokal maupun commit/push.

### 17 Desember 2026 — Kode eksemplar otomatis & lokasi rak opsional

- **Tanggal/waktu dan zona:** 17 Desember 2026, ~19:36 WIB
- **Pelaksana:** Antigravity (atas masukan pengguna setelah berhasil menambahkan 1 judul buku contoh di `/admin`).
- **Tujuan:** Membuat penambahan eksemplar lebih cepat dengan menghasilkan `copyCode` otomatis di server saat dikosongkan (`BK-001`, `BK-002`, ...) dan menjadikan `shelfLocation` opsional tanpa migrasi database.
- **Perubahan dan lokasi file:**
  - `src/app/admin/actions.ts`: menambahkan `createCopyWithAutoCode` (urut `BK-001`, `BK-002`, ... dengan retry `P2002` hingga 5 kali dan fallback `BK-<6 hex>`), mengizinkan `copyCode` kosong saat tambah (tetap wajib saat ubah), menjadikan `shelfLocation` opsional (`""`), serta mengirim `&code=<kode>` pada redirect `copy_created`.
  - `src/app/admin/page.tsx`: menampilkan pesan `Eksemplar <kode> berhasil ditambahkan.` (divalidasi `isValidCopyCode`), membuat input `Kode unik` dan `Lokasi rak` opsional pada form tambah (`Lokasi rak` juga opsional pada form ubah), dan menampilkan `Lokasi rak belum diisi` bila kosong.
  - `src/app/books/page.tsx`, `src/app/books/copy/[code]/page.tsx`, dan `src/app/loans/page.tsx`: menangani tampilan `shelfLocation` kosong tanpa pemisah `·` menggantung (`Belum ditentukan` pada halaman detail).
  - Dokumen diperbarui: `Arahan/CHECKPOINT.md`, `Arahan/ARCHITECTURE.md`, `Arahan/DESIGN.md`.
- **Status tugas:** Selesai diterapkan; menunggu uji pengguna menambah eksemplar di `/admin` dan lanjut alur pinjam–kembali.
- **Pengujian dan hasil aktual:** `npm run lint` dan `npx tsc --noEmit --incremental false` lulus (kode keluar `0`). Pengguna telah mengonfirmasi penambahan 1 judul buku contoh berhasil setelah perbaikan `saveBook`.
- **Masalah / hal yang belum diuji:** Submit form tambah eksemplar otomatis/lokasi kosong, unduh QR PNG, klik pinjam–kembali terautentikasi, non-admin `STUDENT`, serta uji fisik `NTAG213` / kamera HP belum diuji.
- **Keputusan baru / tautan DECISIONS.md:** Tidak ada.
- **Langkah berikutnya:** Pengguna mencoba **Tambah eksemplar** dengan kolom kode & lokasi dikosongkan, mengunduh/melihat QR, dan menguji alur pinjam–kembali di `/books/copy/[code]`, `/loans`, dan `/admin`.
- **Branch / commit jika ada:** Belum ada `.git` lokal maupun commit/push.

### 17 Desember 2026 — Perbaikan bug tambah buku/eksemplar di `/admin` (`saveBook` & `saveCopy`)

- **Tanggal/waktu dan zona:** 17 Desember 2026, ~19:33 WIB
- **Pelaksana:** Antigravity (menindaklanjuti laporan error dari pengujian langsung pengguna di `/admin`).
- **Tujuan:** Memperbaiki kegagalan `Data buku belum tersimpan. Periksa isian lalu coba lagi.` saat mengirim form tambah judul buku baru di `/admin` serta mencegah bug serupa saat menambah eksemplar baru.
- **Temuan sebelumnya:** Setelah dev server di-restart, `/admin` terbuka normal tanpa `PrismaClientValidationError` (`globalThis.tapinPrisma` telah ter-refresh pasca `prisma generate`), menampilkan `Pinjaman aktif: 0 transaksi` dan `Daftar buku: 0 judul`.
- **Akar masalah:** `text(form, "bookId", 36)` dan `text(form, "copyId", 36)` melempar error jika `form.get(...)` bernilai `null`, padahal form tambah buku dan tambah eksemplar memang tidak mengirim input `bookId`/`copyId`.
- **Perubahan dan lokasi file:**
  - `src/app/admin/actions.ts`: menambahkan helper `optionalText(form, name, max)` yang mengembalikan `""` ketika nilai `null` (tetap memvalidasi tipe string dan batas panjang bila dikirim), lalu memakainya untuk `bookId`, `copyId`, `isbn`, dan `publisher`.
  - `Arahan/CHECKPOINT.md`: mencatat perbaikan dan kondisi pengujian terbaru.
- **Status tugas:** Perbaikan diterapkan; menunggu pengujian ulang submit form tambah buku dan eksemplar oleh pengguna di browser.
- **Pengujian dan hasil aktual:** `npm run lint` dan `npx tsc --noEmit --incremental false` lulus (kode keluar `0`). Submit ulang form di browser nyata belum dijalankan oleh agen.
- **Masalah / hal yang belum diuji:** Uji tambah/ubah/arsip/hapus buku & eksemplar lewat UI `/admin`, tombol `Unduh QR (PNG)`, dan klik pinjam–kembali saat login masih perlu dikonfirmasi pengguna.
- **Keputusan baru / tautan DECISIONS.md:** Tidak ada.
- **Langkah berikutnya:** Pengguna mencoba ulang form **Tambah judul buku** dan **Tambah eksemplar** di `http://localhost:3100/admin`, lalu lanjut uji pinjam–kembali dan QR/NFC.
- **Branch / commit jika ada:** Belum ada `.git` lokal maupun commit/push.

### 17 Desember 2026 — Sistem pinjam–kembali inti, `/loans`, dan panel `Pinjaman aktif` admin

- **Tanggal/waktu dan zona:** 17 Desember 2026, ~10:59 WIB
- **Pelaksana:** Antigravity (atas persetujuan pengguna terhadap durasi 7 hari, pengembalian oleh peminjam/admin, dan penundaan batas kuota).
- **Tujuan:** Mengimplementasikan alur transaksi pinjam–kembali inti yang aman dari race condition beserta halaman `Pinjaman saya` (`/loans`) dan panel `Pinjaman aktif` di `/admin`, lalu memverifikasi lint, TypeScript, transaksi/konkurensi DB, serta tampilan browser tanpa login.
- **Perubahan dan lokasi file:**
  - Kebijakan transaksi & service server:
    - `src/server/loan-policy.ts` (`LOAN_DURATION_DAYS = 7`, `ALLOW_ADMIN_RETURN = true`, `MAX_ACTIVE_LOANS_PER_USER: number | null = null`).
    - `src/server/services/loans.ts` (`borrowCopy` dengan `FOR UPDATE` pada `Profile` & `BookCopy`, validasi NIM, cek kuota opsional bila non-null, `updateMany` bersyarat, tangkap `P2002`; `returnLoan` dengan `FOR UPDATE OF l, c` & cek kewenangan peminjam/admin; `isLoanOverdue` untuk menghindari pemanggilan `Date.now()` langsung saat render RSC; `formatIndonesianDate` zona `Asia/Jakarta`).
  - Server Actions & rute:
    - `src/app/books/copy/[code]/actions.ts` (`borrowBookAction`, `returnBookAction`, `safeReturnPath` allow-list, `revalidateCirculation` ke `/admin`, `/books`, `/books/copy/[code]`, `/loans`, `/dashboard`).
    - `src/app/books/copy/[code]/page.tsx` (banner umpan balik `tx`, aksi kontekstual `Masuk untuk meminjam`, `Lengkapi profil & NIM`, `Pinjam buku`, `Kembalikan buku`, `Proses pengembalian (admin)` + nama/NIM peminjam hanya untuk admin, privasi terjaga untuk tamu/non-peminjam).
    - `src/app/loans/page.tsx` (`Pinjaman saya`: wajib login, daftar pinjaman aktif dengan status terlambat & tombol `Kembalikan`, serta riwayat selesai).
    - `src/app/admin/page.tsx` (menambahkan seksi `Pinjaman aktif`, tombol `Proses kembali` lewat `returnBookAction`, dan pesan status `returned`, `ALREADY_RETURNED`, `FORBIDDEN`, `ERROR`).
    - `src/app/dashboard/page.tsx` (menambahkan kartu `SIRKULASI` / `Pinjaman saya` menuju `/loans`).
    - `src/app/books/page.tsx` (menambahkan tautan `Pinjaman` menuju `/loans` di header nav).
    - `src/app/globals.css` (menambahkan gaya `.catalog-status.is-*`, `.tx-banner*`, `.catalog-action-*`, `.catalog-footer-links`, `.loan-*`, `.admin-loan-list`).
  - Dokumen diperbarui: `Arahan/DECISIONS.md`, `Arahan/CHECKPOINT.md`, `Arahan/ARCHITECTURE.md`, `Arahan/DESIGN.md`, `Arahan/TESTING.md`, `Arahan/PLAN.md`, `README.md`.
- **Status tugas:** Implementasi transaksi pinjam–kembali inti selesai; verifikasi lint, TypeScript, uji konkurensi DB, serta uji browser tanpa login lulus, dan data uji sementara sudah dibersihkan.
- **Pengujian dan hasil aktual:**
  - `npm run lint` dan `npx tsc --noEmit --incremental false`: awalnya menemukan 3 galat `react-hooks/purity` akibat `Date.now()` di komponen server (`admin/page.tsx`, `books/copy/[code]/page.tsx`, `loans/page.tsx`). Setelah dipindahkan ke helper `isLoanOverdue` di `src/server/services/loans.ts`, keduanya lulus (kode keluar `0`).
  - Uji transaksi & konkurensi PostgreSQL Supabase dengan 2 eksemplar uji sementara (`TMP-TX-001` `AVAILABLE`, `TMP-TX-002` `READING_ROOM_ONLY`, ISBN `TEST-TX-000`):
    - Profil terdaftar memiliki NIM (`PROFILE_HAS_NIM=true`; nilai/identitas tidak ditampilkan).
    - `T04` (2 permintaan pinjam paralel): `okCount=1`, `failCount=1`, `failCodes=["ALREADY_BORROWED"]`.
    - `T02` (durasi & state): `T02_DURATION_DAYS=7`, `status="BORROWED"`, `active_loans=1`.
    - Indeks unik parsial `"Loan_one_active_copy"`: blokir insert `ACTIVE` kedua (`23505`).
    - Baca di tempat (`TMP-TX-002`): ditolak (`READING_ROOM_ONLY`).
    - Hapus `BookCopy` yang memiliki riwayat `Loan`: ditolak FK (`23503`).
    - Pengembalian oleh UUID lain (`isAdmin=false`): ditolak (`FORBIDDEN`).
    - `T03` (pengembalian sah oleh peminjam): berhasil, `status="AVAILABLE"`, `loan_status="RETURNED"`, `has_returned_at=true`.
    - Pengembalian ulang: ditolak (`ALREADY_RETURNED`).
  - Uji browser tanpa login di `http://localhost:3100` (0 galat konsol, 0 request gagal):
    - `/loans` redirect ke `/login`.
    - `/books` menampilkan navigasi `Scan NFC/QR`, `Pinjaman`, `Dashboard ↗` dengan CSS rapi dan 2 eksemplar sementara.
    - `/books/copy/TMP-TX-001` menampilkan status `Tersedia`, `Masuk untuk meminjam ↗` menuju `/login?next=%2Fbooks%2Fcopy%2FTMP-TX-001`, dan tanpa data pribadi peminjam.
    - `/books/copy/TMP-TX-002` menampilkan status `Baca di tempat`, pemberitahuan baca di tempat, dan tanpa tombol pinjam/login-pinjam (terverifikasi visual melalui tangkapan layar).
  - Pembersihan DB: `CLEANUP=ok`; hitungan akhir `Book=0`, `BookCopy=0`, `Loan=0`, `Profile=1`, `User=0`.
- **Masalah / hal yang belum diuji:**
  - Klik tombol pinjam–kembali dengan sesi pengguna aktif di browser (`/books/copy/[code]`, `/loans`, serta `Proses kembali` di `/admin`) belum diuji.
  - Submit form CRUD & unduh QR PNG di `/admin` dengan akun admin nyata belum diuji.
  - Penolakan akun non-admin (`STUDENT`) pada `/admin` dan pengembalian lintas pengguna via UI (`T14`) belum diuji karena akun kedua belum tersedia.
  - Pembacaan fisik tag `NTAG213` & kamera QR pada Android/iPhone belum diuji (perlu URL HTTPS publik).
  - `next build --webpack` tidak dijalankan ulang agar tidak mengganggu server dev aktif.
- **Keputusan baru / tautan DECISIONS.md:** Durasi 7 hari dan pengembalian oleh peminjam/admin disepakati; kuota pinjaman aktif ditunda (`MAX_ACTIVE_LOANS_PER_USER = null`). Lihat `Arahan/DECISIONS.md`.
- **Langkah berikutnya:** Uji klik alur pinjam–kembali saat login di browser lokal dengan buku nyata/sementara, siapkan URL HTTPS publik untuk uji fisik `NTAG213`, lalu bangun antrean offline (`SyncRequest` + IndexedDB + `/api/sync`) dan pengingat Telegram.
- **Branch / commit jika ada:** Belum ada `.git` lokal maupun commit/push.

### 17 Desember 2026 — Penyatuan relasi `Loan` → `Profile` & modul `/scan` NFC/QR + generator QR

- **Tanggal/waktu dan zona:** 17 Desember 2026, ~10:26 WIB
- **Pelaksana:** Antigravity (atas arahan pengguna memprioritaskan sistem inti dan NFC agar fungsi utama segera berjalan).
- **Tujuan:** Memindahkan relasi `Loan.userId` dari tabel `User` lama ke `Profile.authUserId` secara aman tanpa reset DB, serta membangun alur pemindaian NFC/QR (`/scan`) dan generator QR/URL tag di `/admin` tanpa mengimplementasikan aturan kuota/durasi pinjam yang belum diputuskan.
- **Perubahan dan lokasi file:**
  - Dependensi baru: `jsqr`, `qrcode`, `@types/qrcode` (`package.json`, `package-lock.json`).
  - Migrasi & skema Prisma: `prisma/schema.prisma` dan `prisma/migrations/20261217032200_link_loan_to_profile/migration.sql` (disertai guard `DO $$ ...` agar batal jika ada baris `Loan` yatim; klien Prisma di-generate ulang).
  - Helper parser bersama: `src/lib/copy-code.ts` (`isValidCopyCode`, `extractCopyCode`, `copyDetailPath`) agar tag NFC NDEF URL/teks, QR Code, dan input manual menghasilkan kode identik.
  - Pemindai mandiri: `src/app/scan/page.tsx` dan `src/components/scan/scanner-client.tsx` (tab `NFC` memakai Web NFC `NDEFReader` dengan pesan fallback untuk iPhone/desktop, tab `Kamera QR` memakai `getUserMedia` + `jsqr`, tab `Kode` menerima kode unik maupun URL tag lengkap).
  - Generator QR & navigasi: memperbarui `src/app/admin/copy-tag-link.tsx` dengan pratinjau QR berbasis `<canvas>` (`qrcode`), tombol `Unduh QR (PNG)`, dan catatan URL HTTPS publik untuk `NTAG213`; menambahkan tautan `/scan` pada `src/app/dashboard/page.tsx` dan `src/app/books/page.tsx`; menambahkan CSS `.scan-*` dan `.admin-qr-*` di `src/app/globals.css`.
  - Dokumen diperbarui: `Arahan/CHECKPOINT.md`, `Arahan/ERD.md`, `Arahan/ARCHITECTURE.md`, `Arahan/DESIGN.md`, `Arahan/TESTING.md`, `README.md`.
- **Status tugas:** Migrasi `Loan` → `Profile`, halaman `/scan`, dan generator QR `/admin` selesai; menunggu keputusan kuota/durasi/pengembalian untuk transaksi pinjam–kembali serta URL HTTPS publik untuk uji fisik `NTAG213`.
- **Pengujian dan hasil aktual:**
  - `npx prisma validate` dan `npx prisma generate`: lulus.
  - `npx prisma migrate deploy` (di luar sandbox): migrasi `20261217032200_link_loan_to_profile` berhasil diterapkan.
  - Verifikasi Supabase read-only: `Loan_userId_fkey` mengarah ke `Profile(authUserId)`; hitungan data tetap `Book=0`, `BookCopy=0`, `Loan=0`, `Profile=1`, `User=0`.
  - `npm run lint` dan `npx tsc --noEmit --incremental false`: lulus (kode keluar `0`).
  - Uji browser di `http://localhost:3100/scan` (tanpa login, 0 galat konsol): tab `NFC` menampilkan fallback iPhone/Android & tombol `Buka kamera QR`; tab `Kamera QR` menampilkan placeholder kamera & `Aktifkan kamera`; tab `Kode` menolak `invalid code!!` dengan pesan galat, lalu mengekstrak `BK-TEST-99` dari `https://tapin.example/books/copy/BK-TEST-99` dan mengarahkan ke `/books/copy/BK-TEST-99` (`Buku tidak ditemukan.`); header `/books` menampilkan `Scan NFC/QR` di samping `Dashboard ↗`.
- **Masalah / hal yang belum diuji:**
  - Pembacaan fisik tag `NTAG213` lewat Chrome Android (Web NFC) maupun tap native iPhone/Android belum diuji (memerlukan URL HTTPS publik, bukan `localhost`).
  - Pembacaan QR langsung lewat kamera perangkat nyata (dan kasus izin kamera ditolak) belum diuji.
  - Pratinjau & unduh QR PNG di `/admin` (`CopyTagLink`) belum diuji lewat login admin nyata di browser.
  - `next build --webpack` tidak dijalankan ulang agar tidak mengganggu server dev aktif.
- **Keputusan baru / tautan DECISIONS.md:** Tidak ada; aturan jumlah pinjam, durasi hari pinjam, dan kebijakan pengembalian masih terbuka dan belum di-hardcode.
- **Langkah berikutnya:** Konfirmasi 3 aturan pinjam (batas aktif, durasi hari, kebijakan pengembalian) agar transaksi pinjam–kembali dan halaman `Pinjaman saya` dapat langsung dibuat; siapkan URL HTTPS (mis. deployment atau tunnel sementara) untuk uji fisik `NTAG213` di Android & iPhone.
- **Branch / commit jika ada:** Belum ada `.git` lokal maupun commit/push.

### 17 Desember 2026 — Perapihan admin/dashboard & uji katalog dengan buku sementara

- **Tanggal/waktu dan zona:** 17 Desember 2026, ~10:10 WIB
- **Pelaksana:** Antigravity (atas persetujuan pengguna untuk 4 perapihan kecil dan 1 buku uji sementara yang dibersihkan kembali).
- **Tujuan:** Memeriksa kondisi kode aktual, memastikan CSS katalog/detail tampil normal di browser, merapikan temuan kecil pada `/dashboard` dan `/admin`, serta menguji alur tampilan katalog/arsip dan constraint database secara aman.
- **Perubahan dan lokasi file:**
  - `src/app/dashboard/page.tsx`: mengubah label kartu `Katalog buku` dari `SEGERA HADIR` menjadi `KOLEKSI`.
  - `src/app/admin/actions.ts`: menambahkan `revalidatePath("/books")` dan `revalidatePath("/books/copy/[code]", "page")` di `finish()` (mengikuti panduan Next.js 16 `revalidatePath.md`).
  - `src/app/admin/confirm-delete.tsx` & `src/app/admin/page.tsx`: menambahkan komponen `DeleteCopy` dengan konfirmasi `window.confirm`.
  - `src/app/admin/copy-tag-link.tsx` & `src/app/globals.css`: menambahkan tautan `Lihat halaman eksemplar ↗` dan tombol `Salin URL tag` (dengan catatan gunakan HTTPS publik saat menulis tag `NTAG213` jika dibuka di `localhost`; disembunyikan bila judul diarsipkan).
  - `src/server/access.ts` & `src/app/admin/page.tsx`: menambahkan helper `getProfileByAuthUser` agar `/admin` tidak memanggil `supabase.auth.getUser()` dua kali.
  - Dokumen yang diperbarui: `Arahan/CHECKPOINT.md`, `Arahan/ARCHITECTURE.md`, `Arahan/DESIGN.md`, `README.md`, `Arahan/PLAN.md`, `Arahan/TESTING.md`.
- **Status tugas:** Perapihan selesai; pengujian katalog/constraint/arsip dengan data sementara selesai dan data uji telah dihapus kembali.
- **Pengujian dan hasil aktual:**
  - `npm run lint` dan `npx tsc --noEmit --incremental false`: lulus (kode keluar `0`) sebelum dan sesudah edit.
  - Pemeriksaan DB read-only awal: `Book=0`, `BookCopy=0`, `Loan=0`, `Profile=1` (`ADMIN:1`), `User=0`.
  - Verifikasi browser di `http://localhost:3100` (tanpa login): `/books` (kosong, CSS termuat rapi), `/books?q=basisdata` (`Buku tidak ditemukan`), `/books/copy/KODE_TES_404` (`Buku tidak ditemukan.`), `/dashboard` dan `/admin` keduanya redirect ke `/login`.
  - Uji buku sementara (`TMP-TEST-001`, ISBN `TEST-ONLY-000`): tampil rapi di `/books`, cocok pada `/books?q=Sementara`, dan detail lengkap tampil rapi di `/books/copy/TMP-TEST-001` (CSS & tipografi terverifikasi lewat tangkapan layar). Catatan: saat transisi klien ke `/books/copy/TMP-TEST-001`, HUD mencatat satu request RSC dibatalkan (`net::ERR_ABORTED`) namun halaman tetap memuat normal.
  - Uji constraint database: duplikat `copyCode` ditolak (`23505`), hapus `Book` saat masih memiliki `BookCopy` ditolak (`23503`).
  - Uji arsip: setelah `isArchived = true`, `/books` kembali menampilkan `Katalog masih kosong` dan `/books/copy/TMP-TEST-001` menampilkan `Buku tidak ditemukan.` (0 galat konsol/jaringan).
  - Pembersihan: `deletedCopies=1`, `deletedBooks=1`; hitungan akhir `Book=0`, `BookCopy=0`, `Loan=0`, `Profile=1`, `User=0`.
- **Masalah / hal yang belum diuji:**
  - Submit form CRUD langsung lewat UI `/admin` dengan akun admin nyata (termasuk tombol `Salin URL tag` dan `DeleteCopy` di browser) belum diuji karena browser uji tidak login ke akun admin pengguna.
  - Penolakan akun non-admin (`STUDENT` / akun tanpa profil) pada `/admin` dan Server Actions (`T14`) belum diuji karena akun kedua belum tersedia.
  - Proteksi riwayat `Loan` (`archive_blocked`, `copy_blocked`, `delete_blocked`) belum diuji karena `Loan=0` dan relasi `Profile`–`Loan` belum disatukan.
  - `next build --webpack` tidak dijalankan ulang agar tidak mengganggu server dev aktif pengguna.
  - Uji NFC `NTAG213` di Android & iPhone menunggu URL HTTPS yang bisa diakses ponsel.
- **Keputusan baru / tautan DECISIONS.md:** Tidak ada; aturan jumlah/durasi pinjam & pengembalian tetap terbuka.
- **Langkah berikutnya:** Uji login admin di `http://localhost:3100/admin` (coba tombol `Salin URL tag` & `DeleteCopy` saat sampel buku tersedia), siapkan 1 akun kedua non-admin untuk uji `T14`, dan putuskan aturan jumlah/durasi pinjam sebelum penyatuan relasi `Profile`–`Loan`.
- **Branch / commit jika ada:** Belum ada `.git` lokal maupun commit/push.

### 17 Desember 2026 — Sinkronisasi ringkasan dan tugas

- Memperbarui ringkasan checkpoint, daftar tugas dan README sesuai dashboard admin, katalog, hasil tes dan perbaikan CSS yang sudah dicatat sebelumnya.
- Memeriksa file rute admin dan buku. Tidak ada perubahan kode aplikasi atau database, dan tidak menjalankan pengujian tambahan dalam sesi dokumentasi ini.
- CRUD dengan akun nyata/non-admin, tampilan visual setelah perbaikan CSS, dan transaksi masih perlu diuji. Tidak menganggap aturan pinjam yang belum disetujui sebagai keputusan.


### 17 Desember 2026 — CSS katalog tidak termuat

- Pengguna melaporkan katalog tampil tanpa tata letak. Pemeriksaan menemukan CSS yang dikirim server belum memuat .catalog-page, meskipun aturan ada di sumber.
- Memicu pemuatan ulang globals.css; setelahnya server mengirim aturan .catalog-page dan .admin-page. Tampilan aktual di browser pengguna masih perlu dikonfirmasi.
### 17 Desember 2026 — Katalog dan detail buku

- Menambahkan /books untuk menampilkan judul aktif, pencarian judul/penulis dan status eksemplar; /books/copy/[code] menampilkan detail eksemplar melalui URL yang dapat digunakan NFC/QR nanti. Dashboard memiliki tautan katalog.
- Katalog dapat dibuka tanpa login sesuai keputusan; buku diarsipkan tidak ditampilkan, identitas peminjam tidak disajikan, dan peminjaman masih ditandai belum tersedia. Katalog tetap kosong sampai admin mengisi.
- npm run lint dan next build --webpack berhasil. /books menampilkan keadaan kosong, pencarian tanpa hasil dan kode eksemplar tidak dikenal menampilkan pesan yang sesuai melalui server lokal. Respons fallback detail yang tidak ditemukan ter-stream dengan HTTP 200; status 404 bukan jaminan setelah streaming dimulai. Tampilan dengan buku nyata dan alur login/scan belum diuji. Tidak ada migrasi, data buku, tag NFC/QR, atau transaksi dibuat.
### 17 Desember 2026 — Dashboard admin

- Menambahkan /admin dan server actions untuk judul buku dan eksemplar; tautan pengelola di dashboard tampil untuk akun admin. Setiap tindakan memeriksa peran di server.
- Judul dapat ditambah, diubah, diarsipkan, diaktifkan lagi, dan dihapus jika tidak memiliki eksemplar dengan konfirmasi. Eksemplar dapat ditambah/diubah; hanya eksemplar tanpa riwayat dapat dihapus. Eksemplar berstatus dipinjam dan judul dengan pinjaman aktif dibatasi.
- Katalog dibiarkan kosong; data, skema database dan aturan peminjaman tidak diubah. npm run lint, npx tsc --noEmit --incremental false, dan next build --webpack berhasil setelah perubahan terakhir. TypeScript sempat gagal ketika dijalankan bersamaan dengan build karena file .next berubah; berhasil saat dijalankan ulang setelah build selesai. Permintaan /admin tanpa sesi menghasilkan redirect Next.js ke login dan tidak menampilkan formulir. Akses admin nyata, akun non-admin, operasi CRUD dan proteksi riwayat belum diuji end-to-end; belum ada data buku yang ditambahkan.
### 17 Desember 2026 — Admin pertama

- Pengguna menyetujui akun yang dipakai untuk login dan mengisi profil sebagai admin pertama.
- Pemeriksaan database sebelum perubahan menunjukkan satu profil dan nol admin. Peran satu-satunya profil dengan NIM diubah dari STUDENT ke ADMIN melalui transaksi terkunci; pemeriksaan setelahnya menunjukkan satu profil dan satu admin. Identitas dan kredensial tidak ditampilkan.
- Helper getAdmin sudah membaca peran Profile di server; dashboard admin dan CRUD belum dibuat atau diuji. Aturan kuota, durasi dan pengembalian masih terbuka.
- DECISIONS.md diperbarui. Tidak ada reset database, perubahan source code, commit atau push.


### 12 Desember 2026 — Peninjauan awal dan keputusan admin

- Memeriksa instruksi dan file proyek; .git lokal tidak ada. Server pengembangan berjalan di localhost:3100.
- Landing dan /login merespons HTTP 200. Respons /profile dan /dashboard tanpa sesi memuat redirect Next.js ke login. Pemeriksaan visual otomatis gagal karena alat browser tidak dapat diinisialisasi; pengguna menilai landing terbaru sudah lumayan. Alur login Google dan profil dengan sesi aktif belum diverifikasi pada sesi ini.
- npm run lint dan npx tsc --noEmit --incremental false berhasil. Build tidak dijalankan agar tidak mengganggu server dev. Database tidak diubah.
- Pengguna memilih penetapan admin pertama secara manual oleh pengelola, tetapi akun dan prosedur teknis belum diputuskan. Kuota, durasi, pengembalian, Telegram dan deployment masih terbuka; jangan mengimplementasikan keputusan ini sebelum konfirmasi lanjutan.
- Catatan: pernyataan lama di DECISIONS.md bahwa Supabase/Google OAuth belum dibuat telah diperbarui sesuai bukti saat ini.


Salin template berikut pada awal setiap pembaruan, terbaru di atas:

```text
Tanggal/waktu dan zona:
Pelaksana:
Tujuan:
Perubahan dan lokasi file:
Status tugas:
Pengujian dan hasil aktual:
Masalah / hal yang belum diuji:
Keputusan baru / tautan DECISIONS.md:
Langkah berikutnya:
Branch / commit jika ada:
```

### 12 Desember 2026, 12:09 WIB — Sinkronisasi ringkasan checkpoint & dokumen arahan

- **Tanggal/waktu dan zona:** 12 Desember 2026, 12:09 WIB
- **Pelaksana:** Antigravity (atas permintaan pengguna meninjau progres dan menyelaraskan checkpoint serta dokumen lain).
- **Tujuan:** Menyelaraskan bagian ringkasan atas dan papan status di `Arahan/CHECKPOINT.md`, serta memperbarui `README.md`, `Arahan/DESIGN.md`, `Arahan/ARCHITECTURE.md`, dan `Arahan/ERD.md` agar sesuai dengan kondisi kode aktual.
- **Perubahan dan lokasi file:**
  - `Arahan/CHECKPOINT.md`: memperbarui bagian status atas, daftar `Yang sudah tersedia`, `Tugas berikutnya`, dan `Papan status fitur`.
  - `README.md`: memperbarui struktur folder proyek, bagian `Status`, dan bagian `Supabase`.
  - `Arahan/DESIGN.md`: menyelaraskan catatan penyempurnaan landing page (wordmark footer utuh, badge simulasi, dan teks netral).
  - `Arahan/ARCHITECTURE.md`: menambahkan ringkasan kondisi implementasi arsitektur saat ini (`src/proxy.ts`, `@supabase/ssr`, `gsap`, `framer-motion`).
  - `Arahan/ERD.md`: memperbarui catatan jumlah migrasi yang sudah diterapkan (`4` migrasi termasuk `Profile`).
- **Status tugas:** Dokumentasi disinkronkan; tidak ada perubahan pada source code aplikasi atau database.
- **Pengujian dan hasil aktual:** `npm run lint` dan `npx tsc --noEmit --incremental false` lulus pada 12 Desember 2026 (kode keluar `0`). `next build --webpack` tidak dijalankan ulang dalam sesi ini (terakhir lulus 11 Desember sebelum edit footer).
- **Masalah / hal yang belum diuji:** Peninjauan visual terbaru di browser pengguna serta pengujian end-to-end login/OAuth Google masih diperlukan; `.git` lokal belum diinisialisasi.
- **Keputusan baru / tautan DECISIONS.md:** Belum ada keputusan baru; aturan bisnis kuota, durasi, pengembalian, Telegram, dan deployment masih terbuka.
- **Langkah berikutnya:** Konfirmasi tampilan landing page, putuskan aturan bisnis di `DECISIONS.md` (termasuk mekanisme `ADMIN`), lalu lanjutkan penyatuan relasi `Profile`–`Loan` dan fitur CRUD katalog/sirkulasi.
- **Branch / commit jika ada:** Belum ada `.git` lokal maupun commit/push.

### 11 Desember 2026, 20:35 WIB — Perapihan wordmark footer tapin. & kehalusan scroll

- **Tanggal/waktu dan zona:** 11 Desember 2026, 20:35 WIB
- **Pelaksana:** Antigravity (menindaklanjuti tangkapan layar kedua dari pengguna).
- **Tujuan:** Menghilangkan efek terpotong pada huruf bertangkai bawah (`p`) dan pudar sebagian di `.tp-foot-word` yang membuatnya tampak tertahan, serta mempercepat jarak scroll pin `WorkflowCanvas`.
- **Perubahan dan lokasi file:**
  - `src/styles/landing.css`: menghapus mask gradien bawah pada `.tp-foot-word`, mengatur `line-height: 1.06` dan padding bawah `26px` agar kata `tapin.` tampil utuh dan bersih di atas garis footer.
  - `src/components/landing/tapin-landing.tsx`: mengganti animasi scrub `[data-foot-word]` menjadi animasi masuk `once: true` (`expo.out`) saat mencapai footer, serta mempercepat pembukaan `clipPath` `.tp-cta-vista` ke `top 58%`.
  - `src/components/landing/workflow-canvas.tsx`: menyesuaikan jarak scroll pin menjadi `0.54` per langkah.
- **Status tugas:** Selesai diterapkan; lint dan TypeScript lulus setelah edit terakhir.
- **Pengujian dan hasil aktual:** `npm run lint` dan `npx tsc --noEmit --incremental false` lulus (kode keluar `0`). `next build --webpack` tidak dijalankan ulang pada penyesuaian ini agar tidak mengganggu server dev.
- **Masalah / hal yang belum diuji:** Peninjauan visual langsung di browser pengguna.
- **Keputusan baru / tautan DECISIONS.md:** Tidak ada.
- **Langkah berikutnya:** Muat ulang `http://localhost:3100` dan periksa tampilan penuh wordmark footer serta kelancaran scroll.
- **Branch / commit jika ada:** Belum ada commit/push.

### 11 Desember 2026, 20:18 WIB — Pembaruan label mode simulasi pada pratinjau alur

- **Tanggal/waktu dan zona:** 11 Desember 2026, 20:18 WIB
- **Pelaksana:** Antigravity (menindaklanjuti masukan pengguna).
- **Tujuan:** Menghilangkan teks `BELUM TERHUBUNG KE DB` pada kartu pratinjau `WorkflowCanvas` karena database PostgreSQL Supabase sudah terhubung, sambil tetap menjaga kejelasan bahwa tombol interaktif di landing page memakai data contoh simulasi.
- **Perubahan dan lokasi file:** `src/components/landing/workflow-canvas.tsx` (mengubah badge menjadi `PRATINJAU ALUR TAPIN` · `MODE SIMULASI · DATA CONTOH`).
- **Status tugas:** Selesai diterapkan; lint dan TypeScript lulus setelah edit terakhir.
- **Pengujian dan hasil aktual:** `npm run lint` dan `npx tsc --noEmit --incremental false` lulus (kode keluar `0`). `next build --webpack` tidak dijalankan ulang pada edit label ini.
- **Masalah / hal yang belum diuji:** Peninjauan visual di browser pengguna.
- **Keputusan baru / tautan DECISIONS.md:** Tidak ada.
- **Langkah berikutnya:** Muat ulang `http://localhost:3100` dan lanjutkan ke tahap berikutnya sesuai arahan pengguna.
- **Branch / commit jika ada:** Belum ada commit/push.

### 11 Desember 2026, 20:15 WIB — Penyesuaian salinan teks footer & contoh rak landing page

- **Tanggal/waktu dan zona:** 11 Desember 2026, 20:15 WIB
- **Pelaksana:** Antigravity (atas permintaan pengguna).
- **Tujuan:** Menghapus penyebutan Teknik Informatika, ITERA, dan penamaan program studi/jurusan pada tampilan landing page agar lebih netral untuk produk TapIn.
- **Perubahan dan lokasi file:**
  - `src/components/landing/tapin-landing-data.ts`: memperbarui label kolom footer dan menyelaraskan contoh kode buku (`BK-2026-*`) serta lokasi rak (`Rak A-12`, `Rak A-04`, `DI RAK PERPUSTAKAAN · LT. 2`).
  - `src/components/landing/workflow-canvas.tsx`: menyelaraskan kode buku awal antrean (`BK-2026-001`).
  - `src/components/landing/closing-sections.tsx`: mengganti baris keterangan bawah footer menjadi deskripsi netral sistem perpustakaan mandiri.
- **Status tugas:** Selesai diterapkan; verifikasi teks, lint, dan TypeScript lulus setelah edit terakhir.
- **Pengujian dan hasil aktual:** Pencarian teks (`ITERA|Teknik Informatika|Sumatera|Tugas Besar`) di `src/` menghasilkan `0` temuan (`Remaining hits: 0`); `npm run lint` dan `npx tsc --noEmit --incremental false` lulus (kode keluar `0`). `next build --webpack` tidak dijalankan ulang pada edit teks ini.
- **Masalah / hal yang belum diuji:** Peninjauan visual di browser pengguna.
- **Keputusan baru / tautan DECISIONS.md:** Tidak ada.
- **Langkah berikutnya:** Tinjau ulang tampilan di `http://localhost:3100`, lalu lanjutkan ke penyelarasan skema `Profile`–`Loan` dan fitur inti.
- **Branch / commit jika ada:** Belum ada commit/push.

### 11 Desember 2026, 20:02 WIB — Perbaikan wordmark footer & sinkronisasi ScrollTrigger

- **Tanggal/waktu dan zona:** 11 Desember 2026, 20:02 WIB
- **Pelaksana:** Antigravity (menindaklanjuti tangkapan layar pengguna).
- **Tujuan:** Memperbaiki tampilan wordmark footer `tapin.` yang terpotong di bagian bawah serta menyelaraskan prioritas refresh `ScrollTrigger` setelah bagian `WorkflowCanvas` yang di-pin agar animasi bagian bawah tidak tertahan saat di-scroll.
- **Perubahan dan lokasi file:**
  - `src/components/landing/closing-sections.tsx` & `src/styles/landing.css`: memisahkan kelas `.tp-foot-word-text` dan `.tp-foot-dot` agar tanda titik tetap terlihat, menyesuaikan tinggi/masking wordmark footer, serta membuat `.tp-canvas-pin` / `.tp-canvas-vista` adaptif terhadap tinggi layar.
  - `src/components/landing/workflow-canvas.tsx` & `src/components/landing/tapin-landing.tsx`: menambahkan `refreshPriority`, `invalidateOnRefresh`, `ScrollTrigger.sort()`, serta memperbaiki rentang `start`/`end` animasi `[data-foot-word]` dan `.tp-cta-vista`.
- **Status tugas:** Perbaikan diterapkan; lint dan TypeScript lulus setelah edit terakhir.
- **Pengujian dan hasil aktual:** `npm run lint` dan `npx tsc --noEmit --incremental false` lulus (kode keluar `0`). `next build --webpack` tidak dijalankan ulang pada perbaikan ini agar tidak mengganggu server dev yang sedang dibuka pengguna.
- **Masalah / hal yang belum diuji:** Peninjauan langsung animasi scroll dan tampilan footer di browser pengguna.
- **Keputusan baru / tautan DECISIONS.md:** Tidak ada.
- **Langkah berikutnya:** Muat ulang `http://localhost:3100` di browser untuk memverifikasi animasi scroll dan wordmark footer `tapin.`.
- **Branch / commit jika ada:** Belum ada commit/push.

### 11 Desember 2026, 19:56 WIB — Penyempurnaan landing page TapIn berbasis Cairn Agents Landing

- **Tanggal/waktu dan zona:** 11 Desember 2026, 19:56 WIB
- **Pelaksana:** Antigravity (atas arahan pengguna).
- **Tujuan:** Menyempurnakan landing page `/` agar mengikuti ritme, interaktivitas, dan kualitas visual referensi *Cairn Agents Landing* (`ai-voice-agent-landing-page-v1.zip` / 21st.dev) dengan identitas hijau-krem TapIn dan tetap jujur terhadap status pengembangan aktual.
- **Perubahan dan lokasi file:**
  - Memasang `gsap` (`package.json`, `package-lock.json`).
  - Menambahkan dua gambar perpustakaan lokal buatan built-in `image-generator`: `public/images/tapin-library-shelves.jpg` dan `public/images/tapin-library-evening.jpg` (melengkapi `public/images/tapin-library-hero.png`).
  - Membuat stylesheet landing page terisolasi di `src/styles/landing.css` serta membersihkan aturan landing page lama di `src/app/globals.css` (gaya `/dashboard` dan `/login` tetap dipertahankan).
  - Membuat komponen modular di `src/components/landing/`: `tapin-landing-data.ts`, `primitives.tsx`, `hero-section.tsx`, `workflow-canvas.tsx`, `closing-sections.tsx`, `tapin-landing.tsx`, `auth-buttons.tsx`, dan `auth-slot.tsx`.
  - Memperbarui `src/app/page.tsx` dengan `<Suspense>` + `connection()` pada `AuthSlot` untuk status login di navbar, hero, dan CTA penutup.
  - Memperbarui `Arahan/DESIGN.md` terkait adaptasi lengkap landing page dan aset gambar baru.
- **Status tugas:** Implementasi landing page dan build produksi selesai; menunggu peninjauan visual dan interaksi di browser pengguna.
- **Pengujian dan hasil aktual:**
  - `npm run lint`: lulus (kode keluar `0`).
  - `npx tsc --noEmit --incremental false`: lulus (kode keluar `0`).
  - `npx next build --webpack`: gagal sementara pada percobaan sandbox akibat `EPERM` `mkdir` di `.next`, lalu lulus ketika dijalankan di luar sandbox (kode keluar `0`; rute `/`, `/_not-found`, `/auth/callback`, `/dashboard`, `/login`, `/profile` terbangun dengan `◐ /` Partial Prerender).
  - Pemeriksaan `.next/server/app/index.html`: terverifikasi berisi kelas `.tp-root`, judul `Cerita berikutnya`, panel `Pratinjau Alur TapIn`, dan tanpa `__next_error__`.
- **Masalah / hal yang belum diuji:** Pengujian HTTP live server di sandbox sempat menggantung lalu dihentikan; tampilan visual, animasi GSAP/ScrollTrigger, responsivitas mobile/desktop, serta interaksi tombol auth di browser nyata masih perlu ditinjau pengguna via `npm run dev`.
- **Keputusan baru / tautan DECISIONS.md:** Tidak ada perubahan keputusan bisnis; seluruh simulasi di landing page ditandai jelas sebagai pratinjau konsep/prototipe.
- **Langkah berikutnya:** Tinjau landing page di `http://localhost:3100` (`npm run dev`), lalu lanjutkan penyelarasan relasi `Profile` ke `Loan`, hak akses `ADMIN`, serta CRUD katalog/eksemplar.
- **Branch / commit jika ada:** Belum diinisialisasi Git (`.git` belum ada); belum ada commit atau push.

### Penghapusan konfigurasi Docker Compose

- Atas permintaan pengguna, compose.yaml dihapus karena database utama menggunakan Supabase. README diperbarui.
- Volume dan data Docker lokal tidak dihapus. File .env tetap dipertahankan. Untuk menggunakan PostgreSQL Docker lagi, konfigurasi Compose perlu dibuat ulang.
### Pemisahan landing page dan halaman setelah login

- Landing page tetap di /. Menambahkan /dashboard yang memeriksa sesi Supabase di server dan menampilkan akses profil serta keluar; katalog dan peminjaman ditandai belum tersedia.
- Login email dan callback OAuth diarahkan ke /dashboard secara default; tujuan halaman eksemplar yang valid tetap dipertahankan. Pengguna tanpa sesi diarahkan ke login.
- npm run lint dan next build --webpack berhasil. Respons /dashboard tanpa sesi memuat redirect ke /login; alur dengan akun pengguna dan tampilan visual masih perlu dikonfirmasi.
### Serah terima Antigravity — kondisi terbaru

- Pengguna ingin melanjutkan di Antigravity. Baca AGENTS.md, CHECKPOINT.md, DESIGN.md dan dokumen relevan; periksa keadaan aktual sebelum perubahan. Perbarui checkpoint dan arahan terkait setiap kali ada perubahan.
- Landing page / mengadaptasi referensi Cairn Agents Landing dari ZIP di Downloads, dengan palet hijau-krem dan gambar hero buatan imagegen. Halaman /dashboard terpisah setelah login. Desain bisa ditinjau ulang bersama pengguna.
- Halaman /login baru diadaptasi dari komponen kartu yang diberikan pengguna. Google dan email/password dipertahankan; Apple dan Twitter tidak ditampilkan. Lint dan TypeScript terakhir berhasil; alur login/daftar nyata dan tampilan visual terbaru belum diuji menyeluruh.
- PostgreSQL Supabase terhubung; .env berisi rahasia dan tidak boleh ditampilkan atau dikirim ke repository. RLS tabel aplikasi aktif; hak akses admin dan model profil harus diperiksa pada server. Jangan reset atau mengubah data tanpa pemeriksaan.
- Pengguna sudah mengisi satu profil. Dashboard admin dan CRUD buku/eksemplar, fitur pinjam, NFC/QR, offline dan pengingat belum selesai; katalog harus kosong sampai admin mengisinya. Model User/Session lama belum disatukan dengan Profile Supabase.
- Pengguna belum meminta commit/push. Jangan melakukannya tanpa instruksi. Jangan menganggap fitur rencana sudah berjalan.
### Desain kartu login

- Mengadaptasi referensi komponen login dari teks pengguna: kartu membulat, input/tombol berbentuk pil, ikon dan animasi ringan dengan dukungan reduced motion. Komponen wrapper berada di src/components/ui/login-card.tsx.
- Mempertahankan Supabase email/password, pendaftaran, Google dan tujuan login; Apple dan Twitter tidak ditambahkan. Dependencies framer-motion dan lucide-react dipasang. Shadcn CLI tidak digunakan; folder ui adalah konvensi komponen bersama, bukan persyaratan Next.js.
- npm run lint dan npx tsc --noEmit berhasil; /login merespons HTTP 200 dan kartu serta CSS baru terdeteksi. Login end-to-end dan tampilan visual perlu dikonfirmasi di browser pengguna.
### Referensi Cairn Agents Landing

- Mengadaptasi referensi ai-voice-agent-landing-page-v1.zip untuk landing page TapIn: navigasi ringkas, judul serif terpusat, jendela visual besar, kartu informasi mengambang, dan bagian cara kerja. Warna hijau-krem, login serta dashboard tetap dipertahankan.
- Gambar hero dibuat menggunakan imagegen dan disimpan sebagai public/images/tapin-library-hero.png. Sumber referensi: Cairn Agents Landing oleh Kedhareswer Naidu, lisensi MIT menurut README ZIP; adaptasi tidak mengimpor komponen atau dependensi GSAP.
- Scan dan peminjaman belum dibuat. npm run lint dan npx tsc --noEmit berhasil; halaman dan gambar merespons HTTP 200, dan CSS baru terdeteksi. Build tidak dijalankan ulang agar tidak mengganggu server dev; visual dan alur akun perlu dikonfirmasi pengguna.
### Penyempurnaan landing page editorial

- Menyesuaikan komposisi landing page berdasarkan masukan pengguna: judul lebih kuat, ruang hero lebih terukur, dan bagian pengenalan berukuran besar yang menjelaskan layanan. Palet hijau-krem tetap dipertahankan.
- Tidak mengubah autentikasi atau menambahkan fitur peminjaman; alur dan status pengembangan tetap dijelaskan. Lint berhasil; HTML dan CSS editorial tersedia melalui HTTP 200 setelah stylesheet dimuat ulang. Tampilan visual perlu dikonfirmasi pengguna; build tidak dijalankan ulang.
### Design tokens TapIn

- Mengadaptasi tiga format referensi ke src/styles/tokens.json, variables.css dan theme.css memakai palet TapIn hijau-krem. globals.css mengimpor variabel dan tema Tailwind; sebagian warna, font dan bayangan landing page memakai token.
- tokens.json dan variables.css perlu diperbarui bersama jika nilai token berubah; belum ada generator otomatis. Sofia tidak disertakan; gunakan fallback yang tersedia.
- npm run lint berhasil; tokens.json valid dan respons HTTP 200 mengirim variabel TapIn dalam CSS. Tampilan visual masih perlu dikonfirmasi pengguna. Dashboard, login dan profil belum seluruhnya diubah ke token.
### Warna TapIn hijau dan krem

- Sesuai permintaan pengguna, palet uji coba landing page diubah dari ungu/putih menjadi hijau dan krem, sambil mempertahankan komposisi sans-serif dan bentuk membulat yang diadaptasi dari referensi.
- Tidak mengubah halaman setelah login, database, atau alur autentikasi. Lint berhasil dan respons lokal HTTP 200 mengirim CSS hijau-krem; tampilan visual perlu dikonfirmasi pengguna. Build tidak dijalankan ulang untuk perubahan warna.
### Perbaikan CSS landing page

- Pengguna melaporkan landing page tampil tanpa desain. Pemeriksaan menemukan server mengirim stylesheet lama yang belum memuat aturan .ref-landing meskipun aturan tersebut ada pada sumber.
- Stylesheet dipicu untuk dimuat ulang; pemeriksaan HTTP sesudahnya menemukan aturan .ref-landing pada CSS yang dikirim. Hasil visual di browser pengguna masih menunggu konfirmasi.
### Uji gaya referensi pada landing page

- Menerapkan adaptasi awal referensi Hims pada landing page: kanvas putih, judul sans-serif dengan aksen ungu, navigasi/tombol pil dan kartu membulat. Halaman login, dashboard dan profil tidak didesain ulang.
- Akun, navigasi dan alur menuju dashboard dipertahankan; konten menandai scan/peminjaman belum tersedia. Desain masih uji coba dan menunggu masukan pengguna.
- npm run lint dan next build --webpack berhasil. Landing page merespons HTTP 200 dan tautan dashboard ada di HTML. Tampilan visual dan alur login nyata masih perlu ditinjau di browser.
### Referensi desain Hims App

- Menambahkan ringkasan referensi Refero Hims App dan DESIGN.md di Downloads ke Arahan/DESIGN.md beserta arahan adaptasi untuk TapIn.
- Aksen warna dan desain akhir belum diputuskan; belum ada perubahan kode atau tampilan aplikasi. Referensi dibaca dan ringkasannya dicatat, bukan dianggap sebagai merek resmi TapIn.
### Landing page TapIn

- Memperbarui halaman utama dan CSS menjadi landing page responsif dengan navigasi, ilustrasi buku berbasis CSS, gambaran layanan dan cara kerja. Akses login, profil dan keluar tetap menggunakan sesi Supabase.
- Katalog, pemindaian dan peminjaman masih belum tersedia dan ditandai sebagai fitur dalam pengembangan. Tidak ada data contoh ditambahkan.
- Pemeriksaan npm run lint dan next build --webpack berhasil; respons halaman lokal HTTP 200. Pemeriksaan visual otomatis tidak tersedia karena alat browser gagal diinisialisasi; perlu ditinjau oleh pengguna pada desktop dan ponsel.
### Pengujian pengisian profil

- Pengguna melaporkan telah mengisi profil. Pemeriksaan read-only menemukan satu profil dengan NIM tersimpan; identitas dan nilai NIM tidak ditampilkan. Verifikasi kepemilikan NIM ke institusi belum ada.
- Selanjutnya: rancang pemberian admin yang aman dan buat dashboard CRUD tanpa mengisi katalog secara otomatis.
### Profil Supabase dan dasar admin

- Menambahkan model Profile terhubung ke auth.users dengan peran default STUDENT, NIM unik dan RLS tanpa kebijakan publik; migrasi berhasil pada Supabase. Skema User/Session lama tetap dipertahankan dan belum dihubungkan ke peminjaman.
- Menambahkan /profile untuk menyimpan nama dan NIM serta helper server getAdmin yang memeriksa Supabase getUser dan peran database. Pengguna tidak dapat memilih peran lewat form. npm run lint dan next build --webpack berhasil; permintaan /profile tanpa sesi menunjukkan redirect Next.js. Penyimpanan dengan akun nyata, RLS lintas akun, dashboard/CRUD, pemberian hak admin dan validasi NIM ke institusi belum diuji atau belum dibuat.
### Status terakhir: lanjutan profil dan admin

- Pengguna melaporkan beranda aman setelah perbaikan prerender; sesi Google belum diuji independen.
- Supabase terhubung, RLS aktif; login Google dan email disiapkan. Apple disembunyikan sementara.
- Katalog harus mulai kosong. Profil mahasiswa, otorisasi admin, CRUD, dan fitur sirkulasi belum selesai. Tinjau skema User/Session lama sebelum integrasi Supabase Auth; jangan reset database atau membagikan .env.
- Langkah berikutnya: verifikasi alur autentikasi, rancang profil dan kontrol hak admin, kemudian CRUD buku dan eksemplar. Jangan push/commit tanpa instruksi.
### Perbaikan prerender status login

- Laporan pengguna: Next.js menampilkan error Date.now saat prerender beranda setelah login. Komponen Account sekarang menunggu connection() di dalam Suspense sebelum memeriksa sesi.
- Pemeriksaan npm run lint dan next build --webpack berhasil; respons beranda tanpa sesi HTTP 200 tanpa pesan error prerender. Pengujian dengan sesi login pengguna masih perlu dikonfirmasi.
### Hapus pilihan Apple sementara

- Sesuai permintaan pengguna, tombol Apple dihapus dari halaman login; Google dan email/password tetap tersedia.
- Perbaikan status login di beranda: lint dan build webpack berhasil sebelum penghapusan tombol Apple. Pengujian login dan keluar di browser oleh pengguna masih diperlukan.
### Status login di beranda

- Menampilkan status akun berdasarkan getUser Supabase di beranda dan menyediakan tombol keluar. User melaporkan setelah login masih melihat tombol Masuk; status sesi mereka belum diverifikasi secara independen.
- Pemeriksaan lint dan build webpack berhasil; pengujian end-to-end login/logout oleh pengguna masih diperlukan.
### Pilihan login Apple, Google, email

- Menambahkan tombol Apple ke halaman login, menggunakan alur OAuth Supabase yang sama dengan Google; email/password tetap tersedia.
- Penyedia Apple dan Google masih disabled menurut tampilan dashboard pengguna; perlu konfigurasi masing-masing. Login ketiganya belum diuji end-to-end. npm run lint dan npx tsc --noEmit berhasil.
- Apple Sign in untuk web memerlukan konfigurasi Apple Developer, Services ID, kunci, dan rotasi secret; biaya/keanggotaan perlu dikonfirmasi pengguna sebelum pendaftaran.
### Halaman autentikasi awal

- Menambahkan halaman /login untuk email/password, pendaftaran, tombol Google, callback PKCE dan proxy refresh sesi. Redirect setelah login dibatasi ke halaman eksemplar atau beranda.
- Google OAuth dan redirect URL Supabase belum dikonfigurasi. Alur end-to-end belum diuji; profil mahasiswa, NIM, otorisasi admin, CRUD, dan perlindungan rute belum diimplementasikan.
- npm run lint dan npx next build --webpack berhasil sebelum penambahan tautan sederhana di halaman utama. Alur login/pendaftaran belum diuji dengan akun nyata.
### Konfigurasi Supabase Auth lokal

- Pengguna menambahkan Project URL dan publishable key ke .env lokal. Pemeriksaan HTTP Supabase Auth berhasil tanpa menampilkan kredensial.
- Login/pendaftaran, callback Google, refresh sesi, profil, dan otorisasi admin belum diimplementasikan. Google OAuth masih perlu dikonfigurasi.
### Klien Supabase Auth

- Menambahkan src/lib/supabase/browser.ts dan server.ts sebagai fondasi klien browser/server. URL dan publishable key belum diisi; halaman login, callback OAuth, refresh sesi dan perlindungan hak akses belum diimplementasikan.
- Pemeriksaan npm run lint dan npx tsc --noEmit berhasil. Perlu konfigurasi lokal, Google OAuth, serta perubahan aman pada model profil dan sesi; belum ada login yang dapat diuji.
### Koneksi Supabase dan migrasi

- DATABASE_URL lokal diarahkan pengguna ke Supabase session pooler; koneksi PostgreSQL berhasil.
- Migrasi semula gagal karena urutan nama; percobaan gagal ditandai rolled back, nama migrasi diselaraskan dengan riwayat database lokal tanpa menghapus data, lalu tiga migrasi diterapkan pada Supabase.
- Prisma migrate status menunjukkan database Supabase terkini. RLS aktif untuk User, Session, Book, BookCopy, Loan; belum ada kebijakan akses langsung, sehingga anon/authenticated belum dapat mengakses data melalui API. Hak akses aplikasi masih harus dirancang.
- Katalog masih kosong. Login Google/email, profil Supabase, dashboard, dan CRUD belum diimplementasikan. Model User/Session lama harus disesuaikan secara aman untuk Supabase Auth. Database lokal belum menerima migrasi RLS terbaru dan tetap terpisah.
- Langkah berikutnya: konfigurasikan URL dan publishable key Supabase secara lokal, kemudian implementasikan Supabase Auth dan kebijakan akses. Jangan commit .env.
### Persiapan koneksi Supabase

- Pengguna sudah membuat proyek Supabase. Library @supabase/supabase-js dan @supabase/ssr dipasang; contoh URL dan publishable key ditambahkan ke .env.example.
- Kredensial belum dimasukkan, koneksi Supabase dan migrasi belum dijalankan, dan login Google/email belum diimplementasikan. Database Docker lokal dipertahankan selama transisi; jangan menganggap data berpindah otomatis.
- Berikutnya pengguna mengisi URL, publishable key, dan koneksi database secara lokal; verifikasi target sebelum migrasi dan jangan mereset database.
### Keputusan Supabase Auth

- Pengguna memilih login Google serta pendaftaran dan login email/password menggunakan Supabase Auth. Peran admin diberikan khusus; profil mahasiswa memerlukan NIM sebelum meminjam.
- Arahan/DECISIONS.md diperbarui. Supabase project dan Google OAuth belum dibuat; integrasi kode dan migrasi penyesuaian model belum dilakukan. Database lokal tidak diubah.
- Berikutnya: pengguna membuat proyek Supabase; siapkan konfigurasi aman dan migrasi setelah koneksi tersedia, lalu implementasikan login, profil, dan dashboard.
### Persiapan dashboard admin

- Menambahkan model Session dan field Book.isArchived ke skema Prisma, dengan migrasi SQL tambahan yang tidak mereset database. Migrasi berhasil diterapkan dan Prisma Client dihasilkan ulang.
- Login, akun admin, halaman dashboard, CRUD dan pengujian akses belum diimplementasikan. Belum ada buku contoh; katalog tetap kosong.
- Berikutnya: implementasikan login dengan sesi aman, pembatasan akses server, dan CRUD judul serta eksemplar dengan perlindungan riwayat transaksi.

### PostgreSQL lokal

- Menyiapkan compose.yaml PostgreSQL 17, volume persisten, port lokal 5433, .env lokal yang diabaikan Git dan contoh konfigurasi. Jangan membagikan .env.
- Container PostgreSQL sehat di localhost:5433. Migrasi awal diterapkan; prisma migrate status menyatakan terkini. Tabel User, Book, BookCopy, Loan dan indeks unik pinjaman aktif terverifikasi. Data awal, API, dan pengujian transaksi bersamaan belum dibuat.

### Fondasi Prisma dan skema awal

- Memasang Prisma 7, Prisma Client, adapter PostgreSQL, pg dan dotenv; menambahkan prisma/schema.prisma, prisma.config.ts dan .env.example untuk empat model awal (User, Book, BookCopy, Loan).
- PostgreSQL lokal berjalan dan migrasi awal telah diterapkan; indeks unik satu pinjaman aktif ditambahkan ke migrasi. Logika transaksi, kuota, dan pengujian bersamaan masih perlu dibuat.
- Pemeriksaan: prisma validate, prisma generate, dan npm run lint berhasil. Peringatan peer dependency ESLint masih ada.

### Port pengembangan 3100

- Mengubah script dev di package.json menjadi next dev --port 3100 dan memperbarui alamat lokal di README.md.
- Pemeriksaan: konfigurasi dan JSON diverifikasi; server belum dijalankan dalam perubahan ini.
- Langkah berikutnya: jalankan npm run dev dan buka http://localhost:3100.

### Fondasi Next.js lokal

- Membuat struktur awal Next.js, TypeScript dan Tailwind: package.json, package-lock.json, konfigurasi, public/, dan src/app/ dengan halaman awal TapIn, layout, serta CSS.
- Dependensi terpasang di folder proyek. npm run lint dan npx next build --webpack lulus; build default Turbopack di workspace gagal karena koneksi loopback dibatasi. npm melaporkan peringatan kecocokan peer dependency ESLint; perlu ditinjau. Database dan fitur pinjam belum dibuat.
- Berikutnya jalankan npm run dev di folder proyek, tinjau peringatan ESLint, dan siapkan Prisma/PostgreSQL setelah Docker atau database tersedia.

### Percobaan fondasi Next.js

- Node.js dan npm tersedia. Docker terpasang tetapi engine belum berjalan; PostgreSQL lokal belum terdeteksi melalui PATH.
- Generator Next.js menghasilkan file sementara di workspace Codex, tetapi instalasi dependensi tidak selesai dan dihentikan. Belum ada source code aplikasi yang disalin ke folder proyek, dan build belum diuji.
- Langkah berikutnya: periksa koneksi registry npm dan ulangi instalasi, kemudian siapkan PostgreSQL sebelum migrasi database.

### Pembaruan README awal

- Membuat README.md di akar folder proyek yang menjelaskan proyek, tim, rencana fitur dan teknologi, struktur dokumentasi, serta tautan repository.
- Belum ada implementasi atau pengujian aplikasi yang diklaim; README diperiksa terhadap proposal dan dokumen perencanaan.
- Langkah selanjutnya: masukkan dokumen ke checkout repository dan sepakati keputusan teknis.

### Pembaruan aturan kolaborasi

- Pengguna memberikan alamat repository GitHub dan meminta agar setiap perubahan diikuti pembaruan arahan.
- Menambahkan aturan di AGENTS.md akar dan memperjelas kewajiban pembaruan pada Arahan/AGENTS.md.
- Repository jarak jauh dan koneksi Git lokal belum diverifikasi; belum ada commit atau push oleh asisten.

### 11 Desember 2026 — dokumentasi awal

- Pelaksana: Codex, berdasarkan diskusi bersama pengguna.
- Hasil: paket rencana dan checkpoint dibuat; belum ada perubahan pada source code aplikasi.
- Pemeriksaan: dokumen ditinjau sebagai rencana awal; pengujian sistem belum dapat dilakukan.

### 17 Desember 2026 — Konfirmasi pengujian pengguna dan pemeriksaan kode

- Pengguna melaporkan akun non-admin berhasil meminjam dan mengembalikan BK-001; buku muncul pada riwayat dan kembali tersedia. Screenshot admin menunjukkan pinjaman aktif sebelum pengembalian.
- Pengguna memperlihatkan halaman /admin menampilkan akses terbatas untuk akun non-admin (uji halaman saja, bukan seluruh API).
- Pengguna mengonfirmasi perubahan penerbit dan lokasi BK-004 tetap tersimpan setelah refresh; screenshot menunjukkan satu judul dengan empat unit BK-001 sampai BK-004.
- Codex menjalankan npm run lint dan npx tsc --noEmit --incremental false; keduanya lulus. Kontrol layar gagal dimulai dan permintaan HTTP lokal melebihi waktu tunggu, sehingga uji interaktif tambahan belum terlaksana.
- Berikutnya: uji arsip melalui akun admin; pengembalian oleh admin dan uji NFC fisik ditunda oleh pengguna. Jangan anggap semua skenario T01–T14 selesai.
