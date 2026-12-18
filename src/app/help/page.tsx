import Link from "next/link";
import { HelpSection } from "@/components/landing/help-section";
import styles from "./page.module.css";

export const metadata = { title: "Bantuan | TapIn" };

export default function HelpPage() {
  return <main className={styles.page}><header className={styles.header}><Link href="/" className={styles.brand}>tapin<span>.</span></Link><Link href="/" className={styles.back}>← Kembali ke beranda</Link></header><HelpSection /></main>;
}
