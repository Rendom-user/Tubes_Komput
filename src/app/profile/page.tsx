import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/server/access";
import { db } from "@/lib/db";
import { ProfileForm } from "./profile-form";

async function Content() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const profile = await db.profile.findUnique({ where: { authUserId: user.id } });
  return <><p className="mt-2 text-sm text-slate-600">Lengkapi profil untuk persiapan peminjaman buku.</p><ProfileForm name={profile?.name ?? ""} studentId={profile?.studentId ?? ""} /></>;
}
export default function ProfilePage() {
  return <main className="min-h-screen bg-slate-50 px-5 py-16 text-slate-900"><div className="mx-auto max-w-md rounded-2xl border bg-white p-7"><Link href="/" className="font-semibold text-teal-700">← Beranda</Link><h1 className="mt-6 text-2xl font-bold">Profil mahasiswa</h1><Suspense fallback={<p>Memuat profil...</p>}><Content /></Suspense></div></main>;
}
