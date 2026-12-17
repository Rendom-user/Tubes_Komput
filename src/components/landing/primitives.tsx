"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { TAPIN_RIDGES } from "./tapin-landing-data";

export function useReducedMotionPref(): boolean {
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return reduced;
}

export function useElementVisible(
  ref: React.RefObject<HTMLElement | null>,
  threshold = 0.18,
): boolean {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setVisible(entries[0].isIntersecting);
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, threshold]);

  return visible;
}

export function TapInMark({ size = 22 }: { size?: number }) {
  return (
    <svg
      className="tp-svg"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      fill="none"
    >
      <rect x="4" y="21" width="24" height="5.2" rx="2.6" fill="currentColor" />
      <rect
        x="7"
        y="13.5"
        width="18"
        height="4.8"
        rx="2.4"
        fill="currentColor"
        opacity="0.82"
      />
      <rect
        x="10.5"
        y="6.4"
        width="11"
        height="4.4"
        rx="2.2"
        fill="currentColor"
        opacity="0.62"
      />
      <circle cx="24.5" cy="7.5" r="2.6" fill="var(--tp-accent)" />
    </svg>
  );
}

function ridgePath(seed: number, base: number, amp: number, w = 1600, h = 900) {
  let d = `M0 ${h}L0 ${base}`;
  for (let x = 0; x <= w; x += 100) {
    const y =
      base +
      Math.sin(x * 0.0042 + seed) * amp +
      Math.cos(x * 0.011 + seed * 1.7) * (amp * 0.42);
    d += `L${x} ${Math.round(y)}`;
  }
  return `${d}L${w} ${h}Z`;
}

function RidgesFallback({ tones }: { tones: string[] }) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const palette = tones.length >= 6 ? tones : TAPIN_RIDGES;

  return (
    <svg
      className="tp-ridges"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette[0]} />
          <stop offset="0.72" stopColor={palette[1]} />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${uid}-sky)`} />
      <path d={ridgePath(3, 470, 68)} fill={palette[2]} opacity="0.78" />
      <path d={ridgePath(11, 565, 76)} fill={palette[3]} opacity="0.86" />
      <path d={ridgePath(23, 665, 68)} fill={palette[4]} />
      <path d={ridgePath(41, 780, 56)} fill={palette[5]} />
    </svg>
  );
}

export function Vista({
  src,
  alt,
  tones,
  className,
  style,
  sizes = "100vw",
  eager = false,
  children,
}: {
  src: string;
  alt: string;
  tones: string[];
  className?: string;
  style?: React.CSSProperties;
  sizes?: string;
  eager?: boolean;
  children?: React.ReactNode;
}) {
  const [loadedSrc, setLoadedSrc] = React.useState<string | null>(null);
  const loaded = loadedSrc === src;

  return (
    <div className={`tp-vista${className ? ` ${className}` : ""}`} style={style}>
      <div className="tp-vista-media" data-vista-media="">
        <div className="tp-vista-drift" data-vista-drift="">
          <RidgesFallback tones={tones} />
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            priority={eager}
            className="tp-img"
            data-ok={loaded ? "true" : "false"}
            onLoad={() => setLoadedSrc(src)}
          />
        </div>
      </div>
      <div className="tp-vista-shade" aria-hidden="true" />
      {children}
    </div>
  );
}

export function MagneticPill({
  label,
  href,
  onClick,
  size,
  tone,
  type = "button",
  disabled,
  reduced = false,
}: {
  label: string;
  href?: string;
  onClick?: (e: React.MouseEvent) => void;
  size?: "lg";
  tone?: "light";
  type?: "button" | "submit";
  disabled?: boolean;
  reduced?: boolean;
}) {
  const pillRef = React.useRef<HTMLElement | null>(null);
  const cls = `tp-pill${size === "lg" ? " is-lg" : ""}${tone === "light" ? " is-light" : ""}`;

  const handlePointerMove = (e: React.PointerEvent) => {
    const el = pillRef.current;
    if (!el || reduced || e.pointerType !== "mouse") return;
    const rect = el.getBoundingClientRect();
    gsap.to(el, {
      x: (e.clientX - rect.left - rect.width / 2) * 0.2,
      y: (e.clientY - rect.top - rect.height / 2) * 0.28,
      duration: 0.4,
      ease: "power3.out",
    });
  };

  const handlePointerLeave = () => {
    const el = pillRef.current;
    if (!el || reduced) return;
    gsap.to(el, { x: 0, y: 0, duration: 0.65, ease: "elastic.out(1, 0.45)" });
  };

  const inner = (
    <span className="tp-roll" data-t={label}>
      <span>{label}</span>
    </span>
  );

  if (href) {
    if (href.startsWith("/")) {
      return (
        <Link
          ref={(node) => {
            pillRef.current = node;
          }}
          href={href}
          className={cls}
          onClick={onClick}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          {inner}
        </Link>
      );
    }
    return (
      <a
        ref={(node) => {
          pillRef.current = node;
        }}
        href={href}
        className={cls}
        onClick={onClick}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      ref={(node) => {
        pillRef.current = node;
      }}
      type={type}
      disabled={disabled}
      className={cls}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {inner}
    </button>
  );
}

export function WordsSpan({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((word, index) => (
        <React.Fragment key={`${word}-${index}`}>
          <span data-w="">{word}</span>
          {index < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </>
  );
}
