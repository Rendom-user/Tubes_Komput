import Link from "next/link";
import { ScannerClient } from "@/components/scan/scanner-client";

export default function ScanPage() {
  return (
    <main className="scan-page">
      <header className="catalog-header">
        <Link href="/" className="catalog-logo">
          tapin<span>.</span>
        </Link>
        <nav className="scan-nav" aria-label="Navigasi pemindai">
          <Link href="/books">Katalog</Link>
          <Link href="/dashboard">Dashboard ↗</Link>
        </nav>
      </header>
      <div className="scan-container">
        <p className="catalog-label">PEMINDAI MANDIRI</p>
        <h1>Pindai buku.</h1>
        <p className="catalog-intro">
          Gunakan stiker NFC NTAG213, kamera QR code, atau masukkan kode eksemplar untuk melihat
          informasi dan status buku.
        </p>
        <ScannerClient />
      </div>
    </main>
  );
}
