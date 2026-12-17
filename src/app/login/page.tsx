import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginCard } from "@/components/ui/login-card";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return <main className="tapin-login"><Link href="/" className="tapin-login-back"><ArrowLeft size={16} aria-hidden="true" /> Kembali ke beranda</Link><div className="tapin-login-center"><LoginCard><Link href="/" className="tapin-login-brand" aria-label="TapIn beranda"><span className="tapin-login-brandmark" aria-hidden="true"><i /><i /><i /></span>tapin<span>.</span></Link><div className="tapin-login-heading"><p className="tapin-login-eyebrow">PERPUSTAKAAN, LEBIH DEKAT</p><h1>Selamat datang<br /><em>kembali.</em></h1><p>Masuk untuk melanjutkan perjalanan membacamu.</p></div><LoginForm /></LoginCard><p className="tapin-login-caption">SATU BUKU. BANYAK KEMUNGKINAN.</p></div></main>;
}
