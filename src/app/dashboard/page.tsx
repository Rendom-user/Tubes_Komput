import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../sign-out";
import { getAdmin } from "@/server/access";
import { ArrowRight, Nfc, QrCode, Settings2, BookOpen, UserRound, Library } from "lucide-react";
import styles from "./dashboard.module.css";

async function DashboardContent() {
  await connection();
  const { data, error } = await (await createClient()).auth.getUser();
  if (error && error.name !== "AuthSessionMissingError") return <p className="dashboard-message">Status akun belum dapat diperiksa. Muat ulang halaman.</p>;
  if (!data.user) redirect("/login");
  const admin = await getAdmin();
  const scanFeature = <section className={styles.scan} aria-labelledby="scan-title"><div className={styles.copy}><p className={styles.kicker}><Nfc size={16} aria-hidden="true" /> MULAI DARI SINI</p><h2 id="scan-title">Dekatkan.<br /><em>Temukan.</em> Baca.</h2><p>Tap stiker NFC pada buku untuk membuka halaman buku. Kamu juga bisa menggunakan QR atau memasukkan kode.</p><Link href="/scan" className={styles.button}>Buka pemindai <ArrowRight size={17} aria-hidden="true" /></Link><span className={styles.note}><QrCode size={15} aria-hidden="true" /> NFC · QR · Kode buku</span></div><div className={styles.visual} aria-hidden="true"><div className={styles.ring}><div className={styles.inner}><Nfc size={70} strokeWidth={1.2} /></div></div><span>TAP TO EXPLORE ↗</span></div></section>;
  return <><div className="dashboard-heading"><div><p className="section-label">RUANG BACA DIGITAL <span>✳</span></p><h1>Selamat datang<br />di TapIn<span>.</span></h1><p>Tempat perjalanan membacamu dimulai.</p></div><span className="dashboard-decoration" aria-hidden="true">✳</span></div>{scanFeature}<div className={styles.sectionHead}><p>RUANGMU DI TAPIN</p><h2>Semua yang kamu butuhkan.</h2></div><section className={`dashboard-grid ${styles.menuGrid}`} aria-label="Menu TapIn">{admin && <article className="dashboard-card"><div className={styles.cardTop}><span className={styles.cardIcon}><Settings2 size={22} aria-hidden="true" /></span><span className={styles.cardNumber} aria-hidden="true">↗</span></div><p className="dashboard-card-label">PENGELOLA</p><h2>Kelola koleksi</h2><p>Tambah judul buku, kelola eksemplar, dan pantau pinjaman aktif.</p><Link href="/admin" className="dashboard-link">Buka dashboard admin ↗</Link></article>}<article className="dashboard-card"><div className={styles.cardTop}><span className={styles.cardIcon}><BookOpen size={22} aria-hidden="true" /></span><span className={styles.cardNumber} aria-hidden="true">↗</span></div><p className="dashboard-card-label">SIRKULASI</p><h2>Pinjaman saya</h2><p>Lihat buku aktif, tenggat pengembalian, dan riwayat selesai.</p><Link href="/loans" className="dashboard-link">Buka pinjaman ↗</Link></article><article className="dashboard-card"><div className={styles.cardTop}><span className={styles.cardIcon}><UserRound size={22} aria-hidden="true" /></span><span className={styles.cardNumber} aria-hidden="true">↗</span></div><p className="dashboard-card-label">AKUN SAYA</p><h2>Profil mahasiswa</h2><p>Lengkapi atau perbarui nama dan NIM kamu.</p><Link href="/profile" className="dashboard-link">Buka profil <span aria-hidden="true">↗</span></Link></article><article className="dashboard-card dashboard-card-soft"><div className={styles.cardTop}><span className={styles.cardIcon}><Library size={22} aria-hidden="true" /></span><span className={styles.cardNumber} aria-hidden="true">↗</span></div><p className="dashboard-card-label">KOLEKSI</p><h2>Katalog buku</h2><p>Lihat koleksi dan ketersediaan eksemplar.</p><Link href="/books" className="dashboard-link">Buka katalog ↗</Link></article></section><p className="dashboard-user">Masuk sebagai <strong>{data.user.email ?? "pengguna TapIn"}</strong></p></>;
}

export default function Dashboard() {
  return <main className="dashboard-page"><header className="site-header"><div className="header-inner"><Link href="/" className="brand"><span className="brand-mark">t<span>.</span></span><span>tapin<span className="brand-dot">.</span></span></Link><div className="account"><Link href="/" className="account-link">Tentang TapIn</Link><form action={signOut}><button className="account-logout">Keluar</button></form></div></div></header><div className="dashboard-content"><Suspense fallback={<p className="dashboard-message">Memuat akun...</p>}><DashboardContent /></Suspense></div></main>;
}
