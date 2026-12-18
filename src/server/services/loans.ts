import "server-only";
import { db } from "@/lib/db";
import { isValidCopyCode } from "@/lib/copy-code";
import { overdueDays } from "@/lib/overdue";
import {
  ALLOW_ADMIN_RETURN,
  LOAN_DURATION_DAYS,
  MAX_ACTIVE_LOANS_PER_USER,
} from "@/server/loan-policy";

export type TxResult =
  | { ok: true; loanId: string; copyCode: string; dueAt?: Date }
  | {
      ok: false;
      code:
        | "INVALID_CODE"
        | "INVALID_ID"
        | "PROFILE_INCOMPLETE"
        | "QUOTA_EXCEEDED"
        | "NOT_FOUND"
        | "ALREADY_BORROWED"
        | "READING_ROOM_ONLY"
        | "MAINTENANCE"
        | "ALREADY_RETURNED"
        | "FORBIDDEN"
        | "ERROR";
      message: string;
    };

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isPrismaUniqueError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: unknown }).code === "P2002"
  );
}

export async function borrowCopy({
  copyCode,
  authUserId,
}: {
  copyCode: string;
  authUserId: string;
}): Promise<TxResult> {
  const code = copyCode.trim();
  if (!isValidCopyCode(code)) {
    return { ok: false, code: "INVALID_CODE", message: "Kode eksemplar tidak valid." };
  }
  if (!UUID_PATTERN.test(authUserId)) {
    return { ok: false, code: "INVALID_ID", message: "Identitas pengguna tidak valid." };
  }

  try {
    return await db.$transaction(async (tx): Promise<TxResult> => {
      // Kunci baris profil agar pemeriksaan kuota (ketika nanti diaktifkan) aman dari race condition.
      const profiles = await tx.$queryRaw<
        Array<{ authUserId: string; studentId: string | null }>
      >`SELECT "authUserId", "studentId" FROM "Profile" WHERE "authUserId" = ${authUserId}::uuid FOR UPDATE`;

      const profile = profiles[0];
      if (!profile || !profile.studentId) {
        return {
          ok: false,
          code: "PROFILE_INCOMPLETE",
          message: "Lengkapi profil dan NIM terlebih dahulu sebelum meminjam buku.",
        };
      }

      if (MAX_ACTIVE_LOANS_PER_USER !== null) {
        const activeCount = await tx.loan.count({
          where: { userId: authUserId, status: "ACTIVE" },
        });
        if (activeCount >= MAX_ACTIVE_LOANS_PER_USER) {
          return {
            ok: false,
            code: "QUOTA_EXCEEDED",
            message: `Batas maksimal pinjaman aktif (${MAX_ACTIVE_LOANS_PER_USER} buku) telah tercapai.`,
          };
        }
      }

      // Lock the title first, matching archiveBook, so archival and borrowing cannot race.
      await tx.$queryRaw`SELECT b."id" FROM "Book" b JOIN "BookCopy" c ON c."bookId" = b."id" WHERE c."copyCode" = ${code} FOR UPDATE OF b`;

      // Kunci baris eksemplar agar dua peminjam bersamaan tidak dapat meminjam buku yang sama.
      const copies = await tx.$queryRaw<
        Array<{
          id: string;
          status: string;
          isArchived: boolean;
        }>
      >`SELECT c."id", c."status"::text AS "status", b."isArchived"
        FROM "BookCopy" c
        JOIN "Book" b ON b."id" = c."bookId"
        WHERE c."copyCode" = ${code}
        FOR UPDATE OF c`;

      const copy = copies[0];
      if (!copy || copy.isArchived) {
        return {
          ok: false,
          code: "NOT_FOUND",
          message: "Kode buku tidak ditemukan atau tidak lagi tersedia di katalog.",
        };
      }
      if (copy.status === "BORROWED") {
        return {
          ok: false,
          code: "ALREADY_BORROWED",
          message: "Buku sedang dipinjam pengguna lain.",
        };
      }
      if (copy.status === "READING_ROOM_ONLY") {
        return {
          ok: false,
          code: "READING_ROOM_ONLY",
          message: "Eksemplar ini hanya untuk baca di tempat dan tidak dapat dipinjam keluar.",
        };
      }
      if (copy.status !== "AVAILABLE") {
        return {
          ok: false,
          code: "MAINTENANCE",
          message: "Eksemplar ini sedang dalam perbaikan dan belum dapat dipinjam.",
        };
      }

      const updated = await tx.bookCopy.updateMany({
        where: { id: copy.id, status: "AVAILABLE" },
        data: { status: "BORROWED" },
      });
      if (updated.count !== 1) {
        return {
          ok: false,
          code: "ALREADY_BORROWED",
          message: "Buku baru saja dipinjam pengguna lain.",
        };
      }

      const borrowedAt = new Date();
      const dueAt = new Date(
        borrowedAt.getTime() + LOAN_DURATION_DAYS * 24 * 60 * 60 * 1000,
      );

      const loan = await tx.loan.create({
        data: {
          userId: authUserId,
          bookCopyId: copy.id,
          borrowedAt,
          dueAt,
          status: "ACTIVE",
        },
        select: { id: true, dueAt: true },
      });

      return { ok: true, loanId: loan.id, copyCode: code, dueAt: loan.dueAt };
    });
  } catch (err) {
    if (isPrismaUniqueError(err)) {
      return {
        ok: false,
        code: "ALREADY_BORROWED",
        message: "Buku sedang dipinjam pengguna lain.",
      };
    }
    return {
      ok: false,
      code: "ERROR",
      message: "Transaksi peminjaman belum dapat diproses. Coba lagi.",
    };
  }
}

export async function returnLoan({
  loanId,
  actorAuthUserId,
  isAdmin,
}: {
  loanId: string;
  actorAuthUserId: string;
  isAdmin: boolean;
}): Promise<TxResult> {
  if (!UUID_PATTERN.test(loanId) || !UUID_PATTERN.test(actorAuthUserId)) {
    return { ok: false, code: "INVALID_ID", message: "ID transaksi tidak valid." };
  }

  try {
    return await db.$transaction(async (tx): Promise<TxResult> => {
      const loans = await tx.$queryRaw<
        Array<{
          id: string;
          userId: string;
          bookCopyId: string;
          status: string;
          copyCode: string;
        }>
      >`SELECT l."id", l."userId", l."bookCopyId", l."status"::text AS "status", c."copyCode"
        FROM "Loan" l
        JOIN "BookCopy" c ON c."id" = l."bookCopyId"
        WHERE l."id" = ${loanId}::uuid
        FOR UPDATE OF l, c`;

      const loan = loans[0];
      if (!loan) {
        return { ok: false, code: "NOT_FOUND", message: "Transaksi tidak ditemukan." };
      }
      if (loan.status !== "ACTIVE") {
        return {
          ok: false,
          code: "ALREADY_RETURNED",
          message: "Pinjaman ini sudah dikembalikan.",
        };
      }
      if (loan.userId !== actorAuthUserId && !(ALLOW_ADMIN_RETURN && isAdmin)) {
        return {
          ok: false,
          code: "FORBIDDEN",
          message: "Anda tidak berwenang memproses pengembalian pinjaman ini.",
        };
      }

      const returnedAt = new Date();
      const updatedLoan = await tx.loan.updateMany({
        where: { id: loan.id, status: "ACTIVE" },
        data: { status: "RETURNED", returnedAt },
      });
      if (updatedLoan.count !== 1) {
        return {
          ok: false,
          code: "ALREADY_RETURNED",
          message: "Pinjaman ini sudah dikembalikan.",
        };
      }

      await tx.bookCopy.updateMany({
        where: { id: loan.bookCopyId, status: "BORROWED" },
        data: { status: "AVAILABLE" },
      });

      return { ok: true, loanId: loan.id, copyCode: loan.copyCode };
    });
  } catch {
    return {
      ok: false,
      code: "ERROR",
      message: "Pengembalian belum dapat diproses. Coba lagi.",
    };
  }
}

export function isLoanOverdue(dueAt: Date): boolean {
  return dueAt.getTime() < Date.now();
}

export function currentOverdueDays(dueAt: Date): number {
  return overdueDays(dueAt, new Date());
}

export function formatIndonesianDate(value: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(value);
}
