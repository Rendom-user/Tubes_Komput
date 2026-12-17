"use client";

import * as React from "react";
import {
  Bell,
  BookOpen,
  Camera,
  Check,
  Clock3,
  Nfc,
  QrCode,
  RefreshCw,
  ShieldCheck,
  WifiOff,
  Zap,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CONTEXT_POLICIES,
  LANDING_IMAGES,
  SAMPLE_COPIES,
  TAPIN_RIDGES,
  WORKFLOW_STEPS,
  type SampleBookStatus,
  type TapInWorkflowPanel,
} from "./tapin-landing-data";
import { Vista } from "./primitives";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

type QueuedPreviewItem = {
  id: string;
  copyCode: string;
  title: string;
  state: "PENDING" | "PROCESSED" | "REJECTED";
  message: string;
};

const SCAN_TABS = [
  { id: "nfc", label: "Web NFC", icon: Nfc },
  { id: "qr", label: "Kamera QR", icon: Camera },
  { id: "manual", label: "Kode Tag", icon: QrCode },
] as const;

const PANEL_HEADERS: Record<TapInWorkflowPanel, string> = {
  scan: "Pemindai TapIn",
  context: "Konteks Eksemplar",
  borrow: "Validasi Server",
  offline: "Antrean & Pengingat",
};

function stepAtProgress(progress: number, count: number): number {
  return Math.min(count - 1, Math.max(0, Math.floor(progress * count)));
}

function stepLocalProgress(progress: number, count: number, index: number): number {
  const start = index / count;
  const end = (index + 1) / count;
  return Math.min(1, Math.max(0, (progress - start) / (end - start)));
}

function renderStatusPill(status: SampleBookStatus) {
  if (status === "AVAILABLE") {
    return (
      <span className="tp-status-pill is-available">
        <Check size={11} aria-hidden="true" />
        Tersedia
      </span>
    );
  }
  if (status === "BORROWED") {
    return (
      <span className="tp-status-pill is-borrowed">
        <Clock3 size={11} aria-hidden="true" />
        Dipinjam
      </span>
    );
  }
  return (
    <span className="tp-status-pill is-reading">
      <BookOpen size={11} aria-hidden="true" />
      Baca di Tempat
    </span>
  );
}

export function WorkflowCanvas({ reduced }: { reduced: boolean }) {
  const [activeStep, setActiveStep] = React.useState(0);
  const [scanTab, setScanTab] = React.useState(0);
  const [selectedCode, setSelectedCode] = React.useState(SAMPLE_COPIES[0].code);
  const [scanPulse, setScanPulse] = React.useState(false);

  const [policyState, setPolicyState] = React.useState<Record<string, boolean>>(() =>
    Object.fromEntries(CONTEXT_POLICIES.map((p) => [p.id, p.defaultOn])),
  );

  const [validationStage, setValidationStage] = React.useState(0);
  const [offlineMode, setOfflineMode] = React.useState(true);
  const [queueItems, setQueueItems] = React.useState<QueuedPreviewItem[]>([
    {
      id: "REQ-001",
      copyCode: "BK-2026-001",
      title: "Clean Architecture",
      state: "PENDING",
      message: "Menunggu sinkronisasi",
    },
  ]);
  const [queueCounter, setQueueCounter] = React.useState(2);

  const sectionRef = React.useRef<HTMLElement | null>(null);
  const pinRef = React.useRef<HTMLDivElement | null>(null);
  const bodyRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<ScrollTrigger | null>(null);
  const prevHeightRef = React.useRef(0);

  const stepCount = WORKFLOW_STEPS.length;
  const activeCopy =
    SAMPLE_COPIES.find((c) => c.code === selectedCode) ?? SAMPLE_COPIES[0];

  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    if (!section || !pin) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${Math.round(window.innerHeight * stepCount * 0.54)}`,
        pin,
        anticipatePin: 1,
        refreshPriority: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const idx = stepAtProgress(self.progress, stepCount);
          setActiveStep((prev) => (prev === idx ? prev : idx));
          section.style.setProperty(
            "--tp-sp",
            String(stepLocalProgress(self.progress, stepCount, idx)),
          );
        },
      });
      triggerRef.current = st;
      return () => {
        triggerRef.current = null;
        section.style.removeProperty("--tp-sp");
      };
    });

    return () => mm.revert();
  }, [stepCount]);

  useIsoLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const nextHeight = body.offsetHeight;
    const previousHeight = prevHeightRef.current;
    prevHeightRef.current = nextHeight;
    if (reduced || !previousHeight) return;

    const ctx = gsap.context(() => {
      if (Math.abs(previousHeight - nextHeight) > 1) {
        gsap.fromTo(
          body,
          { height: previousHeight },
          { height: nextHeight, duration: 0.65, ease: "expo.inOut", clearProps: "height" },
        );
      }
      gsap.fromTo(
        body.querySelectorAll("[data-st]"),
        { autoAlpha: 0, y: 12, filter: "blur(5px)" },
        {
          autoAlpha: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.55,
          stagger: 0.04,
          delay: 0.08,
          ease: "power3.out",
          clearProps: "filter,transform,opacity,visibility",
        },
      );
    }, body);

    return () => ctx.revert();
  }, [activeStep, reduced]);

  React.useEffect(() => {
    if (!scanPulse) return;
    const id = window.setTimeout(() => setScanPulse(false), 1200);
    return () => window.clearTimeout(id);
  }, [scanPulse]);

  React.useEffect(() => {
    if (validationStage < 1 || validationStage > 4) return;
    const id = window.setTimeout(
      () => setValidationStage((s) => s + 1),
      reduced ? 0 : 520,
    );
    return () => window.clearTimeout(id);
  }, [validationStage, reduced]);

  const chooseStep = (index: number) => {
    const st = triggerRef.current;
    if (st) {
      const targetY = st.start + (st.end - st.start) * ((index + 0.14) / stepCount);
      window.scrollTo({ top: targetY, behavior: reduced ? "auto" : "smooth" });
      return;
    }
    setActiveStep(index);
  };

  const handleEnqueuePreview = () => {
    const nextId = `REQ-${String(queueCounter).padStart(3, "0")}`;
    setQueueCounter((c) => c + 1);
    setQueueItems((items) =>
      [
        {
          id: nextId,
          copyCode: activeCopy.code,
          title: activeCopy.title,
          state: "PENDING" as const,
          message: "Menunggu sinkronisasi",
        },
        ...items,
      ].slice(0, 3),
    );
  };

  const handleSyncPreview = () => {
    setOfflineMode(false);
    setQueueItems((items) =>
      items.map((item) => {
        if (item.state !== "PENDING") return item;
        const copy = SAMPLE_COPIES.find((c) => c.code === item.copyCode);
        if (copy?.status === "AVAILABLE") {
          return {
            ...item,
            state: "PROCESSED",
            message: "Diproses server · tenggat dicatat",
          };
        }
        return {
          ...item,
          state: "REJECTED",
          message: "Ditolak server · buku tidak tersedia",
        };
      }),
    );
  };

  const currentPanel = WORKFLOW_STEPS[activeStep]?.panel ?? "scan";
  const isCopyBorrowable =
    activeCopy.status === "AVAILABLE" ||
    (activeCopy.status === "READING_ROOM_ONLY" && !policyState["reading-room"]);

  const validationChecks = [
    policyState.nim
      ? "Verifikasi sesi Supabase & kelengkapan NIM"
      : "Verifikasi sesi pengguna aktif",
    "Periksa status eksemplar & batas kuota pinjaman",
    policyState.lock
      ? "Kunci baris Loan (satu pinjaman aktif per eksemplar)"
      : "Catat status pinjaman tanpa kunci ganda",
    isCopyBorrowable
      ? "Simpan transaksi resmi & hitung tenggat"
      : "Tolak permintaan dengan alasan konteks yang jelas",
  ];

  let panelContent: React.ReactNode = null;

  if (currentPanel === "scan") {
    panelContent = (
      <>
        <div
          className="tp-seg"
          role="tablist"
          aria-label="Metode pemindaian"
          style={{ "--tp-i": scanTab } as React.CSSProperties}
          data-st=""
        >
          {SCAN_TABS.map((tab, index) => {
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={scanTab === index}
                tabIndex={scanTab === index ? 0 : -1}
                onClick={() => setScanTab(index)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") {
                    e.preventDefault();
                    setScanTab((index + 1) % SCAN_TABS.length);
                  } else if (e.key === "ArrowLeft") {
                    e.preventDefault();
                    setScanTab((index - 1 + SCAN_TABS.length) % SCAN_TABS.length);
                  }
                }}
              >
                <TabIcon size={13} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="tp-lbl" data-st="">
          <b>Pilih tag contoh untuk pratinjau</b>
          <span>
            {scanTab === 0
              ? "Android Chrome membaca stiker NTAG213 secara langsung."
              : scanTab === 1
                ? "Kamera memindai QR Code pada semua ponsel termasuk iOS."
                : "Alternatif kode unik eksemplar tanpa mengetik judul buku."}
          </span>
        </div>

        <div className="tp-copy-list" data-st="">
          {SAMPLE_COPIES.map((copy) => (
            <button
              key={copy.code}
              type="button"
              className="tp-copy-item"
              aria-pressed={selectedCode === copy.code}
              onClick={() => {
                setSelectedCode(copy.code);
                setValidationStage(0);
              }}
            >
              <div>
                <b>{copy.title}</b>
                <small>
                  {copy.code} · {copy.shelfLocation}
                </small>
              </div>
              {renderStatusPill(copy.status)}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="tp-run"
          data-st=""
          onClick={() => setScanPulse(true)}
        >
          <Zap size={14} aria-hidden="true" />
          {scanPulse
            ? `Tag ${activeCopy.code} terbaca (${SCAN_TABS[scanTab].label})`
            : `Simulasi pindai ${activeCopy.code}`}
        </button>
      </>
    );
  } else if (currentPanel === "context") {
    panelContent = (
      <>
        <div className="tp-context-card" data-st="">
          <div className="tp-context-top">
            <div>
              <b>{activeCopy.title}</b>
              <p style={{ fontSize: 11.5, color: "var(--tp-card-mute)", marginTop: 2 }}>
                {activeCopy.author}
              </p>
            </div>
            {renderStatusPill(activeCopy.status)}
          </div>
          <div className="tp-context-meta">
            <span>KODE: {activeCopy.code}</span>
            <span>LOKASI: {activeCopy.shelfLocation}</span>
          </div>
        </div>

        <div data-st="" style={{ marginTop: 10 }}>
          {CONTEXT_POLICIES.map((policy) => {
            const checked = Boolean(policyState[policy.id]);
            return (
              <div key={policy.id} className="tp-row">
                <div>
                  <b>{policy.title}</b>
                  <span>{policy.description}</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  aria-label={policy.title}
                  className="tp-switch"
                  onClick={() => {
                    setPolicyState((prev) => ({
                      ...prev,
                      [policy.id]: !prev[policy.id],
                    }));
                    setValidationStage(0);
                  }}
                />
              </div>
            );
          })}
        </div>
      </>
    );
  } else if (currentPanel === "borrow") {
    panelContent = (
      <>
        <div className="tp-context-card" data-st="">
          <div className="tp-context-top">
            <div>
              <b>{activeCopy.title}</b>
              <p style={{ fontSize: 11.5, color: "var(--tp-card-mute)", marginTop: 2 }}>
                {activeCopy.code} · {activeCopy.shelfLocation}
              </p>
            </div>
            {renderStatusPill(activeCopy.status)}
          </div>
        </div>

        {validationStage === 0 ? (
          <button
            type="button"
            className="tp-run"
            data-st=""
            onClick={() => setValidationStage(1)}
          >
            <ShieldCheck size={14} aria-hidden="true" />
            Uji validasi transaksi server
          </button>
        ) : (
          <ul className="tp-checks" aria-live="polite" data-st="">
            {validationChecks.map((checkLabel, index) => (
              <li
                key={checkLabel}
                className={
                  validationStage > index + 1
                    ? "is-done"
                    : validationStage === index + 1
                      ? "is-busy"
                      : ""
                }
              >
                <i aria-hidden="true">
                  {validationStage > index + 1 ? <Check size={11} strokeWidth={2.6} /> : null}
                </i>
                <span>{checkLabel}</span>
              </li>
            ))}
          </ul>
        )}

        {validationStage >= 5 ? (
          <div
            className={`tp-result-box ${isCopyBorrowable ? "is-ok" : "is-warn"}`}
            role="status"
          >
            {isCopyBorrowable ? (
              <Check size={15} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            ) : (
              <Clock3 size={15} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            )}
            <div>
              {isCopyBorrowable
                ? "Pratinjau: peminjaman disetujui server, status berubah Dipinjam, dan tenggat tercatat."
                : activeCopy.status === "BORROWED"
                  ? "Pratinjau: ditolak karena buku sedang dipinjam pengguna lain."
                  : "Pratinjau: buku berstatus Baca di Tempat sehingga tidak dapat dipinjam keluar."}
            </div>
          </div>
        ) : null}

        {validationStage >= 5 ? (
          <button
            type="button"
            className="tp-run is-secondary"
            onClick={() => setValidationStage(0)}
          >
            Ulangi simulasi validasi
          </button>
        ) : null}
      </>
    );
  } else {
    panelContent = (
      <>
        <div className="tp-row" data-st="" style={{ paddingTop: 2 }}>
          <div>
            <b>Simulasi kondisi offline</b>
            <span>Permintaan disimpan di IndexedDB, bukan dianggap berhasil.</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={offlineMode}
            aria-label="Simulasi kondisi offline"
            className="tp-switch"
            onClick={() => setOfflineMode((prev) => !prev)}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }} data-st="">
          <button
            type="button"
            className="tp-run is-secondary"
            disabled={!offlineMode}
            onClick={handleEnqueuePreview}
          >
            <WifiOff size={13} aria-hidden="true" />
            Catat antrean
          </button>
          <button type="button" className="tp-run" onClick={handleSyncPreview}>
            <RefreshCw size={13} aria-hidden="true" />
            Sinkronkan
          </button>
        </div>

        <ul className="tp-queue-list" data-st="" aria-live="polite">
          {queueItems.map((item) => (
            <li key={item.id} className="tp-queue-item">
              <div>
                <b style={{ fontSize: 11.5, display: "block" }}>{item.title}</b>
                <code>
                  {item.id} · {item.copyCode}
                </code>
              </div>
              <span
                className={`tp-status-pill ${
                  item.state === "PROCESSED"
                    ? "is-available"
                    : item.state === "REJECTED"
                      ? "is-rejected"
                      : "is-pending"
                }`}
              >
                {item.message}
              </span>
            </li>
          ))}
        </ul>

        <div className="tp-tg-box" data-st="">
          <Bell size={14} style={{ color: "var(--tp-agent)", flexShrink: 0 }} aria-hidden="true" />
          <span>Pengingat tenggat otomatis dirancang via Telegram Bot API setelah transaksi resmi.</span>
        </div>
      </>
    );
  }

  return (
    <>
      <section className="tp-way">
        <p className="tp-kicker" data-reveal="">
          ARSITEKTUR &amp; PENGALAMAN PENGGUNA
        </p>
        <h2 className="tp-h2" data-scrub="">
          <span>
            {"Dirancang untuk".split(" ").map((word, idx) => (
              <React.Fragment key={idx}>
                <span data-word="">{word}</span>{" "}
              </React.Fragment>
            ))}
          </span>
          <span>
            {"sirkulasi perpustakaan yang tenang.".split(" ").map((word, idx) => (
              <React.Fragment key={idx}>
                <span data-word="">{word}</span>{" "}
              </React.Fragment>
            ))}
          </span>
        </h2>
      </section>

      <section ref={sectionRef} className="tp-canvas" data-sec="produk">
        <div ref={pinRef} className="tp-canvas-pin">
          <div className="tp-canvas-copy">
            <div className="tp-canvas-name" data-reveal="">
              <span className="tp-orb" aria-hidden="true" />
              <h3>Pratinjau Alur TapIn</h3>
            </div>
            <p className="tp-canvas-text" data-reveal="">
              Simulasi interaktif empat tahapan sirkulasi mandiri—dari menempelkan tag fisik hingga
              sinkronisasi aman ketika sinyal kembali.
            </p>

            <ol className="tp-steps" data-reveal="">
              {WORKFLOW_STEPS.map((step, idx) => (
                <li key={step.title} className={idx === activeStep ? "is-on" : ""}>
                  <span className="tp-step-bar" aria-hidden="true">
                    <i />
                  </span>
                  <button
                    type="button"
                    className="tp-step-btn"
                    aria-expanded={idx === activeStep}
                    onClick={() => chooseStep(idx)}
                  >
                    <span className="tp-step-num">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{step.title}</span>
                  </button>
                  <div className="tp-step-body">
                    <div>
                      <p>{step.text}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <Vista
            src={LANDING_IMAGES.canvas}
            alt="Rak buku kayu perpustakaan universitas dengan lampu baca hijau"
            tones={TAPIN_RIDGES}
            sizes="(max-width: 1023px) 100vw, 60vw"
            className="tp-canvas-vista"
          >
            <div
              className="tp-app"
              role="region"
              aria-label={`Pratinjau TapIn: ${PANEL_HEADERS[currentPanel]}`}
            >
              <div className="tp-app-head">
                <span className="tp-orb is-sm" aria-hidden="true" />
                <span className="tp-app-title" key={currentPanel}>
                  {PANEL_HEADERS[currentPanel]}
                </span>
                <span className="tp-app-step">
                  {activeStep + 1}/{stepCount}
                </span>
              </div>
              <div ref={bodyRef} className="tp-app-body">
                {panelContent}
                <div className="tp-app-badge">
                  <span>PRATINJAU ALUR TAPIN</span>
                  <span>MODE SIMULASI · DATA CONTOH</span>
                </div>
              </div>
            </div>
          </Vista>
        </div>
      </section>
    </>
  );
}
