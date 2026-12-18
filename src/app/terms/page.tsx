import Link from "next/link";
import styles from "../public-info.module.css";

export const metadata = { title: "Syarat Penggunaan | TapIn" };

export default function TermsPage() {
  return (
    <main className={styles.page}>
      <article className={styles.content}>
        <Link href="/" className={styles.back}>← Kembali ke TapIn</Link>
        <p className={styles.label}>TAPIN · INFORMASI PENGGUNA</p>
        <h1>Syarat Penggunaan</h1>
        <p className={styles.date}>Terakhir diperbarui: 18 Desember 2026</p>
        <p>TapIn adalah prototipe untuk membantu pengelolaan peminjaman buku perpustakaan. Dengan menggunakan TapIn, pengguna diharapkan mengikuti ketentuan berikut.</p>
        <h2>Akun dan profil</h2>
        <p>Gunakan akun milikmu sendiri dan isi nama serta NIM dengan benar. Jaga akses ke akunmu dan hubungi pengelola jika ada masalah atau dugaan penggunaan tanpa izin.</p>
        <h2>Peminjaman dan pengembalian</h2>
        <p>Pengguna harus masuk dan melengkapi profil sebelum meminjam. Peminjaman tercatat setelah dikonfirmasi oleh sistem. Saat ini tenggat ditetapkan tujuh hari sejak peminjaman; ikuti petunjuk dan aturan perpustakaan yang berlaku saat menggunakan serta mengembalikan buku.</p>
        <h2>Ketersediaan layanan</h2>
        <p>TapIn masih dikembangkan. Fitur dan ketersediaan layanan dapat berubah, dan gangguan koneksi dapat memengaruhi penggunaannya. Hubungi pengelola jika transaksi tidak sesuai atau tidak dapat diproses.</p>
        <h2>Kontak</h2>
        <p>Pertanyaan tentang TapIn dapat dikirim ke <a href="mailto:hezkiel.rajani05@gmail.com">hezkiel.rajani05@gmail.com</a>. Informasi tentang data pengguna tersedia dalam <Link href="/privacy">Kebijakan Privasi</Link>.</p>
      </article>
    </main>
  );
}
