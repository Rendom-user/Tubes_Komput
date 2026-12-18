const APP_PATHS = new Set(["/dashboard", "/books", "/scan", "/loans", "/profile", "/admin"]);

/** Only allow known, local paths after login; never accept an arbitrary redirect. */
export function safeAuthReturn(value: string | null): string {
  if (value && (APP_PATHS.has(value) || /^\/books\/copy\/[a-zA-Z0-9_-]{1,64}$/.test(value))) return value;
  return "/dashboard";
}
