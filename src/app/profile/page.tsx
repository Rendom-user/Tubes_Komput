import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/server/access";
import { db } from "@/lib/db";
import { ProfileForm } from "./profile-form";
import styles from "./profile.module.css";

async function Content() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const profile = await db.profile.findUnique({ where: { authUserId: user.id } });
  return <><p className={styles.description}>Lengkapi profil untuk persiapan peminjaman buku.</p><ProfileForm name={profile?.name ?? ""} studentId={profile?.studentId ?? ""} /></>;
}
export default function ProfilePage() {
  return <main className={styles.page}><div className={styles.card}><Link href="/dashboard" className={styles.back}>← Kembali ke dashboard</Link><p className={styles.eyebrow}>AKUN TAPIN</p><h1 className={styles.title}>Profil mahasiswa<span>.</span></h1><Suspense fallback={<p className={styles.description}>Memuat profil...</p>}><Content /></Suspense></div></main>;
}
