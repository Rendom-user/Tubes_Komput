"use client";

import Link from "next/link";
import { MagneticPill, useReducedMotionPref } from "./primitives";

export type AuthButtonsVariant = "nav" | "sheet" | "hero" | "closing";

export function LandingAuthButtons({
  variant,
  isSignedIn,
  hasError = false,
}: {
  variant: AuthButtonsVariant;
  isSignedIn: boolean;
  hasError?: boolean;
}) {
  const reduced = useReducedMotionPref();

  if (variant === "nav") {
    return (
      <div className="tp-nav-auth">
        {hasError ? (
          <span className="tp-signin">Status akun belum tersedia.</span>
        ) : isSignedIn ? (
          <Link href="/profile" className="tp-signin">
            Profil
          </Link>
        ) : (
          <Link href="/login" className="tp-signin">
            Masuk
          </Link>
        )}
        <MagneticPill
          label={isSignedIn ? "Buka TapIn" : "Mulai"}
          href={isSignedIn ? "/dashboard" : "/login"}
          reduced={reduced}
        />
      </div>
    );
  }

  if (variant === "sheet") {
    return (
      <>
        <MagneticPill
          label={isSignedIn ? "Buka TapIn" : "Mulai dengan TapIn"}
          href={isSignedIn ? "/dashboard" : "/login"}
          size="lg"
          reduced={reduced}
        />
        <Link
          href={isSignedIn ? "/profile" : "/login"}
          className="tp-signin"
          style={{ display: "inline" }}
        >
          {isSignedIn ? "Profil" : "Masuk"}
        </Link>
      </>
    );
  }

  if (variant === "hero") {
    return (
      <MagneticPill
        label={isSignedIn ? "Buka Dashboard" : "Masuk untuk Memulai"}
        href={isSignedIn ? "/dashboard" : "/login"}
        size="lg"
        reduced={reduced}
      />
    );
  }

  return (
    <MagneticPill
      label={isSignedIn ? "Buka Dashboard" : "Masuk atau Daftar"}
      href={isSignedIn ? "/dashboard" : "/login"}
      size="lg"
      tone="light"
      reduced={reduced}
    />
  );
}
