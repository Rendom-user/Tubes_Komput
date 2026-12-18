import styles from "./help-section.module.css";

const questions = [
  { question: "Bagaimana cara meminjam buku?", answer: "Tap stiker NFC atau pindai QR TapIn pada buku untuk membuka detailnya. Masuk, lengkapi nama dan NIM, lalu tekan Pinjam buku jika tersedia." },
  { question: "Apakah harus login untuk melihat buku?", answer: "Detail buku dari tautan QR atau NFC dapat dibuka tanpa login. Untuk meminjam atau membuka katalog, kamu perlu masuk terlebih dahulu." },
  { question: "Bagaimana jika NFC tidak terbaca?", answer: "Pastikan NFC pada ponsel aktif dan dekatkan bagian pembaca NFC ke stiker. Kamu juga bisa menggunakan QR TapIn atau memasukkan kode buku melalui pemindai." },
  { question: "Bagaimana cara mengembalikan buku?", answer: "Masuk ke Pinjaman saya dan pilih Kembalikan pada buku yang dipinjam. Pengelola juga dapat memproses pengembalian." },
  { question: "Berapa lama waktu pinjam?", answer: "Saat ini waktu peminjaman adalah 7 hari sejak transaksi dicatat. Tenggat dapat dilihat di halaman Pinjaman saya." },
  { question: "Apa yang terjadi jika terlambat?", answer: "TapIn menampilkan jumlah hari keterlambatan. Setiap bagian dari 24 jam setelah waktu tenggat dihitung sebagai satu hari. Nominal denda belum ditetapkan." },
];

export function HelpSection() {
  return <section className={styles.section} data-sec="bantuan" id="bantuan" aria-labelledby="help-title"><div className={styles.intro}><p className={styles.kicker}>PUSAT BANTUAN</p><h2 id="help-title">Ada yang ingin<br /><em>ditanyakan?</em></h2><p>Temukan jawaban untuk mulai menggunakan TapIn dengan mudah.</p><a className={styles.contact} href="mailto:hezkiel.rajani05@gmail.com">Hubungi pengelola <span aria-hidden="true">↗</span></a></div><div className={styles.list}>{questions.map(({question,answer})=><details key={question} className={styles.item}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></section>;
}
