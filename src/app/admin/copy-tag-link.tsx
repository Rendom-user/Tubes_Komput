"use client";

import * as React from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { copyDetailPath } from "@/lib/copy-code";

function noopSubscribe() {
  return () => {};
}

export function CopyTagLink({
  copyCode,
  archived,
}: {
  copyCode: string;
  archived: boolean;
}) {
  const [feedback, setFeedback] = React.useState("");
  const [showQr, setShowQr] = React.useState(false);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const href = copyDetailPath(copyCode);

  const origin = React.useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => "",
  );
  const isLocalOrigin = React.useSyncExternalStore(
    noopSubscribe,
    () =>
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1",
    () => false,
  );
  const qrUrl = origin ? `${origin}${href}` : href;

  React.useEffect(() => {
    if (!showQr || !canvasRef.current || !origin) return;
    QRCode.toCanvas(
      canvasRef.current,
      `${origin}${href}`,
      {
        width: 220,
        margin: 2,
        color: {
          dark: "#173a30",
          light: "#fffefa",
        },
      },
      (err) => {
        if (err) setFeedback("QR code gagal dibuat.");
      },
    );
  }, [showQr, href, origin]);

  async function handleCopy() {
    const fullUrl = `${window.location.origin}${href}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      const local =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";
      setFeedback(
        local
          ? "URL lokal disalin (ganti ke HTTPS publik saat menulis tag NTAG213)."
          : "URL tag disalin.",
      );
    } catch {
      setFeedback("Gagal menyalin otomatis. Salin tautan secara manual.");
    }
  }

  function handleDownloadQr() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `tapin-qr-${copyCode}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  if (archived) {
    return (
      <p className="admin-copy-note">
        URL dan QR disembunyikan dari katalog karena judul diarsipkan.
      </p>
    );
  }

  return (
    <div className="admin-copy-tag">
      <div className="admin-copy-links">
        <Link href={href} className="admin-copy-link">
          Lihat halaman eksemplar ↗
        </Link>
        <button type="button" onClick={handleCopy} className="admin-copy-btn">
          Salin URL tag
        </button>
        <button
          type="button"
          onClick={() => setShowQr((prev) => !prev)}
          className="admin-copy-btn"
          aria-expanded={showQr}
        >
          {showQr ? "Tutup QR" : "Tampilkan QR"}
        </button>
      </div>
      {feedback && (
        <p role="status" className="admin-copy-status">
          {feedback}
        </p>
      )}
      {showQr && (
        <div className="admin-qr-box">
          <canvas ref={canvasRef} aria-label={`QR code untuk eksemplar ${copyCode}`} />
          <div className="admin-qr-info">
            <p className="admin-qr-code">{qrUrl}</p>
            <p className="admin-copy-note">
              {isLocalOrigin
                ? "URL lokal hanya untuk uji di perangkat ini. Gunakan domain HTTPS publik sebelum mencetak QR atau menulis tag NTAG213 final."
                : "Tulis URL identik ini ke stiker NFC NTAG213 agar hasil scan NFC dan QR sama."}
            </p>
            <button type="button" onClick={handleDownloadQr} className="admin-copy-btn">
              Unduh QR (PNG)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
