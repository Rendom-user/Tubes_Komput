# Petunjuk kerja bersama

Dokumen ini berlaku untuk anggota tim dan asisten yang bekerja pada repository TapIn.

## Mulai bekerja

1. Baca `README.md`, `CHECKPOINT.md`, dan dokumen yang relevan dengan tugas.
2. Periksa kode, status Git, dan instruksi proyek yang benar-benar ada. Jangan menganggap dokumen ini bukti implementasi.
3. Pertahankan perubahan orang lain; jangan menghapus atau menimpa pekerjaan yang belum dipahami.
4. Pilih tugas yang jelas. Setiap perubahan proyek wajib disertai pembaruan `CHECKPOINT.md` dalam pekerjaan yang sama dan pembaruan dokumen arahan lain yang terdampak.
5. Untuk perubahan kode, jalankan pemeriksaan yang relevan dan catat hasilnya secara jujur. Jika belum diuji, tulis alasannya.

## Prinsip proyek

- Pertahankan alur inti: scan, detail eksemplar, pinjam, pengembalian, dashboard, dan penanganan antrean offline.
- Semua transaksi resmi dan validasi hak akses ditentukan di server; permintaan offline berstatus menunggu sampai diterima server.
- Perlakukan aturan durasi, kuota, pilihan layanan hosting, dan nama akhir sebagai keputusan terbuka sampai disepakati.
- Jangan mengklaim fitur, pengujian, hasil responden, atau hasil pengiriman Telegram yang belum benar-benar dilakukan.
- Simpan rahasia dalam environment lokal/deployment; hanya contoh nama variabel boleh masuk `.env.example`.
- Catat sumber library, bantuan AI, dan kontribusi anggota untuk kebutuhan akademik.

## Penutupan sesi

Perbarui `CHECKPOINT.md`: tanggal, ringkasan perubahan, status, hasil pemeriksaan, masalah, dan langkah berikutnya. Tulis lokasi file dan commit jika ada. Perbarui `DECISIONS.md` bila ada keputusan baru. Tandai `[x]` hanya setelah selesai dan diverifikasi; jangan mencentang tugas berdasarkan rencana.
