import Link from "next/link";
import { ScannerClient } from "@/components/scan/scanner-client";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/access";

async function ProtectedScanner() {
  await connection();
  if (!(await getCurrentUser())) redirect("/login?next=%2Fscan");
  return <ScannerClient />;
}

export default function ScanPage() {
  return (
    <main className="scan-page">
      <header className="catalog-header">
        <Link href="/" className="catalog-logo">
          TapIn<span>.</span>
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
        <Suspense fallback={<p>Memeriksa akun...</p>}><ProtectedScanner /></Suspense>
      </div>
    </main>
  );
}
