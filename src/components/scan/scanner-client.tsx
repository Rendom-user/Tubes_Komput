"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import jsQR from "jsqr";
import { Camera, Keyboard, Nfc, RefreshCw, Square } from "lucide-react";
import { copyDetailPath, extractCopyCode } from "@/lib/copy-code";

type ScanTab = "nfc" | "qr" | "manual";

interface NDEFRecordLike {
  recordType: string;
  encoding?: string;
  data?: DataView;
}

interface NDEFReadingEventLike extends Event {
  message: {
    records: NDEFRecordLike[];
  };
}

interface NDEFReaderLike {
  scan: (options?: { signal?: AbortSignal }) => Promise<void>;
  addEventListener: (
    type: string,
    listener: EventListenerOrEventListenerObject,
  ) => void;
  removeEventListener: (
    type: string,
    listener: EventListenerOrEventListenerObject,
  ) => void;
}

type WindowWithNFC = Window & {
  NDEFReader?: new () => NDEFReaderLike;
};

function noopSubscribe() {
  return () => {};
}

function decodeNdefRecord(record: NDEFRecordLike): string | null {
  if (!record.data) return null;
  if (record.recordType === "url" || record.recordType === "absolute-url") {
    return new TextDecoder("utf-8").decode(record.data);
  }
  if (record.recordType === "text") {
    const encoding = record.encoding || "utf-8";
    return new TextDecoder(encoding).decode(record.data);
  }
  return null;
}

export function ScannerClient() {
  const router = useRouter();
  const [tab, setTab] = React.useState<ScanTab>("nfc");

  // Hydration-safe capability checks without synchronous setState in useEffect.
  const nfcSupported = React.useSyncExternalStore(
    noopSubscribe,
    () => typeof (window as WindowWithNFC).NDEFReader === "function",
    () => false,
  );
  const secureContext = React.useSyncExternalStore(
    noopSubscribe,
    () => window.isSecureContext,
    () => true,
  );
  const cameraSupported = React.useSyncExternalStore(
    noopSubscribe,
    () => Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
    () => false,
  );

  // NFC state
  const [nfcScanning, setNfcScanning] = React.useState(false);
  const [nfcMessage, setNfcMessage] = React.useState("");
  const [nfcError, setNfcError] = React.useState("");
  const nfcAbortRef = React.useRef<AbortController | null>(null);

  // QR state
  const [qrScanning, setQrScanning] = React.useState(false);
  const [qrMessage, setQrMessage] = React.useState("");
  const [qrError, setQrError] = React.useState("");
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const lastFrameRef = React.useRef(0);

  // Manual code state
  const [manualInput, setManualInput] = React.useState("");
  const [manualError, setManualError] = React.useState("");

  const stopNfc = React.useCallback(() => {
    if (nfcAbortRef.current) {
      nfcAbortRef.current.abort();
      nfcAbortRef.current = null;
    }
    setNfcScanning(false);
  }, []);

  const stopCamera = React.useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setQrScanning(false);
  }, []);

  React.useEffect(() => {
    return () => {
      stopNfc();
      stopCamera();
    };
  }, [stopNfc, stopCamera]);

  function switchTab(next: ScanTab) {
    if (next === tab) return;
    stopNfc();
    stopCamera();
    setNfcError("");
    setQrError("");
    setManualError("");
    setTab(next);
  }

  async function startNfc() {
    setNfcError("");
    setNfcMessage("");
    const ReaderCtor = (window as WindowWithNFC).NDEFReader;
    if (!ReaderCtor) {
      setNfcError("Browser ini belum mendukung Web NFC. Gunakan tab Kamera QR atau tempelkan tag NTAG213 langsung dari layar ponsel.");
      return;
    }
    if (!window.isSecureContext) {
      setNfcError("Web NFC memerlukan koneksi HTTPS (atau localhost saat pengembangan).");
      return;
    }

    stopNfc();
    const controller = new AbortController();
    nfcAbortRef.current = controller;

    try {
      const reader = new ReaderCtor();
      const onReading = (event: Event) => {
        const ndefEvent = event as NDEFReadingEventLike;
        for (const record of ndefEvent.message.records) {
          const raw = decodeNdefRecord(record);
          if (!raw) continue;
          const code = extractCopyCode(raw);
          if (code) {
            setNfcMessage(`Tag terbaca: ${code}. Membuka halaman buku...`);
            stopNfc();
            router.push(copyDetailPath(code));
            return;
          }
        }
        setNfcError("Kode buku tidak ditemukan pada tag ini. Coba pindai lagi atau hubungi petugas.");
      };
      const onReadingError = () => {
        setNfcError("Tag NFC gagal dibaca. Jauhkan dari logam dan tempelkan ulang ke bagian belakang ponsel.");
      };

      reader.addEventListener("reading", onReading);
      reader.addEventListener("readingerror", onReadingError);
      controller.signal.addEventListener("abort", () => {
        reader.removeEventListener("reading", onReading);
        reader.removeEventListener("readingerror", onReadingError);
      });

      await reader.scan({ signal: controller.signal });
      setNfcScanning(true);
      setNfcMessage("Siap memindai. Dekatkan ponsel ke stiker NFC NTAG213 pada buku.");
    } catch (err) {
      stopNfc();
      const errName = err instanceof Error ? err.name : "";
      if (errName === "NotAllowedError") {
        setNfcError("Izin NFC ditolak. Aktifkan NFC dan izinkan akses di pengaturan browser, lalu coba lagi.");
      } else if (errName === "NotSupportedError") {
        setNfcError("Perangkat atau browser ini tidak mendukung pembacaan Web NFC. Gunakan Kamera QR sebagai alternatif.");
      } else if (errName !== "AbortError") {
        setNfcError("Pemindaian NFC tidak dapat dimulai. Pastikan fitur NFC ponsel aktif lalu coba lagi.");
      }
    }
  }

  async function startCamera() {
    setQrError("");
    setQrMessage("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setQrError("Browser ini tidak menyediakan akses kamera. Gunakan input kode eksemplar sebagai alternatif.");
      return;
    }
    if (!window.isSecureContext) {
      setQrError("Kamera memerlukan koneksi HTTPS (atau localhost saat pengembangan).");
      return;
    }

    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) {
        stopCamera();
        return;
      }
      video.srcObject = stream;
      await video.play();
      setQrScanning(true);
      setQrMessage("Arahkan kamera ke QR code pada stiker buku.");

      const tick = (now: number) => {
        const activeVideo = videoRef.current;
        const canvas = canvasRef.current;
        if (!activeVideo || !canvas || !streamRef.current) return;

        if (now - lastFrameRef.current >= 110 && activeVideo.readyState >= activeVideo.HAVE_ENOUGH_DATA) {
          lastFrameRef.current = now;
          const width = activeVideo.videoWidth;
          const height = activeVideo.videoHeight;
          if (width > 0 && height > 0) {
            const scale = Math.min(1, 640 / width);
            const targetW = Math.round(width * scale);
            const targetH = Math.round(height * scale);
            canvas.width = targetW;
            canvas.height = targetH;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(activeVideo, 0, 0, targetW, targetH);
              const imgData = ctx.getImageData(0, 0, targetW, targetH);
              const decoded = jsQR(imgData.data, targetW, targetH, {
                inversionAttempts: "dontInvert",
              });
              if (decoded?.data) {
                const code = extractCopyCode(decoded.data);
                if (code) {
                  setQrMessage(`QR terbaca: ${code}. Membuka halaman buku...`);
                  stopCamera();
                  router.push(copyDetailPath(code));
                  return;
                }
                setQrError("Kode buku tidak ditemukan pada QR ini. Pastikan yang dipindai adalah label TapIn.");
              }
            }
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      stopCamera();
      const errName = err instanceof Error ? err.name : "";
      if (errName === "NotAllowedError" || errName === "PermissionDeniedError") {
        setQrError("Izin kamera ditolak. Aktifkan izin kamera pada pengaturan browser untuk situs ini, lalu tekan Coba lagi.");
      } else if (errName === "NotFoundError") {
        setQrError("Kamera tidak ditemukan pada perangkat ini. Gunakan tab Kode atau perangkat lain.");
      } else {
        setQrError("Kamera belum dapat dijalankan. Tutup aplikasi lain yang memakai kamera lalu coba lagi.");
      }
    }
  }

  function handleManualSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setManualError("");
    const code = extractCopyCode(manualInput);
    if (!code) {
      setManualError("Format kode tidak dikenali. Gunakan kode buku seperti BK-001 atau tempel URL /books/copy/BK-001.");
      return;
    }
    router.push(copyDetailPath(code));
  }

  return (
    <section className="scan-card">
      <div className="scan-tabs" role="tablist" aria-label="Metode pemindaian">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "nfc"}
          className={tab === "nfc" ? "is-active" : undefined}
          onClick={() => switchTab("nfc")}
        >
          <Nfc size={16} aria-hidden="true" />
          <span>NFC</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "qr"}
          className={tab === "qr" ? "is-active" : undefined}
          onClick={() => switchTab("qr")}
        >
          <Camera size={16} aria-hidden="true" />
          <span>Kamera QR</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "manual"}
          className={tab === "manual" ? "is-active" : undefined}
          onClick={() => switchTab("manual")}
        >
          <Keyboard size={16} aria-hidden="true" />
          <span>Kode</span>
        </button>
      </div>

      {tab === "nfc" && (
        <div className="scan-panel" role="tabpanel">
          <div className={`scan-stage${nfcScanning ? " is-scanning" : ""}`}>
            <span className="scan-icon-ring" aria-hidden="true">
              <Nfc size={34} />
            </span>
            <h2>{nfcScanning ? "Menunggu stiker NFC..." : "Pindai stiker NTAG213"}</h2>
            {nfcSupported && secureContext ? (
              <p>
                Pastikan NFC ponsel aktif, tekan mulai, lalu tempelkan bagian belakang ponsel ke
                stiker NFC di sampul dalam buku.
              </p>
            ) : (
              <p>
                Browser ini belum mendukung pembacaan Web NFC dari dalam halaman (umumnya hanya
                tersedia di Chrome Android dengan HTTPS). Pada <strong>iPhone</strong> dan{" "}
                <strong>Android</strong>, Anda tetap bisa langsung menempelkan ponsel ke stiker
                NTAG213 yang berisi URL HTTPS buku, atau gunakan tab <strong>Kamera QR</strong>.
              </p>
            )}
          </div>

          <div className="scan-actions">
            {nfcSupported && secureContext ? (
              nfcScanning ? (
                <button type="button" className="scan-btn-secondary" onClick={stopNfc}>
                  <Square size={15} aria-hidden="true" />
                  <span>Hentikan pindai</span>
                </button>
              ) : (
                <button type="button" className="scan-btn" onClick={startNfc}>
                  <Nfc size={16} aria-hidden="true" />
                  <span>Mulai pindai NFC</span>
                </button>
              )
            ) : (
              <button type="button" className="scan-btn" onClick={() => switchTab("qr")}>
                <Camera size={16} aria-hidden="true" />
                <span>Buka kamera QR</span>
              </button>
            )}
          </div>

          {nfcMessage && <p role="status" className="scan-status">{nfcMessage}</p>}
          {nfcError && <p role="alert" className="scan-error">{nfcError}</p>}
        </div>
      )}

      {tab === "qr" && (
        <div className="scan-panel" role="tabpanel">
          <div className="scan-video-wrap">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className={qrScanning ? "is-live" : undefined}
            />
            {!qrScanning && (
              <div className="scan-video-placeholder">
                <Camera size={32} aria-hidden="true" />
                <p>
                  {cameraSupported
                    ? "Tekan tombol di bawah untuk mengaktifkan kamera belakang dan memindai QR code."
                    : "Akses kamera tidak tersedia di browser ini."}
                </p>
              </div>
            )}
            <canvas ref={canvasRef} hidden aria-hidden="true" />
          </div>

          <div className="scan-actions">
            {qrScanning ? (
              <button type="button" className="scan-btn-secondary" onClick={stopCamera}>
                <Square size={15} aria-hidden="true" />
                <span>Matikan kamera</span>
              </button>
            ) : (
              <button type="button" className="scan-btn" onClick={startCamera}>
                {qrError ? <RefreshCw size={16} aria-hidden="true" /> : <Camera size={16} aria-hidden="true" />}
                <span>{qrError ? "Coba lagi" : "Aktifkan kamera"}</span>
              </button>
            )}
          </div>

          {qrMessage && <p role="status" className="scan-status">{qrMessage}</p>}
          {qrError && <p role="alert" className="scan-error">{qrError}</p>}
        </div>
      )}

      {tab === "manual" && (
        <div className="scan-panel" role="tabpanel">
          <form onSubmit={handleManualSubmit} className="scan-manual-form">
            <label htmlFor="manual-copy-code">Kode eksemplar atau URL tag</label>
            <p className="scan-manual-hint">
              Masukkan kode unik yang tertera di label buku (tanpa mengetik judul), atau tempel
              tautan lengkap hasil pembacaan tag.
            </p>
            <div>
              <input
                id="manual-copy-code"
                type="text"
                required
                value={manualInput}
                onChange={(e) => {
                  setManualInput(e.target.value);
                  if (manualError) setManualError("");
                }}
                placeholder="Contoh: BK-001"
                autoComplete="off"
                maxLength={256}
              />
              <button type="submit" className="scan-btn">
                Buka buku
              </button>
            </div>
          </form>
          {manualError && <p role="alert" className="scan-error">{manualError}</p>}
        </div>
      )}
    </section>
  );
}
