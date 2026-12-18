import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/server/access";
import { redirect } from "next/navigation";

async function Catalog({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  await connection();
  if (!(await getCurrentUser())) redirect("/login?next=%2Fbooks");
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const books = await db.book.findMany({
    where: { isArchived: false, ...(query ? { OR: [{ title: { contains: query, mode: "insensitive" } }, { author: { contains: query, mode: "insensitive" } }] } : {}) },
    select: { id: true, title: true, author: true, copies: { select: { copyCode: true, shelfLocation: true, status: true }, orderBy: { copyCode: "asc" } } },
    orderBy: [{ title: "asc" }, { id: "asc" }],
    take: 101,
  });
  const hasMore = books.length > 100;
  return <><form action="/books" className="catalog-search"><label htmlFor="catalog-query">Cari judul atau penulis</label><div><input id="catalog-query" name="q" defaultValue={query} maxLength={100} placeholder="Contoh: Basis Data" /><button type="submit">Cari</button></div></form>{books.length === 0 ? <div className="catalog-empty"><h2>{query ? "Buku tidak ditemukan" : "Katalog masih kosong"}</h2><p>{query ? "Coba kata kunci lain." : "Buku yang ditambahkan pengelola akan muncul di sini."}</p></div> : <div className="catalog-grid">{books.slice(0, 100).map(book=><article key={book.id} className="catalog-card"><p className="catalog-label">BUKU</p><h2>{book.title}</h2><p>{book.author}</p><div className="catalog-copies">{book.copies.length === 0 ? <span>Belum ada eksemplar.</span> : book.copies.map(copy=><Link key={copy.copyCode} href={`/books/copy/${encodeURIComponent(copy.copyCode)}`}><span>{copy.copyCode}{copy.shelfLocation ? ` · ${copy.shelfLocation}` : ""}</span><strong>{copy.status === "AVAILABLE" ? "Tersedia" : copy.status === "BORROWED" ? "Dipinjam" : copy.status === "READING_ROOM_ONLY" ? "Baca di tempat" : "Perbaikan"} ↗</strong></Link>)}</div></article>)}</div>}{hasMore && <p className="catalog-hint">Menampilkan 100 judul pertama. Gunakan pencarian untuk mempersempit hasil.</p>}</>;
}
export default function BooksPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  return <main className="catalog-page"><header className="catalog-header"><Link href="/" className="catalog-logo">TapIn<span>.</span></Link><nav className="scan-nav" aria-label="Navigasi katalog"><Link href="/scan">Scan NFC/QR</Link><Link href="/loans">Pinjaman</Link><Link href="/dashboard">Dashboard ↗</Link></nav></header><div className="catalog-container"><p className="catalog-label">KOLEKSI TAPIN</p><h1>Temukan bacaanmu.</h1><p className="catalog-intro">Jelajahi buku dan periksa ketersediaan setiap eksemplar.</p><Suspense fallback={<p>Memuat katalog...</p>}><Catalog searchParams={searchParams} /></Suspense></div></main>;
}
