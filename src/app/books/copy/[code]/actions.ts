"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { copyDetailPath, isValidCopyCode } from "@/lib/copy-code";
import { getCurrentUser, getProfileByAuthUser } from "@/server/access";
import { borrowCopy, returnLoan } from "@/server/services/loans";

function revalidateCirculation() {
  revalidatePath("/admin");
  revalidatePath("/books");
  revalidatePath("/books/copy/[code]", "page");
  revalidatePath("/loans");
  revalidatePath("/dashboard");
}

function safeReturnPath(raw: FormDataEntryValue | null, fallback: string): string {
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (trimmed === "/loans" || trimmed === "/admin") return trimmed;
  if (/^\/books\/copy\/[A-Za-z0-9_-]{1,64}$/.test(trimmed)) return trimmed;
  return fallback;
}

function withTxParam(path: string, key: "tx" | "status", code: string): string {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}${key}=${encodeURIComponent(code)}`;
}

export async function borrowBookAction(formData: FormData) {
  const rawCode = formData.get("copyCode");
  const copyCode = typeof rawCode === "string" ? rawCode.trim() : "";
  if (!isValidCopyCode(copyCode)) {
    redirect("/books");
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(copyDetailPath(copyCode))}`);
  }

  const result = await borrowCopy({ copyCode, authUserId: user.id });
  revalidateCirculation();

  if (result.ok) {
    redirect(withTxParam(copyDetailPath(copyCode), "tx", "borrowed"));
  }
  redirect(withTxParam(copyDetailPath(copyCode), "tx", result.code));
}

export async function returnBookAction(formData: FormData) {
  const rawLoanId = formData.get("loanId");
  const loanId = typeof rawLoanId === "string" ? rawLoanId.trim() : "";
  const rawCopyCode = formData.get("copyCode");
  const copyCode = typeof rawCopyCode === "string" ? rawCopyCode.trim() : "";
  const fallback = isValidCopyCode(copyCode) ? copyDetailPath(copyCode) : "/loans";
  const target = safeReturnPath(formData.get("returnTo"), fallback);

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(target)}`);
  }

  const profile = await getProfileByAuthUser(user.id);
  const result = await returnLoan({
    loanId,
    actorAuthUserId: user.id,
    isAdmin: profile?.role === "ADMIN",
  });
  revalidateCirculation();

  const paramKey = target === "/admin" ? "status" : "tx";
  if (result.ok) {
    redirect(withTxParam(target, paramKey, "returned"));
  }
  redirect(withTxParam(target, paramKey, result.code));
}
