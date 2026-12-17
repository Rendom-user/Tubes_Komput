import Link from "next/link";
export default function CopyNotFound() {
  return <main className="catalog-page"><div className="catalog-container"><p className="catalog-label">TAPIN</p><div className="catalog-empty"><h1>Buku tidak ditemukan.</h1><p>Kode mungkin tidak terdaftar atau buku tidak lagi tersedia di katalog.</p><Link href="/books" className="catalog-back">← Buka katalog</Link></div></div></main>;
}
