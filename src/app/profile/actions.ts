"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/server/access";

export type ProfileState = { message: string };
export async function saveProfile(_previous: ProfileState, form: FormData): Promise<ProfileState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const name = String(form.get("name") ?? "").trim();
  const studentId = String(form.get("studentId") ?? "").trim();
  if (name.length < 2 || name.length > 100 || !/^[a-zA-Z0-9-]{3,30}$/.test(studentId)) {
    return { message: "Isi nama 2–100 karakter dan NIM 3–30 karakter (huruf, angka, atau tanda hubung)." };
  }
  try {
    await db.profile.upsert({
      where: { authUserId: user.id },
      create: { authUserId: user.id, name, studentId },
      update: { name, studentId },
    });
  } catch {
    return { message: "Profil belum tersimpan. Pastikan NIM belum digunakan dan coba lagi." };
  }
  revalidatePath("/");
  revalidatePath("/profile");
  return { message: "Profil berhasil disimpan." };
}
