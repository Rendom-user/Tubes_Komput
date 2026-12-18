"use client";
import { useActionState } from "react";
import { saveProfile } from "./actions";
import styles from "./profile.module.css";

export function ProfileForm({ name, studentId }: { name: string; studentId: string }) {
  const [state, action, pending] = useActionState(saveProfile, { message: "" });
  return <form action={action} className={styles.form}><label className={styles.label}>Nama lengkap<input name="name" defaultValue={name} required minLength={2} maxLength={100} className={styles.input} autoComplete="name" /></label><label className={styles.label}>NIM<input name="studentId" defaultValue={studentId} required minLength={3} maxLength={30} pattern="[a-zA-Z0-9-]+" className={styles.input} /></label><button disabled={pending} className={styles.submit}>{pending ? "Menyimpan..." : "Simpan profil"}</button>{state.message && <p role="status" className={styles.message}>{state.message}</p>}</form>;
}
