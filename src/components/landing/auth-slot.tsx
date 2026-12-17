import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  LandingAuthButtons,
  type AuthButtonsVariant,
} from "./auth-buttons";

export async function AuthSlot({ variant }: { variant: AuthButtonsVariant }) {
  await connection();
  const { data, error } = await (await createClient()).auth.getUser();
  const hasError = Boolean(error && error.name !== "AuthSessionMissingError");
  const isSignedIn = Boolean(data.user);

  return (
    <LandingAuthButtons
      variant={variant}
      isSignedIn={isSignedIn}
      hasError={hasError}
    />
  );
}
