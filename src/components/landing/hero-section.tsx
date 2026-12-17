"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Menu, X } from "lucide-react";
import { gsap } from "gsap";
import {
  HERO_SCENARIOS,
  LANDING_IMAGES,
  LANDING_NAV_LINKS,
  TAPIN_RIDGES,
} from "./tapin-landing-data";
import {
  TapInMark,
  Vista,
  WordsSpan,
  useElementVisible,
} from "./primitives";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export function LandingNav({
  navAuthSlot,
  mobileAuthSlot,
  onNav,
}: {
  navAuthSlot: React.ReactNode;
  mobileAuthSlot: React.ReactNode;
  onNav: (href: string, e?: React.MouseEvent) => void;
}) {
  const [scrolled, setScrolled] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const linksRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (y > 640 && y - lastY > 6) setHidden(true);
      else if (lastY - y > 6 || y < 640) setHidden(false);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleHover = (e: React.PointerEvent | React.FocusEvent) => {
    const box = linksRef.current;
    const target = e.currentTarget as HTMLElement;
    if (!box) return;
    box.style.setProperty("--tp-lx", `${target.offsetLeft}px`);
    box.style.setProperty("--tp-lw", `${target.offsetWidth}px`);
    box.style.setProperty("--tp-lo", "1");
  };

  const handleLeave = () => {
    linksRef.current?.style.setProperty("--tp-lo", "0");
  };

  return (
    <header
      className={`tp-nav${scrolled ? " is-scrolled" : ""}${hidden && !open ? " is-hidden" : ""}`}
    >
      <Link
        href="/"
        className="tp-brand"
        onClick={(e) => onNav("#tentang", e)}
        aria-label="TapIn beranda"
      >
        <TapInMark size={22} />
        <span>
          tapin<span className="tp-brand-dot">.</span>
        </span>
      </Link>

      <nav
        ref={linksRef}
        className="tp-links"
        aria-label="Navigasi utama"
        onPointerLeave={handleLeave}
      >
        {LANDING_NAV_LINKS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="tp-link"
            onPointerEnter={handleHover}
            onFocus={handleHover}
            onBlur={handleLeave}
            onClick={(e) => onNav(item.href, e)}
          >
            {item.label}
          </a>
        ))}
      </nav>

      <div className="tp-nav-end">
        {navAuthSlot}
        <button
          type="button"
          className="tp-burger"
          aria-label="Buka menu navigasi"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <Menu size={18} aria-hidden="true" />
        </button>
      </div>

      {open ? (
        <div
          className="tp-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
        >
          <div className="tp-sheet-top">
            <span className="tp-brand">
              <TapInMark size={22} />
              <span>
                tapin<span className="tp-brand-dot">.</span>
              </span>
            </span>
            <button
              type="button"
              className="tp-burger"
              aria-label="Tutup menu navigasi"
              onClick={() => setOpen(false)}
              autoFocus
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="tp-sheet-links">
            {LANDING_NAV_LINKS.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                style={{ animationDelay: `${60 + idx * 45}ms` }}
                onClick={(e) => {
                  setOpen(false);
                  onNav(item.href, e);
                }}
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="tp-sheet-end">{mobileAuthSlot}</div>
        </div>
      ) : null}
    </header>
  );
}

function HeroScenarioStage({
  reduced,
  onNav,
}: {
  reduced: boolean;
  onNav: (href: string, e?: React.MouseEvent) => void;
}) {
  const [scenarioIdx, setScenarioIdx] = React.useState(0);
  const [hovered, setHovered] = React.useState(false);

  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const alertRef = React.useRef<HTMLDivElement | null>(null);
  const agentRef = React.useRef<HTMLDivElement | null>(null);
  const typingRef = React.useRef<HTMLDivElement | null>(null);
  const bodyRef = React.useRef<HTMLDivElement | null>(null);
  const voiceRef = React.useRef<HTMLDivElement | null>(null);
  const timelineRef = React.useRef<gsap.core.Timeline | null>(null);

  const visible = useElementVisible(wrapRef, 0.15);
  const total = HERO_SCENARIOS.length;
  const current = HERO_SCENARIOS[scenarioIdx % total];

  useIsoLayoutEffect(() => {
    const agentEl = agentRef.current;
    const alertEl = alertRef.current;
    const voiceEl = voiceRef.current;
    const typingEl = typingRef.current;
    const bodyEl = bodyRef.current;
    const wrapEl = wrapRef.current;
    if (!agentEl || !alertEl || !voiceEl || !typingEl || !bodyEl || !wrapEl) {
      return;
    }

    const ctx = gsap.context(() => {
      if (reduced) {
        wrapEl.style.setProperty("--tp-cp", "1");
        gsap.set([alertEl, agentEl, bodyEl, voiceEl], { clearProps: "all" });
        gsap.set(typingEl, { autoAlpha: 0 });
        return;
      }

      const targetW = agentEl.offsetWidth;
      const targetH = agentEl.offsetHeight;
      const voiceW = voiceEl.offsetWidth;
      const voiceH = voiceEl.offsetHeight;

      const tl = gsap.timeline({
        onUpdate: () => wrapEl.style.setProperty("--tp-cp", String(tl.progress())),
        onComplete: () => setScenarioIdx((prev) => (prev + 1) % total),
      });

      tl.set([alertEl, agentEl, voiceEl, bodyEl], { autoAlpha: 0 });
      tl.set(typingEl, { autoAlpha: 1 });
      tl.fromTo(
        alertEl,
        { y: 24, scale: 0.93, filter: "blur(8px)" },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.8,
          ease: "expo.out",
        },
        0.2,
      );
      tl.fromTo(
        agentEl,
        { width: 64, height: 40, y: 18, scale: 0.86 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.6)" },
        1.05,
      );
      tl.to(typingEl, { autoAlpha: 0, duration: 0.2 }, 2.25);
      tl.to(agentEl, { width: targetW, height: targetH, duration: 0.8, ease: "expo.inOut" }, 2.2);
      tl.set(bodyEl, { autoAlpha: 1 }, 2.55);
      tl.fromTo(
        bodyEl.querySelectorAll("[data-w],[data-link]"),
        { autoAlpha: 0, y: 6 },
        { autoAlpha: 1, y: 0, duration: 0.36, stagger: 0.022, ease: "power2.out" },
        2.58,
      );
      tl.fromTo(
        voiceEl,
        { width: voiceH, y: 14, scale: 0.9 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: "back.out(1.5)" },
        3.85,
      );
      tl.to(voiceEl, { width: voiceW, duration: 0.75, ease: "expo.inOut" }, 4.15);
      tl.fromTo(
        voiceEl.querySelectorAll("[data-w]"),
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.16, stagger: 0.06 },
        4.45,
      );
      tl.add(() => {
        gsap.set([agentEl, voiceEl], { clearProps: "width,height" });
      }, 5.0);
      tl.to({}, { duration: 3.4 });
      tl.to([alertEl, agentEl, voiceEl], {
        autoAlpha: 0,
        y: -16,
        filter: "blur(6px)",
        duration: 0.45,
        stagger: 0.06,
        ease: "power2.in",
      });

      timelineRef.current = tl;
    }, wrapEl);

    return () => {
      ctx.revert();
      timelineRef.current = null;
    };
  }, [scenarioIdx, reduced, total, current.alert, current.reply, current.statusPill]);

  React.useEffect(() => {
    const tl = timelineRef.current;
    if (!tl) return;
    if (hovered || !visible) tl.pause();
    else tl.resume();
  }, [hovered, visible, scenarioIdx, reduced]);

  return (
    <div
      ref={wrapRef}
      className="tp-chat"
      data-chat=""
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <p className="tp-live" aria-label="Pratinjau simulasi alur prototipe TapIn">
        <span>SIMULASI ALUR · PROTOTIPE</span>
      </p>

      <div ref={alertRef} className="tp-b tp-b-alert" data-depth="1.35">
        <span className="tp-b-dot" aria-hidden="true" />
        <div>
          <span className="tp-b-kicker">{current.contextLabel}</span>
          <p>{current.alert}</p>
        </div>
      </div>

      <div ref={agentRef} className="tp-b tp-b-agent" data-depth="0.8">
        <div ref={typingRef} className="tp-typing" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div ref={bodyRef} className="tp-b-in">
          <span className="tp-b-dot" aria-hidden="true" />
          <div>
            <span className="tp-b-kicker">{current.replyTitle}</span>
            <p className="tp-b-text">
              <WordsSpan text={current.reply} />
            </p>
            <a
              className="tp-b-link"
              data-link=""
              href={current.replyLinkHref}
              onClick={(e) => onNav(current.replyLinkHref, e)}
            >
              <span>{current.replyLinkLabel}</span>
              <ArrowRight size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div ref={voiceRef} className="tp-voice" data-depth="0.4">
        <span className="tp-eq" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span>
          <WordsSpan text={current.statusPill} />
        </span>
      </div>

      <p className="tp-powered">
        Konsep sirkulasi mandiri <TapInMark size={13} /> <b>TapIn</b>
      </p>

      <div className="tp-scenes" role="group" aria-label="Pilih skenario simulasi">
        {HERO_SCENARIOS.map((sc, idx) => (
          <button
            key={sc.label}
            type="button"
            className="tp-scene"
            aria-pressed={idx === scenarioIdx}
            onClick={() => setScenarioIdx(idx)}
          >
            {sc.label}
            <i aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function HeroSection({
  heroCtaSlot,
  reduced,
  onNav,
}: {
  heroCtaSlot: React.ReactNode;
  reduced: boolean;
  onNav: (href: string, e?: React.MouseEvent) => void;
}) {
  return (
    <section className="tp-hero" data-sec="tentang">
      <div className="tp-hero-copy">
        <a
          href="#produk"
          className="tp-badge"
          data-intro=""
          onClick={(e) => onNav("#produk", e)}
        >
          <span className="tp-badge-dot" aria-hidden="true" />
          <span>PERPUSTAKAAN MANDIRI · NFC &amp; QR CODE</span>
          <ChevronRight size={13} aria-hidden="true" />
        </a>

        <h1 className="tp-title" aria-label="Cerita berikutnya dimulai di sini.">
          <span className="tp-line" aria-hidden="true">
            <span className="tp-line-in" data-line="">
              Cerita berikutnya
            </span>
          </span>
          <span className="tp-line" aria-hidden="true">
            <span className="tp-line-in" data-line="">
              <em>dimulai</em> di sini.
            </span>
          </span>
        </h1>

        <p className="tp-sub" data-intro="">
          Pinjam dan kembalikan buku langsung dari rak menggunakan stiker NFC atau QR code.
          Dirancang mobile-first tanpa antrean di meja sirkulasi.
        </p>

        <div className="tp-hero-cta" data-intro="">
          {heroCtaSlot}
          <a
            href="#produk"
            className="tp-hero-secondary"
            onClick={(e) => onNav("#produk", e)}
          >
            <span>Lihat cara kerja</span>
            <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="tp-hero-stage" data-hero-stage="">
        <Vista
          src={LANDING_IMAGES.hero}
          alt="Suasana ruang baca perpustakaan kampus pada pagi hari"
          tones={TAPIN_RIDGES}
          eager
          className="tp-hero-vista"
        >
          <HeroScenarioStage reduced={reduced} onNav={onNav} />
        </Vista>
        <p className="tp-proto-strip">
          TapIn sedang dalam tahap pengembangan: autentikasi akun &amp; profil mahasiswa sudah aktif,
          sedangkan pemindaian NFC/QR, katalog, transaksi pinjam–kembali, dan antrean offline sedang
          dibangun.
        </p>
      </div>
    </section>
  );
}
