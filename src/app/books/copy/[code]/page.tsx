import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { copyDetailPath, isValidCopyCode } from "@/lib/copy-code";
import { FlashBanner } from "@/components/ui/flash-banner";
import { getCurrentUser, getProfileByAuthUser } from "@/server/access";
import { LOAN_DURATION_DAYS } from "@/server/loan-policy";
import { formatIndonesianDate, currentOverdueDays } from "@/server/services/loans";
import { borrowBookAction, returnBookAction } from "./actions";

const TX_PARAMS = ["tx"];

const txMessages: Record<string, { tone: "ok" | "warn"; text: string }> = {
  borrowed: {
    tone: "ok",
    text: `Peminjaman berhasil dicatat untuk durasi ${LOAN_DURATION_DAYS} hari.`,
  },
  returned: {
    tone: "ok",
    text: "Pengembalian berhasil dicatat. Status eksemplar kembali tersedia.",
  },
  PROFILE_INCOMPLETE: {
    tone: "warn",
    text: "Lengkapi nama dan NIM di halaman profil sebelum meminjam buku.",
  },
  QUOTA_EXCEEDED: {
    tone: "warn",
    text: "Batas maksimal pinjaman aktif telah tercapai.",
  },
  ALREADY_BORROWED: {
    tone: "warn",
    text: "Buku sedang dipinjam pengguna lain.",
  },
  READING_ROOM_ONLY: {
    tone: "warn",
    text: "Eksemplar ini hanya untuk baca di tempat dan tidak dapat dipinjam keluar.",
  },
  MAINTENANCE: {
    tone: "warn",
    text: "Eksemplar ini sedang dalam perbaikan dan belum dapat dipinjam.",
  },
  ALREADY_RETURNED: {
    tone: "warn",
    text: "Pinjaman ini sudah dikembalikan.",
  },
  FORBIDDEN: {
    tone: "warn",
    text: "Anda tidak berwenang memproses pengembalian pinjaman ini.",
  },
  ERROR: {
    tone: "warn",
    text: "Transaksi belum dapat diproses. Silakan coba lagi.",
  },
};

async function CopyDetail({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ tx?: string }>;
}) {
  await connection();
  const [{ code }, query] = await Promise.all([params, searchParams]);
  if (!isValidCopyCode(code)) notFound();

  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(copyDetailPath(code))}`);

  const copy = await db.bookCopy.findUnique({
      where: { copyCode: code },
      select: {
        id: true,
        copyCode: true,
        shelfLocation: true,
        status: true,
        book: {
          select: {
            title: true,
            author: true,
            isbn: true,
            publisher: true,
            description: true,
            isArchived: true,
          },
        },
      },
    });

  if (!copy || copy.book.isArchived) notFound();

  const profile = user ? await getProfileByAuthUser(user.id) : null;
  const isAdmin = profile?.role === "ADMIN";
  const hasNim = Boolean(profile?.studentId);
  const activeLoan =
    user && copy.status === "BORROWED"
      ? await db.loan.findFirst({
          where: { bookCopyId: copy.id, status: "ACTIVE" },
          select: {
            id: true,
            userId: true,
            borrowedAt: true,
            dueAt: true,
            profile: { select: { name: true, studentId: true } },
          },
        })
      : null;

  const isBorrower = Boolean(user && activeLoan && activeLoan.userId === user.id);
  const statusLabel =
    copy.status === "AVAILABLE"
      ? "Tersedia"
      : copy.status === "BORROWED"
        ? "Sedang dipinjam"
        : copy.status === "READING_ROOM_ONLY"
          ? "Baca di tempat"
          : "Dalam perbaikan";
  const feedback = query.tx ? txMessages[query.tx] : null;
  const loginHref = `/login?next=${encodeURIComponent(copyDetailPath(copy.copyCode))}`;
  const daysLate = activeLoan ? currentOverdueDays(activeLoan.dueAt) : 0;

  return (
    <article className="catalog-detail">
      <span className={`catalog-status is-${copy.status.toLowerCase()}`}>
        {statusLabel}
      </span>
      <h1>{copy.book.title}</h1>
      <p className="catalog-author">oleh {copy.book.author}</p>
      {copy.book.description && (
        <p className="catalog-description">{copy.book.description}</p>
      )}

      {feedback && (
        <FlashBanner
          key={query.tx ?? feedback.text}
          message={feedback.text}
          className={`tx-banner ${feedback.tone === "ok" ? "is-ok" : "is-warn"}`}
          removeParams={TX_PARAMS}
        />
      )}

      <dl className="catalog-facts">
        <div>
          <dt>Kode eksemplar</dt>
          <dd>{copy.copyCode}</dd>
        </div>
        <div>
          <dt>Lokasi rak</dt>
          <dd>{copy.shelfLocation || "Belum ditentukan"}</dd>
        </div>
        {copy.book.isbn && (
          <div>
            <dt>ISBN</dt>
            <dd>{copy.book.isbn}</dd>
          </div>
        )}
        {copy.book.publisher && (
          <div>
            <dt>Penerbit</dt>
            <dd>{copy.book.publisher}</dd>
          </div>
        )}
      </dl>

      {copy.status === "AVAILABLE" && (
        <div className="catalog-action-box">
          {!user ? (
            <>
              <p className="catalog-notice">
                Buku tersedia. Masuk dan lengkapi NIM untuk meminjam buku ini ({LOAN_DURATION_DAYS}{" "}
                hari).
              </p>
              <Link href={loginHref} className="catalog-action-btn">
                Masuk untuk meminjam ↗
              </Link>
            </>
          ) : !hasNim ? (
            <>
              <p className="catalog-notice">
                Lengkapi nama dan NIM pada profil Anda sebelum meminjam buku.
              </p>
              <Link href="/profile" className="catalog-action-btn">
                Lengkapi profil &amp; NIM ↗
              </Link>
            </>
          ) : (
            <form action={borrowBookAction}>
              <input type="hidden" name="copyCode" value={copy.copyCode} />
              <p className="catalog-action-note">
                Durasi peminjaman: <strong>{LOAN_DURATION_DAYS} hari</strong> (tenggat dihitung
                otomatis oleh server).
              </p>
              <button type="submit" className="catalog-action-btn">
                Pinjam buku
              </button>
            </form>
          )}
        </div>
      )}

      {copy.status === "BORROWED" && (
        <div className="catalog-action-box">
          {isBorrower && activeLoan ? (
            <form action={returnBookAction}>
              <input type="hidden" name="loanId" value={activeLoan.id} />
              <input type="hidden" name="copyCode" value={copy.copyCode} />
              <input type="hidden" name="returnTo" value={copyDetailPath(copy.copyCode)} />
              <p className="catalog-notice">
                Anda sedang meminjam eksemplar ini. Tenggat pengembalian:{" "}
                <strong>{formatIndonesianDate(activeLoan.dueAt)}</strong>
                {daysLate ? ` (Terlambat ${daysLate} hari)` : ""}.
              </p>
              <button type="submit" className="catalog-action-btn">
                Kembalikan buku
              </button>
            </form>
          ) : isAdmin && activeLoan ? (
            <form action={returnBookAction}>
              <input type="hidden" name="loanId" value={activeLoan.id} />
              <input type="hidden" name="copyCode" value={copy.copyCode} />
              <input type="hidden" name="returnTo" value={copyDetailPath(copy.copyCode)} />
              <p className="catalog-notice">
                Sedang dipinjam oleh <strong>{activeLoan.profile.name}</strong>
                {activeLoan.profile.studentId ? ` (${activeLoan.profile.studentId})` : ""}. Tenggat:{" "}
                <strong>{formatIndonesianDate(activeLoan.dueAt)}</strong>
                {daysLate ? ` (Terlambat ${daysLate} hari)` : ""}.
              </p>
              <button type="submit" className="catalog-action-btn">
                Proses pengembalian (admin)
              </button>
            </form>
          ) : (
            <p className="catalog-notice">
              Buku sedang dipinjam. Periksa kembali nanti atau pilih eksemplar lain di katalog.
            </p>
          )}
        </div>
      )}

      {copy.status === "READING_ROOM_ONLY" && (
        <p className="catalog-notice">
          Eksemplar ini hanya tersedia untuk dibaca di tempat dan tidak dapat dipinjam keluar.
        </p>
      )}

      {copy.status === "MAINTENANCE" && (
        <p className="catalog-notice">
          Eksemplar ini sedang dalam perbaikan dan belum dapat dipinjam.
        </p>
      )}

      <div className="catalog-footer-links">
        <Link href="/books" className="catalog-back">
          ← Kembali ke katalog
        </Link>
        {user && (
          <Link href="/loans" className="catalog-back">
            Pinjaman saya ↗
          </Link>
        )}
      </div>
    </article>
  );
}

export default function CopyPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ tx?: string }>;
}) {
  return (
    <main className="catalog-page">
      <header className="catalog-header">
        <Link href="/" className="catalog-logo">
          tapin<span>.</span>
        </Link>
        <nav className="scan-nav" aria-label="Navigasi detail buku">
          <Link href="/scan">Scan NFC/QR</Link>
          <Link href="/books">Katalog ↗</Link>
        </nav>
      </header>
      <div className="catalog-container">
        <Suspense fallback={<p>Memuat informasi buku...</p>}>
          <CopyDetail params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
