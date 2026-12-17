import "server-only";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";

export async function getCurrentUser() {
  const { data, error } = await (await createClient()).auth.getUser();
  return error ? null : data.user;
}

export async function getProfileByAuthUser(userId: string) {
  return db.profile.findUnique({ where: { authUserId: userId } });
}

export async function getAdmin() {
  const user = await getCurrentUser();
  if (!user) return null;
  const profile = await getProfileByAuthUser(user.id);
  return profile?.role === "ADMIN" ? { user, profile } : null;
}
