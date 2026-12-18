import Link from "next/link";
import styles from "../public-info.module.css";

export const metadata = { title: "Kebijakan Privasi | TapIn" };

export default function PrivacyPage() {
  return (
    <main className={styles.page}>
      <article className={styles.content}>
        <Link href="/" className={styles.back}>← Kembali ke TapIn</Link>
        <p className={styles.label}>TAPIN · INFORMASI PENGGUNA</p>
        <h1>Kebijakan Privasi</h1>
        <p className={styles.date}>Terakhir diperbarui: 18 Desember 2026</p>
        <p>TapIn adalah prototipe layanan peminjaman buku mandiri. Kebijakan ini menjelaskan data yang digunakan untuk menyediakan layanan tersebut.</p>
        <h2>Data yang digunakan</h2>
        <p>Untuk masuk, TapIn menggunakan identitas akun dan alamat email melalui Supabase Auth. Jika kamu memilih Google, Google menyediakan identitas akun dan informasi profil dasar sesuai izin yang diberikan. TapIn tidak meminta akses ke Gmail, Google Drive, atau kontakmu.</p>
        <p>Profil TapIn berisi nama dan NIM yang kamu masukkan. Ketika meminjam atau mengembalikan buku, TapIn menyimpan buku, identitas peminjam, waktu peminjaman, tenggat, dan status pengembalian.</p>
        <h2>Penggunaan dan penyimpanan</h2>
        <p>Data digunakan untuk autentikasi, mengelola profil, memproses peminjaman dan pengembalian, serta membantu pengelola memantau pinjaman. Data aplikasi disimpan di database Supabase; Supabase memproses autentikasi dan Vercel menyediakan hosting aplikasi. Penyedia ini memproses data yang diperlukan untuk menjalankan layanan mereka.</p>
        <p>Pengelola yang berwenang dapat melihat informasi pinjaman untuk mengelola koleksi. Sesi login menggunakan cookie agar kamu tetap masuk. Password email dikelola oleh Supabase Auth dan tidak disimpan sendiri oleh aplikasi TapIn.</p>
        <h2>Permintaan terkait data</h2>
        <p>Untuk bertanya atau meminta akses, perbaikan, atau penghapusan data, hubungi pengelola di <a href="mailto:hezkiel.rajani05@gmail.com">hezkiel.rajani05@gmail.com</a>. Pengelola akan meninjau permintaan dan mempertimbangkan riwayat peminjaman yang diperlukan untuk pengelolaan perpustakaan.</p>
        <h2>Perubahan kebijakan</h2>
        <p>Kebijakan ini dapat diperbarui ketika penggunaan data atau fitur berubah. Tanggal pembaruan terbaru ditampilkan di bagian atas halaman.</p>
        <p><Link href="/terms">Baca syarat penggunaan →</Link></p>
      </article>
    </main>
  );
}
