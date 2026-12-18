import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isValidCopyCode } from "@/lib/copy-code";
import { FlashBanner } from "@/components/ui/flash-banner";
import { getCurrentUser, getProfileByAuthUser } from "@/server/access";
import { formatIndonesianDate, currentOverdueDays } from "@/server/services/loans";
import { returnBookAction } from "@/app/books/copy/[code]/actions";
import { saveBook, archiveBook, saveCopy } from "./actions";
import { AddBookForm } from "./add-book-form";
import { DeleteBook, DeleteCopy } from "./confirm-delete";
import { CopyTagLink } from "./copy-tag-link";

const statusText: Record<string, string> = { saved: "Perubahan tersimpan.", book_created: "Buku berhasil ditambahkan.", units_added: "Unit baru berhasil ditambahkan ke buku yang sudah ada.", copy_created: "Unit buku berhasil ditambahkan.", duplicate_code: "Kode buku tersebut sudah dipakai unit lain. Gunakan kode lain atau kosongkan untuk otomatis.", duplicate_book: "Judul buku serupa sudah ada. Gunakan pilihan 'Gabungkan ke buku yang ada' atau buat judul baru jika berbeda.", returned: "Pengembalian berhasil diproses.", ALREADY_RETURNED: "Pinjaman tersebut sudah dikembalikan.", FORBIDDEN: "Anda tidak berwenang memproses pengembalian ini.", ERROR: "Transaksi belum dapat diproses.", book_error: "Data buku belum tersimpan. Periksa isian lalu coba lagi.", copy_error: "Unit buku belum tersimpan. Pastikan kode unik dan isian benar.", archive_blocked: "Buku yang sedang dipinjam tidak dapat diarsipkan.", copy_blocked: "Unit yang sedang dipinjam tidak dapat diubah.", delete_blocked: "Unit dengan riwayat peminjaman tidak dapat dihapus.", book_delete_blocked: "Hapus unit tanpa riwayat terlebih dahulu sebelum menghapus judul." };
const statuses = [{ value: "AVAILABLE", label: "Tersedia" }, { value: "READING_ROOM_ONLY", label: "Baca di tempat" }, { value: "MAINTENANCE", label: "Perbaikan" }];

const ADMIN_BANNER_PARAMS = ["status", "code", "count"];

function shortLoanId(loanId: string) {
  return loanId.slice(0, 8).toUpperCase();
}

async function Content({ searchParams }: { searchParams: Promise<{ status?: string; code?: string; count?: string }> }) {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const profile = await getProfileByAuthUser(user.id);
  if (profile?.role !== "ADMIN") return <section className="admin-panel"><h1>Akses terbatas</h1><p>Halaman ini hanya tersedia untuk admin.</p><Link href="/dashboard">Kembali ke dashboard</Link></section>;
  const [books, activeLoans, query] = await Promise.all([
    db.book.findMany({
      orderBy: [{ isArchived: "asc" }, { title: "asc" }],
      include: {
        copies: {
          orderBy: { copyCode: "asc" },
          include: {
            _count: { select: { loans: true } },
            loans: {
              where: { status: "ACTIVE" },
              take: 1,
              select: {
                id: true,
                dueAt: true,
                profile: { select: { name: true, studentId: true } },
              },
            },
          },
        },
      },
    }),
    db.loan.findMany({ where: { status: "ACTIVE" }, orderBy: { dueAt: "asc" }, select: { id: true, borrowedAt: true, dueAt: true, profile: { select: { name: true, studentId: true } }, bookCopy: { select: { copyCode: true, shelfLocation: true, book: { select: { title: true } } } } } }),
    searchParams,
  ]);
  const safeCode = query.code && isValidCopyCode(query.code) ? query.code : null;
  const safeCount = query.count && /^\d{1,2}$/.test(query.count) ? Number.parseInt(query.count, 10) : 1;
  const message =
    query.status === "book_created" && safeCode
      ? safeCount > 1
        ? `Buku berhasil ditambahkan dengan ${safeCount} unit (mulai dari kode ${safeCode}).`
        : `Buku berhasil ditambahkan dengan kode ${safeCode}.`
      : query.status === "units_added" && safeCode
        ? safeCount > 1
          ? `${safeCount} unit baru berhasil digabungkan ke buku yang sudah ada (mulai dari kode ${safeCode}).`
          : `Unit ${safeCode} berhasil digabungkan ke buku yang sudah ada.`
        : query.status === "copy_created" && safeCode
          ? `Kode buku ${safeCode} berhasil dibuat.`
          : query.status && statusText[query.status];
  const existingBookSummaries = books.map((book) => ({
    id: book.id,
    title: book.title,
    author: book.author,
    isbn: book.isbn,
    isArchived: book.isArchived,
    copiesCount: book.copies.length,
  }));
  return <><div className="admin-heading"><div><p className="admin-kicker">DASHBOARD ADMIN</p><h1>Kelola koleksi.</h1><p>Tambahkan buku (otomatis atau isi sendiri), kelola lokasi/status unit, dan pantau pinjaman aktif.</p></div><Link href="/dashboard" className="admin-back">← Dashboard</Link></div>{message && <FlashBanner key={`${query.status ?? ""}-${safeCode ?? ""}-${safeCount}`} message={message} className="admin-message" removeParams={ADMIN_BANNER_PARAMS} />}<section className="admin-panel"><div className="admin-list-heading"><h2>Pinjaman aktif</h2><span>{activeLoans.length} transaksi</span></div>{activeLoans.length === 0 ? <p>Belum ada peminjaman aktif.</p> : <div className="admin-loan-list">{activeLoans.map(loan=>{const overdue=currentOverdueDays(loan.dueAt);return <div className="admin-copy" key={loan.id}><div><strong>{loan.bookCopy.book.title} · {loan.bookCopy.copyCode}</strong><p>ID Pinjam: <code title={loan.id}>{shortLoanId(loan.id)}</code> · Peminjam: {loan.profile.name}{loan.profile.studentId ? ` (${loan.profile.studentId})` : ""} · Tenggat {formatIndonesianDate(loan.dueAt)}{overdue ? ` (Terlambat ${overdue} hari)` : ""}</p></div><form action={returnBookAction}><input type="hidden" name="loanId" value={loan.id} /><input type="hidden" name="copyCode" value={loan.bookCopy.copyCode} /><input type="hidden" name="returnTo" value="/admin" /><button className="admin-secondary">Proses kembali</button></form></div>})}</div>}</section><section className="admin-panel"><h2>Tambah judul buku</h2><p>Pilih <strong>Otomatis</strong> untuk langsung mendapat kode buku &amp; QR/NFC, atau <strong>Isi sendiri</strong> untuk mengatur tiap unit fisik.</p><AddBookForm key={query.status === "book_created" || query.status === "units_added" ? `${query.status}-${safeCode ?? ""}-${safeCount}` : "add-book-form"} existingBooks={existingBookSummaries} /></section><section className="admin-list"><div className="admin-list-heading"><h2>Daftar buku</h2><span>{books.length} judul</span></div>{books.length === 0 && <div className="admin-empty"><h3>Belum ada buku</h3><p>Isi formulir di atas untuk menambahkan judul pertama.</p></div>}{books.map(book=><article className="admin-panel" key={book.id}><div className="admin-book-header"><div><span className="admin-tag">{book.isArchived ? "Diarsipkan" : "Aktif"}</span><h3>{book.title}</h3><p>{book.author} · {book.copies.length} unit</p></div><form action={archiveBook}><input type="hidden" name="bookId" value={book.id} /><input type="hidden" name="archive" value={String(!book.isArchived)} /><button className="admin-secondary">{book.isArchived ? "Aktifkan lagi" : "Arsipkan"}</button></form></div><details className="admin-details"><summary>Ubah data buku</summary><form action={saveBook} className="admin-form"><input type="hidden" name="bookId" value={book.id} /><label>Judul<input name="title" defaultValue={book.title} required maxLength={200} /></label><label>Penulis<input name="author" defaultValue={book.author} required maxLength={150} /></label><label>ISBN<input name="isbn" defaultValue={book.isbn ?? ""} maxLength={32} /></label><label>Penerbit<input name="publisher" defaultValue={book.publisher ?? ""} maxLength={150} /></label><button className="admin-button">Simpan perubahan</button></form>{book.copies.length === 0 && <DeleteBook bookId={book.id} />}</details><div className="admin-copy-list"><h4>Status rinci</h4>{book.copies.length === 0 && <div className="admin-copy"><div><strong>Belum ada kode buku</strong><p>Buku ini ditambahkan sebelum fitur buat kode otomatis aktif.</p></div>{!book.isArchived && <form action={saveCopy}><input type="hidden" name="bookId" value={book.id} /><input type="hidden" name="status" value="AVAILABLE" /><button className="admin-button">Buat kode buku otomatis</button></form>}</div>}{book.copies.map(copy=>{const activeLoan=copy.loans[0];const statusLabel=copy.status==="BORROWED"?"Sedang dipinjam":statuses.find(s=>s.value===copy.status)?.label;return <div className="admin-copy" key={copy.id}><div><dl className="admin-unit-meta"><div><dt>Kode buku</dt><dd>{copy.copyCode}</dd></div><div><dt>Status</dt><dd>{statusLabel}</dd></div><div><dt>Lokasi</dt><dd>{copy.shelfLocation || "Belum ditentukan"}</dd></div><div><dt>ID Pinjam</dt><dd>{activeLoan ? <code title={activeLoan.id}>{shortLoanId(activeLoan.id)}</code> : "—"}</dd></div></dl>{activeLoan && <p className="admin-loan-hint">Dipinjam oleh {activeLoan.profile.name}{activeLoan.profile.studentId ? ` (${activeLoan.profile.studentId})` : ""} · Tenggat {formatIndonesianDate(activeLoan.dueAt)}{currentOverdueDays(activeLoan.dueAt) ? ` (Terlambat ${currentOverdueDays(activeLoan.dueAt)} hari)` : ""}</p>}<CopyTagLink copyCode={copy.copyCode} archived={book.isArchived} /></div>{copy.status === "BORROWED" ? <span className="admin-tag">Sedang dipinjam</span> : <details><summary>Ubah unit</summary><form action={saveCopy} className="admin-form"><input type="hidden" name="bookId" value={book.id} /><input type="hidden" name="copyId" value={copy.id} /><label>Kode buku<input name="copyCode" defaultValue={copy.copyCode} required maxLength={64} pattern="[A-Za-z0-9_-]+" /></label><label>Lokasi rak <span>(opsional)</span><input name="shelfLocation" defaultValue={copy.shelfLocation} maxLength={120} placeholder="Mis. Rak A-01" /></label><label>Status<select name="status" defaultValue={copy.status}>{statuses.map(s=><option value={s.value} key={s.value}>{s.label}</option>)}</select></label><button className="admin-button">Simpan</button></form>{copy._count.loans === 0 && <DeleteCopy copyId={copy.id} />}</details>}</div>})}</div>{!book.isArchived && book.copies.length > 0 && <details className="admin-details"><summary>Tambah unit lain (jika punya lebih dari 1 buku sama)</summary><form action={saveCopy} className="admin-form"><input type="hidden" name="bookId" value={book.id} /><label>Kode buku <span>(opsional, otomatis jika kosong)</span><input name="copyCode" maxLength={64} pattern="[A-Za-z0-9_-]+" placeholder="Otomatis: BK-001, BK-002..." /></label><label>Lokasi rak <span>(opsional)</span><input name="shelfLocation" maxLength={120} placeholder="Bisa diisi nanti" /></label><label>Status<select name="status">{statuses.map(s=><option value={s.value} key={s.value}>{s.label}</option>)}</select></label><button className="admin-button">Tambah unit</button></form></details>}</article>)}</section></>;
}
export default function AdminPage({ searchParams }: { searchParams: Promise<{ status?: string; code?: string; count?: string }> }) {
  return <main className="admin-page"><header className="admin-header"><Link href="/" className="admin-logo">TapIn<span>.</span></Link><span>RUANG PENGELOLA</span></header><div className="admin-container"><Suspense fallback={<p>Memuat dashboard...</p>}><Content searchParams={searchParams} /></Suspense></div></main>;
}
