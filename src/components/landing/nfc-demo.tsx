import { Nfc } from "lucide-react";
import styles from "./nfc-demo.module.css";

export function NfcDemo() {
  return <section className={styles.section} aria-labelledby="nfc-demo-title">
    <div className={styles.copy}><p className={styles.kicker}>CARA KERJA NFC</p><h2 id="nfc-demo-title">Satu sentuhan,<br /><em>cerita dimulai.</em></h2><p>Dekatkan bagian NFC ponsel ke stiker pada buku. Buka tautan yang muncul, lalu masuk untuk melihat dan meminjam buku.</p><span className={styles.label}>SIMULASI ILUSTRASI · NFC</span></div>
    <div className={styles.scene} role="img" aria-label="Ilustrasi ponsel mendekat ke stiker NFC putih di sudut kiri atas buku."><div className={styles.book}><span className={styles.sticker}><Nfc size={19} aria-hidden="true" /></span><span className={styles.bookText}>SEBUAH<br />CERITA<br /><i>baru.</i></span><span className={styles.bookBottom}>TAPIN · PERPUSTAKAAN</span></div><div className={styles.ripple} /><div className={styles.phone}><div className={styles.speaker}/><div className={styles.phoneContent}><Nfc size={24} aria-hidden="true" /><span>TapIn</span><small>DEKATKAN KE NFC</small></div></div></div>
  </section>;
}
