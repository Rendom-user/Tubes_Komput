import { Suspense } from "react";
import { AuthSlot } from "@/components/landing/auth-slot";
import { LandingAuthButtons } from "@/components/landing/auth-buttons";
import { TapInLanding } from "@/components/landing/tapin-landing";

export default function Home() {
  return (
    <TapInLanding
      navAuthSlot={
        <Suspense fallback={<LandingAuthButtons variant="nav" isSignedIn={false} />}>
          <AuthSlot variant="nav" />
        </Suspense>
      }
      mobileAuthSlot={
        <Suspense fallback={<LandingAuthButtons variant="sheet" isSignedIn={false} />}>
          <AuthSlot variant="sheet" />
        </Suspense>
      }
      heroCtaSlot={
        <Suspense fallback={<LandingAuthButtons variant="hero" isSignedIn={false} />}>
          <AuthSlot variant="hero" />
        </Suspense>
      }
      closingCtaSlot={
        <Suspense fallback={<LandingAuthButtons variant="closing" isSignedIn={false} />}>
          <AuthSlot variant="closing" />
        </Suspense>
      }
    />
  );
}
