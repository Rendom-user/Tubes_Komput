"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  const { error } = await (await createClient()).auth.signOut();
  if (error) throw new Error("Gagal keluar. Coba lagi.");
  revalidatePath("/");
  redirect("/");
}
