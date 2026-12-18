import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { copyDetailPath } from "@/lib/copy-code";
import { FlashBanner } from "@/components/ui/flash-banner";
import { getCurrentUser } from "@/server/access";
import { formatIndonesianDate, currentOverdueDays } from "@/server/services/loans";
import { overdueDays } from "@/lib/overdue";
import { returnBookAction } from "@/app/books/copy/[code]/actions";

const TX_PARAMS = ["tx"];

const txMessages: Record<string, { tone: "ok" | "warn"; text: string }> = {
  returned: {
    tone: "ok",
    text: "Pengembalian berhasil dicatat. Terima kasih telah mengembalikan buku.",
  },
  ALREADY_RETURNED: {
    tone: "warn",
    text: "Pinjaman ini sudah dikembalikan sebelumnya.",
  },
  FORBIDDEN: {
    tone: "warn",
    text: "Anda tidak berwenang memproses pengembalian pinjaman ini.",
  },
  ERROR: {
    tone: "warn",
    text: "Pengembalian belum dapat diproses. Coba lagi.",
  },
};

async function LoansContent({
  searchParams,
}: {
  searchParams: Promise<{ tx?: string }>;
}) {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [loans, query] = await Promise.all([
    db.loan.findMany({
      where: { userId: user.id },
      orderBy: [{ status: "asc" }, { borrowedAt: "desc" }],
      select: {
        id: true,
        borrowedAt: true,
        dueAt: true,
        returnedAt: true,
        status: true,
        bookCopy: {
          select: {
            copyCode: true,
            shelfLocation: true,
            book: { select: { title: true, author: true } },
          },
        },
      },
      take: 100,
    }),
    searchParams,
  ]);

  const activeLoans = loans.filter((l) => l.status === "ACTIVE");
  const historyLoans = loans.filter((l) => l.status === "RETURNED");
  const feedback = query.tx ? txMessages[query.tx] : null;

  return (
    <>
      {feedback && (
        <FlashBanner
          key={query.tx ?? feedback.text}
          message={feedback.text}
          className={`tx-banner ${feedback.tone === "ok" ? "is-ok" : "is-warn"}`}
          removeParams={TX_PARAMS}
        />
      )}

      <section className="loan-section">
        <div className="loan-section-head">
          <h2>Pinjaman aktif</h2>
          <span>{activeLoans.length} buku</span>
        </div>
        <p className="loan-empty-note">Hari keterlambatan dihitung dari waktu tenggat; setiap bagian dari 24 jam dihitung satu hari. Nominal denda belum ditetapkan.</p>
        {activeLoans.length === 0 ? (
          <div className="catalog-empty">
            <h3>Tidak ada pinjaman aktif</h3>
            <p>
              Pindai stiker NFC atau QR code pada buku untuk mulai meminjam.
            </p>
            <Link href="/scan" className="catalog-back">
              Buka pemindai NFC/QR ↗
            </Link>
          </div>
        ) : (
          <div className="loan-list">
            {activeLoans.map((loan) => {
              const overdue = currentOverdueDays(loan.dueAt);
              return (
                <article key={loan.id} className="loan-card">
                  <div>
                    <div className="loan-tags">
                      <span className={`catalog-status ${overdue ? "is-overdue" : "is-borrowed"}`}>
                        {overdue ? `Terlambat ${overdue} hari` : "Aktif"}
                      </span>
                      <span className="loan-code">{loan.bookCopy.copyCode}</span>
                    </div>
                    <h3>{loan.bookCopy.book.title}</h3>
                    <p className="loan-meta">
                      {loan.bookCopy.book.author}
                      {loan.bookCopy.shelfLocation ? ` · ${loan.bookCopy.shelfLocation}` : ""}
                    </p>
                    <p className="loan-dates">
                      Dipinjam {formatIndonesianDate(loan.borrowedAt)} · Tenggat{" "}
                      <strong>{formatIndonesianDate(loan.dueAt)}</strong>
                    </p>
                  </div>
                  <div className="loan-actions">
                    <Link href={copyDetailPath(loan.bookCopy.copyCode)} className="loan-link">
                      Detail ↗
                    </Link>
                    <form action={returnBookAction}>
                      <input type="hidden" name="loanId" value={loan.id} />
                      <input type="hidden" name="copyCode" value={loan.bookCopy.copyCode} />
                      <input type="hidden" name="returnTo" value="/loans" />
                      <button type="submit" className="catalog-action-btn">
                        Kembalikan
                      </button>
                    </form>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="loan-section">
        <div className="loan-section-head">
          <h2>Riwayat pengembalian</h2>
          <span>{historyLoans.length} transaksi</span>
        </div>
        {historyLoans.length === 0 ? (
          <p className="loan-empty-note">Belum ada riwayat peminjaman yang selesai.</p>
        ) : (
          <div className="loan-list">
            {historyLoans.map((loan) => (
              <article key={loan.id} className="loan-card is-history">
                <div>
                  <div className="loan-tags">
                    <span className="catalog-status is-available">Dikembalikan</span>
                    <span className="loan-code">{loan.bookCopy.copyCode}</span>
                  </div>
                  <h3>{loan.bookCopy.book.title}</h3>
                  <p className="loan-dates">
                    Dipinjam {formatIndonesianDate(loan.borrowedAt)} · Dikembalikan{" "}
                    {loan.returnedAt ? formatIndonesianDate(loan.returnedAt) : "—"}
                  </p>
                  {loan.returnedAt && overdueDays(loan.dueAt, loan.returnedAt) > 0 && <p className="loan-dates">Terlambat {overdueDays(loan.dueAt, loan.returnedAt)} hari saat dikembalikan.</p>}
                </div>
                <Link href={copyDetailPath(loan.bookCopy.copyCode)} className="loan-link">
                  Lihat buku ↗
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default function LoansPage({
  searchParams,
}: {
  searchParams: Promise<{ tx?: string }>;
}) {
  return (
    <main className="catalog-page">
      <header className="catalog-header">
        <Link href="/" className="catalog-logo">
          tapin<span>.</span>
        </Link>
        <nav className="scan-nav" aria-label="Navigasi pinjaman">
          <Link href="/scan">Scan NFC/QR</Link>
          <Link href="/books">Katalog</Link>
          <Link href="/dashboard">Dashboard ↗</Link>
        </nav>
      </header>
      <div className="catalog-container">
        <p className="catalog-label">SIRKULASI PRIBADI</p>
        <h1>Pinjaman saya.</h1>
        <p className="catalog-intro">
          Pantau buku yang sedang kamu pinjam, tenggat pengembalian, dan riwayat selesai.
        </p>
        <Suspense fallback={<p>Memuat daftar pinjaman...</p>}>
          <LoansContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
