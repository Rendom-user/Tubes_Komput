"use server";
import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { isValidCopyCode } from "@/lib/copy-code";
import { getAdmin } from "@/server/access";
import type { Prisma } from "@/generated/prisma/client";

async function authorize() {
  if (!(await getAdmin())) throw new Error("Tidak memiliki akses admin.");
}
function text(form: FormData, name: string, max: number) {
  const value = form.get(name);
  if (typeof value !== "string") throw new Error("Data tidak valid.");
  const result = value.trim();
  if (result.length > max) throw new Error("Data terlalu panjang.");
  return result;
}
function optionalText(form: FormData, name: string, max: number) {
  const value = form.get(name);
  if (value === null) return "";
  if (typeof value !== "string") throw new Error("Data tidak valid.");
  const result = value.trim();
  if (result.length > max) throw new Error("Data terlalu panjang.");
  return result;
}
function id(form: FormData, name: string) {
  const value = text(form, name, 36);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) throw new Error("ID tidak valid.");
  return value;
}
function finish(status: string, code?: string, count?: number): never {
  revalidatePath("/admin");
  revalidatePath("/books");
  revalidatePath("/books/copy/[code]", "page");
  const params = new URLSearchParams({ status });
  if (code && isValidCopyCode(code)) params.set("code", code);
  if (count && Number.isInteger(count) && count > 1 && count <= 20) params.set("count", String(count));
  redirect(`/admin?${params.toString()}`);
}

function isUniqueViolation(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: unknown }).code === "P2002"
  );
}

async function createCopyWithAutoCode(
  bookId: string,
  shelfLocation: string,
  status: "AVAILABLE" | "READING_ROOM_ONLY" | "MAINTENANCE",
  client: Prisma.TransactionClient | typeof db = db,
): Promise<string> {
  const existing = await client.bookCopy.findMany({
    where: { copyCode: { startsWith: "BK-" } },
    select: { copyCode: true },
  });
  let maxNum = 0;
  for (const row of existing) {
    const match = /^BK-(\d+)$/.exec(row.copyCode);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isSafeInteger(parsed) && parsed > maxNum) maxNum = parsed;
    }
  }
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = `BK-${String(maxNum + 1 + attempt).padStart(3, "0")}`;
    try {
      await client.bookCopy.create({
        data: { bookId, copyCode: candidate, shelfLocation, status },
      });
      return candidate;
    } catch (err) {
      // PostgreSQL aborts an interactive transaction after a constraint error.
      // Roll back the complete batch instead of attempting another query in it.
      if (client !== db || !isUniqueViolation(err)) throw err;
    }
  }
  const fallback = `BK-${randomBytes(3).toString("hex").toUpperCase()}`;
  await client.bookCopy.create({
    data: { bookId, copyCode: fallback, shelfLocation, status },
  });
  return fallback;
}

type UnitStatus = "AVAILABLE" | "READING_ROOM_ONLY" | "MAINTENANCE";
type ParsedUnitInput = {
  copyCode: string;
  shelfLocation: string;
  status: UnitStatus;
};

const VALID_UNIT_STATUSES = new Set<string>([
  "AVAILABLE",
  "READING_ROOM_ONLY",
  "MAINTENANCE",
]);

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function parseUnitSpecs(form: FormData): ParsedUnitInput[] {
  const unitMode = optionalText(form, "unitMode", 10) || "auto";
  if (unitMode === "manual") {
    const rawJson = optionalText(form, "customUnits", 12000);
    if (!rawJson) throw new Error("Data unit rinci tidak ditemukan.");
    const parsed: unknown = JSON.parse(rawJson);
    if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > 20) {
      throw new Error("Jumlah unit manual harus 1 sampai 20.");
    }
    const seenCodes = new Set<string>();
    return parsed.map((item) => {
      if (typeof item !== "object" || item === null) {
        throw new Error("Baris unit tidak valid.");
      }
      const record = item as Record<string, unknown>;
      const rawCode = typeof record.copyCode === "string" ? record.copyCode.trim() : "";
      const rawLoc =
        typeof record.shelfLocation === "string" ? record.shelfLocation.trim() : "";
      const rawStatus = typeof record.status === "string" ? record.status.trim() : "";
      if (rawCode) {
        if (!isValidCopyCode(rawCode)) throw new Error("Kode buku manual tidak valid.");
        const key = rawCode.toLowerCase();
        if (seenCodes.has(key)) throw new Error("Kode buku duplikat pada isian.");
        seenCodes.add(key);
      }
      if (rawLoc.length > 120) throw new Error("Lokasi rak terlalu panjang.");
      if (!VALID_UNIT_STATUSES.has(rawStatus)) throw new Error("Status unit tidak valid.");
      return {
        copyCode: rawCode,
        shelfLocation: rawLoc,
        status: rawStatus as UnitStatus,
      };
    });
  }

  const shelfLocation = optionalText(form, "shelfLocation", 120);
  const rawCount = optionalText(form, "copiesCount", 2);
  const parsedCount = rawCount ? Number.parseInt(rawCount, 10) : 1;
  if (
    !Number.isInteger(parsedCount) ||
    parsedCount < 1 ||
    parsedCount > 20 ||
    (rawCount && String(parsedCount) !== rawCount)
  ) {
    throw new Error("Jumlah unit harus 1 sampai 20.");
  }
  const rawStatus = optionalText(form, "initialStatus", 32) || "AVAILABLE";
  if (!VALID_UNIT_STATUSES.has(rawStatus)) throw new Error("Status unit tidak valid.");
  return Array.from({ length: parsedCount }, () => ({
    copyCode: "",
    shelfLocation,
    status: rawStatus as UnitStatus,
  }));
}

async function createUnitsForBook(
  bookId: string,
  specs: ParsedUnitInput[],
  client: Prisma.TransactionClient,
): Promise<{ firstCode: string; count: number }> {
  let firstCode = "";
  let count = 0;
  for (const spec of specs) {
    let code: string;
    if (spec.copyCode) {
      await client.bookCopy.create({
        data: {
          bookId,
          copyCode: spec.copyCode,
          shelfLocation: spec.shelfLocation,
          status: spec.status,
        },
      });
      code = spec.copyCode;
    } else {
      code = await createCopyWithAutoCode(bookId, spec.shelfLocation, spec.status, client);
    }
    if (!firstCode) firstCode = code;
    count++;
  }
  return { firstCode, count };
}

export async function saveBook(form: FormData) {
  await authorize();
  let outcome:
    | "saved"
    | "book_created"
    | "units_added"
    | "duplicate_code"
    | "duplicate_book"
    | "book_error" = "saved";
  let createdCode: string | undefined;
  let createdCount = 0;
  try {
    const bookId = optionalText(form, "bookId", 36);
    if (bookId) {
      const title = text(form, "title", 200), author = text(form, "author", 150);
      const isbn = optionalText(form, "isbn", 32), publisher = optionalText(form, "publisher", 150);
      if (!title || !author) throw new Error("Judul dan penulis wajib diisi.");
      await db.book.update({ where: { id: id(form, "bookId") }, data: { title, author, isbn: isbn || null, publisher: publisher || null } });
    } else {
      const specs = parseUnitSpecs(form);
      const manualCodes = specs.map((s) => s.copyCode).filter(Boolean);
      if (manualCodes.length > 0) {
        const taken = await db.bookCopy.findFirst({
          where: { copyCode: { in: manualCodes } },
          select: { id: true },
        });
        if (taken) {
          outcome = "duplicate_code";
        }
      }

      if (outcome === "saved") {
        const targetBookIdRaw = optionalText(form, "targetBookId", 36);
        if (targetBookIdRaw) {
          const targetId = id(form, "targetBookId");
          const targetBook = await db.book.findUnique({
            where: { id: targetId },
            select: { id: true, isArchived: true },
          });
          if (!targetBook || targetBook.isArchived) {
            outcome = "book_error";
          } else {
            const added = await db.$transaction(async (tx) => {
              const target = await tx.book.findFirst({ where: { id: targetBook.id, isArchived: false }, select: { id: true } });
              if (!target) throw new Error("Judul tidak tersedia.");
              return createUnitsForBook(target.id, specs, tx);
            });
            outcome = "units_added";
            createdCode = added.firstCode;
            createdCount = added.count;
          }
        } else {
          const title = text(form, "title", 200), author = text(form, "author", 150);
          const isbn = optionalText(form, "isbn", 32), publisher = optionalText(form, "publisher", 150);
          if (!title || !author) throw new Error("Judul dan penulis wajib diisi.");

          const allowDuplicate = optionalText(form, "allowDuplicate", 1) === "1";
          if (!allowDuplicate) {
            const activeBooks = await db.book.findMany({
              where: { isArchived: false },
              select: { title: true, author: true, isbn: true },
            });
            const normTitle = normalizeText(title);
            const normAuthor = normalizeText(author);
            const normIsbn = normalizeText(isbn);
            const duplicate = activeBooks.find((existing) => {
              if (normIsbn && existing.isbn && normalizeText(existing.isbn) === normIsbn) {
                return true;
              }
              return (
                normalizeText(existing.title) === normTitle &&
                normalizeText(existing.author) === normAuthor
              );
            });
            if (duplicate) outcome = "duplicate_book";
          }

          if (outcome === "saved") {
            const added = await db.$transaction(async (tx) => {
              const created = await tx.book.create({
                data: { title, author, isbn: isbn || null, publisher: publisher || null },
                select: { id: true },
              });
              return createUnitsForBook(created.id, specs, tx);
            });
            outcome = "book_created";
            createdCode = added.firstCode;
            createdCount = added.count;
          }
        }
      }
    }
  } catch (err) {
    outcome = isUniqueViolation(err) ? "duplicate_code" : "book_error";
  }
  if (outcome === "book_created" || outcome === "units_added") {
    finish(outcome, createdCode, createdCount);
  }
  finish(outcome);
}

export async function archiveBook(form: FormData) {
  await authorize();
  let changed = false;
  try {
    const bookId = id(form, "bookId");
    const archive = text(form, "archive", 5) === "true";
    const result = await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "Book" WHERE "id" = ${bookId}::uuid FOR UPDATE`;
      return tx.book.updateMany({ where: { id: bookId, ...(archive ? { copies: { none: { OR: [{ status: "BORROWED" }, { loans: { some: { status: "ACTIVE" } } }] } } } : {}) }, data: { isArchived: archive } });
    });
    changed = result.count === 1;
  } catch { finish("book_error"); }
  finish(changed ? "saved" : "archive_blocked");
}

export async function saveCopy(form: FormData) {
  await authorize();
  let changed = false;
  let createdCode: string | undefined;
  try {
    const bookId = id(form, "bookId");
    const copyCode = optionalText(form, "copyCode", 64);
    const shelfLocation = optionalText(form, "shelfLocation", 120);
    const status = text(form, "status", 32);
    if (!["AVAILABLE", "READING_ROOM_ONLY", "MAINTENANCE"].includes(status)) {
      throw new Error("Status eksemplar tidak valid.");
    }
    const allowed = status as "AVAILABLE" | "READING_ROOM_ONLY" | "MAINTENANCE";
    const copyId = optionalText(form, "copyId", 36);
    if (copyId) {
      if (!isValidCopyCode(copyCode)) throw new Error("Kode eksemplar tidak valid.");
      const result = await db.bookCopy.updateMany({ where: { id: id(form, "copyId"), bookId, status: { not: "BORROWED" }, loans: { none: { status: "ACTIVE" } } }, data: { copyCode, shelfLocation, status: allowed } });
      changed = result.count === 1;
    } else {
      const book = await db.book.findUnique({ where: { id: bookId }, select: { isArchived: true } });
      if (!book || book.isArchived) throw new Error("Judul tidak tersedia.");
      if (copyCode) {
        if (!isValidCopyCode(copyCode)) throw new Error("Kode eksemplar tidak valid.");
        await db.bookCopy.create({ data: { bookId, copyCode, shelfLocation, status: allowed } });
        createdCode = copyCode;
      } else {
        createdCode = await createCopyWithAutoCode(bookId, shelfLocation, allowed);
      }
      changed = true;
    }
  } catch { finish("copy_error"); }
  if (createdCode) finish("copy_created", createdCode);
  finish(changed ? "saved" : "copy_blocked");
}

export async function deleteCopy(form: FormData) {
  await authorize();
  let changed = false;
  try {
    const result = await db.bookCopy.deleteMany({ where: { id: id(form, "copyId"), status: { not: "BORROWED" }, loans: { none: {} } } });
    changed = result.count === 1;
  } catch { finish("copy_error"); }
  finish(changed ? "saved" : "delete_blocked");
}

export async function deleteBook(form: FormData) {
  await authorize();
  let changed = false;
  try {
    const result = await db.book.deleteMany({ where: { id: id(form, "bookId"), copies: { none: {} } } });
    changed = result.count === 1;
  } catch { finish("book_error"); }
  finish(changed ? "saved" : "book_delete_blocked");
}
