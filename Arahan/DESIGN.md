# Desain antarmuka TapIn

Favicon memakai simbol tiga tumpukan buku hijau dan titik emas dari logo TapIn, dengan latar krem.

Header dashboard juga memakai simbol tumpukan buku dan titik emas untuk menyelaraskan identitas dengan landing dan favicon.

Halaman `/help` menyediakan pertanyaan umum berbasis elemen `details` dan akses kontak pengelola; tautan **Bantuan** di footer landing memakai gaya teks tautan yang seragam dengan tautan lain (tanpa border kapsul terpisah). Footer landing tersusun dalam tiga kolom seimbang (`Jelajahi`, `Akun & Layanan`, `Informasi & Sumber`, masing-masing 4 tautan) dengan badge status kapsul lembut hijau-krem, garis pemisah tipis di atas wordmark `TapIn.`, dan gradasi gelap lebih kuat di bagian bawah foto CTA penutup agar teks jaminan mudah terbaca.

Landing menyajikan simulasi NFC ilustratif dengan stiker putih di kiri atas buku dan ponsel yang mendekat; animasi menghormati preferensi pengurangan gerak. Bagian target proposal tidak ditampilkan.


Dashboard pengguna menempatkan area NFC hijau sebagai aksi utama, disertai akses QR/kode dan kartu navigasi lain; tata letak menyesuaikan layar ponsel.

Kartu menu dashboard memiliki ikon sesuai fungsi, tombol berbentuk pil, dan indikator fokus untuk navigasi keyboard.

Dokumen ini adalah arahan awal, belum merupakan desain final atau hasil pengujian pengguna. Prioritasnya membuat alur scan dan transaksi mudah dipahami pada ponsel, serta dashboard admin nyaman pada laptop.

## Prinsip

- Mobile-first, teks jelas, area sentuh cukup besar, dan navigasi sederhana.
- Gunakan bahasa Indonesia yang konsisten; jelaskan status transaksi tanpa istilah teknis berlebihan.
- Tampilkan aksi yang sesuai status buku dan kewenangan pengguna.
- Jangan mengandalkan warna saja; sertakan label teks dan ikon.
- Beri umpan balik untuk loading, sukses, gagal, offline, dan antrean menunggu.

## Arah visual usulan

Tampilan perpustakaan modern yang tenang: latar terang, teks gelap, satu warna utama biru atau hijau, serta warna status yang mudah dibedakan. Pilihan palet, logo, tipografi, dan identitas merek perlu disepakati setelah wireframe; pastikan kontras dan keterbacaan diperiksa. Jangan menganggap palet ini sebagai brand resmi.

## Halaman mahasiswa

| Halaman | Isi / aksi utama |
|---|---|
| Login | Identitas akun, password, tombol masuk, pesan kesalahan yang jelas |
| Beranda | Sapaan, tombol scan, pinjaman aktif, tenggat terdekat, status koneksi |
| Katalog | Pencarian, daftar buku, informasi ketersediaan |
| Scan | Pilih QR/NFC, petunjuk izin kamera, alternatif bila NFC tidak tersedia |
| Detail eksemplar | Judul, penulis, kode, lokasi, status, aksi kontekstual |
| Pinjaman saya | Buku aktif, tenggat, keterlambatan, dan riwayat pribadi |
| Sinkronisasi | Permintaan menunggu, berhasil, atau ditolak beserta alasan dan tindakan yang tersedia |

## Dashboard admin

Ringkasan total eksemplar dan transaksi, daftar buku dan eksemplar, lokasi/status, transaksi aktif dan riwayat. Form pengelolaan harus memiliki label jelas, validasi, dan konfirmasi hasil.

## Keadaan penting

| Kondisi | Pesan contoh |
|---|---|
| Tersedia | “Buku tersedia” dan tombol “Pinjam buku” |
| Sudah dipinjam | “Buku sedang dipinjam” |
| Belum online | “Permintaan disimpan dan menunggu sinkronisasi.” |
| Konflik sinkronisasi | “Peminjaman tidak berhasil karena buku sudah tidak tersedia.” |
| Tag tidak dikenal | “Kode buku tidak ditemukan. Coba pindai lagi atau hubungi petugas.” |
| Kamera ditolak | Jelaskan cara mengaktifkan izin dan sediakan tindakan coba lagi |

Jangan menampilkan pesan sukses untuk permintaan yang masih dalam antrean. Tampilkan informasi pribadi hanya sesuai hak akses.

## Kriteria pemeriksaan desain

- Semua layar inti dapat digunakan pada ponsel tanpa teks terpotong dan tombol sulit disentuh.
- Pengguna dapat mengenali status buku dan hasil transaksinya.
- Navigasi keyboard, label input, teks alternatif, dan kontras diperiksa sesuai kemampuan implementasi.
- Uji alur dengan minimal lima responden sesuai proposal dan catat hasil aktual dalam `TESTING.md` atau dokumen hasil terpisah.

## Landing page awal

Halaman utama memakai palet hijau dan krem, tipografi serif pada judul, ilustrasi buku berbasis CSS, navigasi tentang dan cara kerja, serta area akun yang mengikuti sesi. Klaim scan dan peminjaman ditandai sebagai fitur yang masih dikembangkan. Desain ini masih dapat disesuaikan berdasarkan masukan pengguna.


## Pemisahan halaman

Halaman / memperkenalkan TapIn; /dashboard adalah halaman terpisah untuk pengguna yang sudah masuk. Fitur yang belum tersedia ditandai dalam dashboard.


## Referensi gaya Hims App

Referensi visual: https://styles.refero.design/style/0a489bce-4f93-4b38-b612-d87b1d00999e. Dokumen sumber tambahan: DESIGN.md di folder Downloads, dibaca sebagai referensi gaya, bukan identitas TapIn.

### Arah adaptasi untuk TapIn

- Gunakan nuansa minimal, terang, tenang dan lapang; latar putih, teks gelap, garis pemisah tipis serta satu warna aksen yang digunakan secara konsisten.
- Gunakan tipografi sans-serif geometris. Referensi menggunakan Sofia; pilih Inter, Manrope, DM Sans atau fallback sistem jika Sofia tidak tersedia atau tidak berlisensi. Pertahankan keterbacaan pada ukuran kecil.
- Tonjolkan judul besar dengan ketebalan normal hingga medium dan jarak huruf yang sedikit rapat; sesuaikan ukuran untuk layar ponsel agar tidak terpotong.
- Gunakan kartu dan navigasi dengan sudut membulat, tombol berbentuk pil dengan outline, serta bayangan lembut dan menyebar. Hindari terlalu banyak dekorasi atau warna pada antarmuka.
- Susun landing page sebagai pengenalan produk yang terpusat dan memiliki ruang antarseksi luas. Halaman setelah login tetap terpisah dan harus mengutamakan kemudahan penggunaan.
- Gunakan ilustrasi atau foto yang relevan dengan buku dan perpustakaan bila diperlukan. Jangan menyalin merek, aset, atau konten Hims; jangan menggambarkan fitur sebagai sudah tersedia jika belum diimplementasikan.
- Pertahankan kontras yang memadai, fokus keyboard yang terlihat, label formulir, dan informasi status yang tidak bergantung pada warna saja.

### Titik awal visual, belum final

| Elemen | Rujukan / usulan |
|---|---|
| Latar | Putih #ffffff |
| Teks utama | Hitam atau grafit #2e2e2e |
| Garis | Abu-abu terang #e0e0e0 |
| Warna aksen referensi | Ungu #5d48db, terutama pada judul atau garis aksen |
| Tipografi | Sans-serif geometris, bobot 400–500; fallback Inter, Manrope, DM Sans atau sistem |
| Sudut | Kartu sekitar 30px, elemen fitur sekitar 45px, navigasi berbentuk pil hingga 52px; sesuaikan ukuran layar |
| Tata letak | Lebar konten sekitar 1200px, jarak antarseksi sekitar 90px dan padding kartu sekitar 32px; sesuaikan secara responsif |

Pengguna memilih kembali palet hijau dan krem untuk TapIn; ungu tetap hanya warna referensi Hims. Landing page mempertahankan komposisi terinspirasi referensi dengan palet hijau dan krem TapIn. Rancangan tersebut perlu ditinjau bersama pengguna sebelum diterapkan secara menyeluruh.


## Uji coba landing page

Pada halaman pengenalan /, desain referensi dicoba dengan tipografi sans-serif sistem, judul terpusat, kartu dan tombol membulat, latar krem, ilustrasi buku berbasis CSS dan aksen hijau. Palet ini dipilih pengguna; dashboard/login/profil mempertahankan desain sebelumnya.

## Design tokens TapIn

Token adaptasi tersedia di src/styles/tokens.json, variables.css dan theme.css. Token CSS diimpor melalui globals.css; tema memetakan nilai ke Tailwind. Gunakan palet hijau-krem TapIn, bukan warna ungu milik referensi. Jika nilai berubah, perbarui tokens.json dan variables.css bersama karena belum ada generator otomatis. Sebagian landing page sudah menggunakan token; halaman lain belum dimigrasikan sepenuhnya. Font Sofia tidak disertakan; fallback sistem dipakai bila Inter atau Manrope tidak tersedia.

## Penyempurnaan editorial

Landing page menambahkan pernyataan besar tentang layanan dan ritme ruang yang lebih rapat berdasarkan masukan pengguna. Pertahankan warna hijau-krem dan alur masuk yang sudah ada.


## Referensi tambahan: Cairn Agents Landing

Sumber: ai-voice-agent-landing-page-v1.zip di Downloads, komponen Cairn Agents Landing oleh Kedhareswer Naidu. README ZIP menyebut lisensi MIT dan demo https://kedhar-components.pages.dev/#cairn-agents-landing. Referensi ini menggantikan arah Hims untuk percobaan landing page saat ini; catatan referensi sebelumnya dipertahankan.

Ciri yang diadaptasi: navigasi ringkas, judul serif terpusat, tombol pil, visual utama berukuran besar seperti jendela, kartu informasi terang dan gelap yang mengambang, serta bagian penjelasan dengan tipografi editorial dan ruang yang luas. Terapkan palet hijau dan krem TapIn; gunakan konten terkait perpustakaan, bukan klaim layanan voice agent atau data demo dari referensi. Hormati prefers-reduced-motion dan keterbacaan layar kecil.

Gambar hero perpustakaan dibuat dengan built-in imagegen khusus proyek ini (prompt: wide cinematic editorial photograph of a quiet modern university library, warm wood, muted olive green, morning light, no text or logos). Gambar berada di public/images/tapin-library-hero.png. Halaman setelah login tetap terpisah; desain referensi ini baru diterapkan pada landing page.

## Desain login

Halaman login mengadaptasi referensi kartu membulat dengan input dan tombol berbentuk pil, bayangan lembut, ikon dan animasi masuk ringan. Palet hijau-krem TapIn dipertahankan; email/password dan Google tetap tersedia. Hormati prefers-reduced-motion dan tampilkan label serta pesan aksesibel.

## Penyempurnaan landing page Cairn + GSAP

Landing page `/` diperbarui agar mengadaptasi penuh struktur dan interaktivitas referensi *Cairn Agents Landing* (`ai-voice-agent-landing-page-v1.zip`, lisensi MIT) menggunakan `gsap` (`ScrollTrigger`) dengan tetap mempertahankan palet hijau-krem TapIn, `prefers-reduced-motion`, dan integrasi sesi Supabase via `<Suspense>`:
- **Navbar sticky & drawer mobile:** Pill hover geser, tombol pil bermagnet, dan tautan masuk/profil/dashboard sesuai sesi pengguna.
- **Hero & Window Interaktif:** Judul serif bertingkat, CTA menuju `/login` atau `/dashboard`, serta hero window (`public/images/tapin-library-hero.png`) yang melebar ke *full-bleed* saat scroll, merespons gerak kursor, dan menampilkan simulasi 3 skenario (*Pinjam di Rak*, *Pengembalian*, *Mode Offline*).
- **Marquee karakteristik & Workflow Canvas:** Pita karakteristik komputasi pervasif, judul editorial *scroll-scrubbed*, dan seksi 2-kolom interaktif (`public/images/tapin-library-shelves.jpg`) berisi 4 langkah pratinjau (*Pindai NFC/QR*, *Deteksi Konteks*, *Validasi Server*, *Antrean Offline & Pengingat*) dengan contoh data buku netral (`BK-2026-*`, `Rak A-*`) dan label `PRATINJAU ALUR TAPIN` · `MODE SIMULASI · DATA CONTOH`.
- **Target proposal, CTA penutup, & Footer:** Ringkasan target rancangan proposal (tanpa angka uji fiktif), CTA penutup berlatar ruang baca senja (`public/images/tapin-library-evening.jpg` buatan built-in `image-generator`), serta footer berkolom dengan deskripsi netral produk dan wordmark utuh `TapIn.` (tanpa pemotongan garis bawah, muncul dengan animasi masuk `once: true`).
- **Lokasi kode:** Gaya terisolasi di `src/styles/landing.css` (diimpor di `src/app/globals.css`) dan komponen modular di `src/components/landing/`.


## Dashboard admin awal

Halaman `/admin` menyediakan `AddBookForm` dengan pilihan mode **Otomatis** (jumlah unit `1–20`, lokasi opsional, status awal) dan **Isi sendiri** (atur kode opsional, lokasi opsional, dan status tiap baris unit fisik). Jika buku serupa sudah ada, muncul banner peringatan dengan opsi **Gabungkan ke buku yang ada** atau **Tetap buat sebagai judul baru**. Pada tiap kartu buku, bagian **Status rinci** menampilkan grid **Kode buku**, **Status**, **Lokasi**, dan **ID Pinjam** (terisi otomatis saat sedang dipinjam beserta info peminjam & tenggat), tautan pratinjau + QR PNG (`CopyTagLink`), tombol 1-klik **Buat kode buku otomatis** bagi judul lama yang belum punya unit, serta arsip/hapus dengan konfirmasi. Kartu katalog di `/dashboard` memakai label `KOLEKSI` (bukan `SEGERA HADIR`).


## Katalog, detail eksemplar, & sirkulasi (`Pinjaman saya`)

Halaman `/books` menampilkan pencarian, judul aktif, lokasi dan status eksemplar, serta tautan menuju `/scan` dan `/loans`. `/books/copy/[code]` menampilkan informasi eksemplar, keadaan tidak ditemukan, banner umpan balik transaksi (`tx`), serta aksi kontekstual sesuai status buku dan peran: `Masuk untuk meminjam ↗` (tamu), `Lengkapi profil & NIM ↗` (profil belum lengkap), `Pinjam buku` (tersedia), `Kembalikan buku` (peminjam), `Proses pengembalian (admin)` beserta nama/NIM peminjam (khusus admin), dan pemberitahuan tanpa tombol untuk `READING_ROOM_ONLY` atau `MAINTENANCE`.

Halaman `/loans` (`Pinjaman saya`) menampilkan daftar pinjaman aktif (dengan penanda `Terlambat` bila melewati tenggat dan tombol `Kembalikan`) serta riwayat pengembalian pribadi. Panel `Pinjaman aktif` pada `/admin` menampilkan peminjam, tenggat, dan tombol `Proses kembali`.

## Pemindai NFC/QR (`/scan`) & QR Admin

Halaman `/scan` menggunakan tiga tab (`NFC`, `Kamera QR`, `Kode`) dengan palet hijau-krem TapIn, pesan panduan jelas saat Web NFC tidak tersedia (khususnya iPhone/desktop) atau kamera ditolak, serta tombol `Coba lagi`. Pada `/admin`, setiap eksemplar aktif dilengkapi pratinjau QR berbasis `<canvas>` dan unduh PNG dengan URL identik untuk stiker `NTAG213`.

# Pembaruan profil — 18 Desember 2026

Halaman `/profile` menggunakan CSS module terpisah: latar krem, kartu putih, judul serif hijau, serta kolom nama dan NIM yang jelas dan responsif. Aksi simpan dan pesan hasil tetap tersedia.

