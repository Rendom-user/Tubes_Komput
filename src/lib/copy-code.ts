const COPY_CODE_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const COPY_PATH_PATTERN = /^\/books\/copy\/([A-Za-z0-9_-]{1,64})\/?$/;

export function isValidCopyCode(value: string): boolean {
  return COPY_CODE_PATTERN.test(value);
}

/**
 * Ekstrak kode eksemplar dari teks mentah hasil scan NFC (NDEF URL/teks),
 * QR Code, atau input manual. Mengembalikan null bila tidak dikenali.
 */
export function extractCopyCode(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (isValidCopyCode(trimmed)) {
    return trimmed;
  }

  const pathMatch = trimmed.match(COPY_PATH_PATTERN);
  if (pathMatch?.[1] && isValidCopyCode(pathMatch[1])) {
    return pathMatch[1];
  }

  try {
    const parsed = new URL(trimmed);
    const decodedPath = decodeURIComponent(parsed.pathname);
    const urlMatch = decodedPath.match(COPY_PATH_PATTERN);
    if (urlMatch?.[1] && isValidCopyCode(urlMatch[1])) {
      return urlMatch[1];
    }
  } catch {
    // Bukan URL lengkap; abaikan.
  }

  return null;
}

export function copyDetailPath(copyCode: string): string {
  return `/books/copy/${encodeURIComponent(copyCode)}`;
}
