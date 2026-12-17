import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TapIn | Perpustakaan Mandiri",
  description: "Prototipe peminjaman buku perpustakaan mandiri.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
