"use client";
import { useActionState } from "react";
import { saveProfile } from "./actions";

export function ProfileForm({ name, studentId }: { name: string; studentId: string }) {
  const [state, action, pending] = useActionState(saveProfile, { message: "" });
  return <form action={action} className="mt-6 space-y-4"><label className="block text-sm font-medium">Nama lengkap<input name="name" defaultValue={name} required minLength={2} maxLength={100} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label><label className="block text-sm font-medium">NIM<input name="studentId" defaultValue={studentId} required minLength={3} maxLength={30} pattern="[a-zA-Z0-9-]+" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label><button disabled={pending} className="rounded-lg bg-teal-700 px-5 py-2.5 font-semibold text-white disabled:opacity-50">{pending ? "Menyimpan..." : "Simpan profil"}</button>{state.message && <p role="status" className="text-sm text-slate-700">{state.message}</p>}</form>;
}
