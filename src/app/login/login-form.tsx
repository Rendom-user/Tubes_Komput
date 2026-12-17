"use client";
import { FormEvent, useState } from "react";
import { ArrowRight, Mail, LockKeyhole } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";

function returnPath() {
  const value = new URLSearchParams(window.location.search).get("next") ?? "/";
  return /^\/books\/copy\/[a-zA-Z0-9_-]+$/.test(value) ? value : "/dashboard";
}

export function LoginForm() {
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const supabase = createClient();
      if (register) {
        const callback = new URL("/auth/callback", window.location.origin);
        callback.searchParams.set("next", returnPath());
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: callback.toString() } });
        if (error) { setMessage("Pendaftaran belum berhasil. Periksa email dan password, lalu coba lagi."); return; }
        if (data.session) { window.location.assign(returnPath()); return; }
        setMessage("Jika pendaftaran berhasil, periksa email untuk konfirmasi, lalu masuk.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) { setMessage("Login belum berhasil. Periksa email dan password, serta konfirmasi email jika diperlukan."); return; }
        window.location.assign(returnPath());
      }
    } catch { setMessage("Terjadi kendala koneksi. Coba lagi."); }
    finally { setBusy(false); }
  }
  async function google() {
    setBusy(true); setMessage("");
    try {
      const callback = new URL("/auth/callback", window.location.origin);
      callback.searchParams.set("next", returnPath());
      const { error } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback.toString() } });
      if (error) setMessage("Login Google belum tersedia. Hubungi pengelola atau gunakan email.");
    } catch { setMessage("Terjadi kendala koneksi. Coba lagi."); }
    finally { setBusy(false); }
  }
  return <div className="tapin-auth"><form onSubmit={submit} className="tapin-auth-form"><label htmlFor="email">Email</label><div className="tapin-input-wrap"><Mail size={18} aria-hidden="true" /><input id="email" type="email" required autoComplete="email" placeholder="nama@email.com" value={email} onChange={e=>setEmail(e.target.value)} /></div><label htmlFor="password">Password</label><div className="tapin-input-wrap"><LockKeyhole size={18} aria-hidden="true" /><input id="password" type="password" required minLength={6} autoComplete={register ? "new-password" : "current-password"} placeholder={register ? "Buat password" : "Masukkan password"} value={password} onChange={e=>setPassword(e.target.value)} /></div><button disabled={busy} className="tapin-auth-submit"><span>{busy ? "Memproses..." : register ? "Buat akun" : "Masuk dengan email"}</span><ArrowRight size={18} aria-hidden="true" /></button></form><div className="tapin-auth-divider"><span />atau<span /></div><button type="button" onClick={google} disabled={busy} className="tapin-auth-google"><span className="tapin-google-mark" aria-hidden="true">G</span><span>Lanjutkan dengan Google</span><ArrowRight className="tapin-google-arrow" size={18} aria-hidden="true" /></button><p className="tapin-auth-switch">{register ? "Sudah punya akun? " : "Belum punya akun? "}<button type="button" onClick={()=>{setRegister(!register);setMessage("");}}>{register ? "Masuk" : "Daftar"}</button></p>{message && <p role="status" className="tapin-auth-message">{message}</p>}</div>;
}
