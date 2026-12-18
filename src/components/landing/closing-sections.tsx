"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import {
  FOOTER_COLUMNS,
  LANDING_IMAGES,
  PERVASIVE_PILLARS,
  PROJECT_TARGETS,
  TAPIN_NIGHT_RIDGES,
} from "./tapin-landing-data";
import { TapInMark, Vista } from "./primitives";

export function CharacteristicsMarquee() {
  const repeated = [...PERVASIVE_PILLARS, ...PERVASIVE_PILLARS];

  return (
    <section
      className="tp-logos"
      data-sec="karakteristik"
      aria-label="Karakteristik komputasi pervasif TapIn"
    >
      <p className="tp-logos-label" data-reveal="">
        Empat karakteristik komputasi pervasif dan prinsip inti yang mendasari arsitektur TapIn
      </p>
      <div className="tp-marquee" data-reveal="">
        <ul className="tp-track">
          {repeated.map((pillar, index) => (
            <li
              key={`${pillar.name}-${index}`}
              className="tp-pillar"
              aria-hidden={index >= PERVASIVE_PILLARS.length ? true : undefined}
            >
              <span className={`tp-pillar-name is-${pillar.style}`}>{pillar.name}</span>
              <span className="tp-pillar-sub">{pillar.subtitle}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ProjectTargetsSection() {
  return (
    <section className="tp-stats" aria-label="Target perancangan dan status proyek">
      <div className="tp-stats-head">
        <div>
          <p className="tp-kicker" data-reveal="">
            TARGET &amp; STATUS PROYEK
          </p>
          <h2 className="tp-h2" data-reveal="">
            Target rancangan dalam proposal.
          </h2>
        </div>
      </div>
      <div className="tp-stat-grid">
        {PROJECT_TARGETS.map((item) => (
          <div key={item.label} className="tp-stat" data-reveal="">
            <small className={item.strikeNote ? "is-strike" : undefined}>{item.note}</small>
            <b>{item.value}</b>
            <span>{item.label}</span>
            <p>{item.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ClosingCtaSection({
  closingCtaSlot,
}: {
  closingCtaSlot: React.ReactNode;
}) {
  return (
    <section className="tp-cta" data-sec="mulai">
      <Vista
        src={LANDING_IMAGES.cta}
        alt="Ruang baca perpustakaan pada sore hari dengan lampu meja kuningan"
        tones={TAPIN_NIGHT_RIDGES}
        className="tp-cta-vista"
      >
        <div className="tp-cta-in">
          <p className="tp-kicker" data-reveal="">
            MULAI SEKARANG
          </p>
          <h2 className="tp-h2" data-reveal="">
            <span>Siap membuka</span>
            <span>halaman baru?</span>
          </h2>
          <p className="tp-cta-text" data-reveal="">
            Masuk ke akunmu, lengkapi profil serta NIM, dan gunakan katalog, pemindai NFC/QR,
            serta dashboard TapIn.
          </p>
          <div className="tp-cta-action" data-reveal="">
            {closingCtaSlot}
          </div>
          <ul className="tp-assure" data-reveal="">
            <li>
              <ShieldCheck size={13} aria-hidden="true" />
              Supabase Auth Aktif
            </li>
            <li>
              <ShieldCheck size={13} aria-hidden="true" />
              Profil &amp; NIM Terlindungi RLS
            </li>
            <li>
              <ShieldCheck size={13} aria-hidden="true" />
              PWA Mobile-First
            </li>
          </ul>
        </div>
      </Vista>
    </section>
  );
}

export function LandingFooter({
  onNav,
}: {
  onNav: (href: string, e?: React.MouseEvent) => void;
}) {
  return (
    <footer className="tp-foot">
      <div className="tp-foot-top">
        <div className="tp-foot-brand">
          <span className="tp-brand">
            <TapInMark size={22} />
            <span>
              TapIn<span className="tp-brand-dot">.</span>
            </span>
          </span>
          <p>
            Prototipe sistem peminjaman buku perpustakaan mandiri berbasis stiker NFC NTAG213 dan QR
            Code.
          </p>
          <span className="tp-status">Login &amp; sirkulasi aktif · Antrean offline ditunda</span>
        </div>

        {FOOTER_COLUMNS.map((column) => (
          <div key={column.title} className="tp-foot-col">
            <h4>{column.title}</h4>
            <ul>
              {column.links.map((link) => (
                <li key={link.label}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="tp-foot-ext"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  ) : link.href.startsWith("/") ? (
                    <Link href={link.href}>{link.label}</Link>
                  ) : (
                    <a href={link.href} onClick={(e) => onNav(link.href, e)}>
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="tp-foot-word" aria-hidden="true">
        <span className="tp-foot-word-text" data-foot-word="">
          TapIn<em className="tp-foot-dot">.</em>
        </span>
      </div>

      <div className="tp-foot-bottom">
        <span>TapIn · Sistem Perpustakaan Mandiri 2026</span>
        <span>Berbasis NFC NTAG213, QR Code, dan Web PWA</span>
      </div>
    </footer>
  );
}
