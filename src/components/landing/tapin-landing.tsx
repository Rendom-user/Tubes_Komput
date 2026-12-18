"use client";

import * as React from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HeroSection, LandingNav } from "./hero-section";
import { WorkflowCanvas } from "./workflow-canvas";
import {
  CharacteristicsMarquee,
  ClosingCtaSection,
  LandingFooter,
} from "./closing-sections";
import { NfcDemo } from "./nfc-demo";
import { HelpSection } from "./help-section";
import { useReducedMotionPref } from "./primitives";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export function TapInLanding({
  navAuthSlot,
  mobileAuthSlot,
  heroCtaSlot,
  closingCtaSlot,
}: {
  navAuthSlot: React.ReactNode;
  mobileAuthSlot: React.ReactNode;
  heroCtaSlot: React.ReactNode;
  closingCtaSlot: React.ReactNode;
}) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotionPref();

  const handleNav = React.useCallback(
    (href: string, e?: React.MouseEvent) => {
      if (!href.startsWith("#")) return;
      const root = rootRef.current;
      const target = root?.querySelector(`[data-sec="${href.slice(1)}"]`) as HTMLElement | null;
      if (!target) return;
      if (e) e.preventDefault();
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    },
    [reduced],
  );

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const absTop = (el: HTMLElement) => {
      let y = 0;
      let node: HTMLElement | null = el;
      while (node) {
        y += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      return y;
    };

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);

        const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
        intro
          .from(q(".tp-nav"), {
            y: -22,
            autoAlpha: 0,
            duration: 0.9,
            clearProps: "transform,opacity,visibility",
          })
          .from(
            q("[data-line]"),
            { yPercent: 115, rotate: 2.2, duration: 1.2, stagger: 0.1 },
            0.08,
          )
          .from(
            q(".tp-hero-copy [data-intro]"),
            { y: 18, autoAlpha: 0, duration: 1, stagger: 0.08 },
            0.25,
          )
          .from(
            q("[data-hero-stage]"),
            { y: 90, autoAlpha: 0, scale: 0.95, duration: 1.4 },
            0.3,
          );

        const heroVista = root.querySelector(".tp-hero-vista") as HTMLElement | null;
        if (heroVista) {
          const st = {
            start: 0,
            end: () => Math.max(220, absTop(heroVista) - window.innerHeight * 0.08),
            scrub: 0.6,
            refreshPriority: 2,
            invalidateOnRefresh: true,
          };
          gsap.to(heroVista, {
            "--tp-in": "0px",
            "--tp-r": "0px",
            ease: "none",
            scrollTrigger: st,
          });
          const media = heroVista.querySelector("[data-vista-media]");
          if (media) {
            gsap.fromTo(media, { scale: 1.14 }, { scale: 1, ease: "none", scrollTrigger: st });
          }
          const chat = heroVista.querySelector("[data-chat]");
          if (chat) {
            gsap.to(chat, {
              y: -44,
              ease: "none",
              scrollTrigger: {
                trigger: heroVista,
                start: "top 40%",
                end: "bottom top",
                scrub: true,
                refreshPriority: 2,
                invalidateOnRefresh: true,
              },
            });
          }

          const drift = heroVista.querySelector("[data-vista-drift]");
          if (drift) {
            const xTo = gsap.quickTo(drift, "x", { duration: 1.2, ease: "power3.out" });
            const yTo = gsap.quickTo(drift, "y", { duration: 1.2, ease: "power3.out" });
            const bubbles = Array.from(
              heroVista.querySelectorAll("[data-depth]"),
            ) as HTMLElement[];

            const onPointerMove = (e: PointerEvent) => {
              if (e.pointerType !== "mouse") return;
              const bounds = heroVista.getBoundingClientRect();
              const nx = (e.clientX - bounds.left) / bounds.width - 0.5;
              const ny = (e.clientY - bounds.top) / bounds.height - 0.5;
              xTo(nx * -24);
              yTo(ny * -14);
              bubbles.forEach((el) => {
                const depth = Number(el.dataset.depth || 1);
                gsap.to(el, {
                  xPercent: nx * depth * 2.8,
                  yPercent: ny * depth * 3.6,
                  duration: 1,
                  ease: "power3.out",
                  overwrite: "auto",
                });
              });
            };

            heroVista.addEventListener("pointermove", onPointerMove);
            return () => heroVista.removeEventListener("pointermove", onPointerMove);
          }
        }
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const vistas = (Array.from(root.querySelectorAll(".tp-vista")) as HTMLElement[]).filter(
          (v) => !v.classList.contains("tp-hero-vista"),
        );

        vistas.forEach((vista) => {
          const pinParent = vista.closest(".tp-canvas-pin") as HTMLElement | null;
          const isCta = vista.classList.contains("tp-cta-vista");

          gsap.fromTo(
            vista,
            {
              clipPath: isCta
                ? "inset(10% 7% 10% 7% round 34px)"
                : "inset(6% 4% 6% 4% round 26px)",
            },
            {
              clipPath: "inset(0% 0% 0% 0% round 16px)",
              ease: "none",
              scrollTrigger: {
                trigger: vista,
                start: "top 95%",
                end: isCta ? "top 58%" : "top 56%",
                scrub: 0.4,
                pinnedContainer: pinParent || undefined,
                refreshPriority: pinParent ? 1 : -1,
                invalidateOnRefresh: true,
              },
            },
          );

          const media = vista.querySelector("[data-vista-media]");
          if (media) {
            gsap.fromTo(
              media,
              { yPercent: -6 },
              {
                yPercent: 6,
                ease: "none",
                scrollTrigger: {
                  trigger: vista,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                  pinnedContainer: pinParent || undefined,
                  refreshPriority: pinParent ? 1 : -1,
                  invalidateOnRefresh: true,
                },
              },
            );
          }
        });

        (Array.from(root.querySelectorAll("[data-scrub]")) as HTMLElement[]).forEach((heading) => {
          gsap.fromTo(
            heading.querySelectorAll("[data-word]"),
            { opacity: 0.16 },
            {
              opacity: 1,
              stagger: 0.1,
              ease: "none",
              scrollTrigger: {
                trigger: heading,
                start: "top 86%",
                end: "top 44%",
                scrub: true,
                refreshPriority: 2,
                invalidateOnRefresh: true,
              },
            },
          );
        });

        const revealItems = Array.from(root.querySelectorAll("[data-reveal]")) as HTMLElement[];
        gsap.set(revealItems, { autoAlpha: 0, y: 24 });
        ScrollTrigger.batch(revealItems, {
          start: "top 96%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              ease: "expo.out",
              stagger: 0.07,
              overwrite: true,
            }),
        });

        const footWord = root.querySelector("[data-foot-word]");
        if (footWord && footWord.parentElement) {
          gsap.fromTo(
            footWord,
            { y: 28, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.85,
              ease: "expo.out",
              scrollTrigger: {
                trigger: footWord.parentElement,
                start: "top 98%",
                once: true,
                refreshPriority: -1,
                invalidateOnRefresh: true,
              },
            },
          );
        }
      });
    }, root);

    const refreshAll = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    const rafId = requestAnimationFrame(refreshAll);
    const timerId = window.setTimeout(refreshAll, 240);
    const onLoad = () => refreshAll();
    window.addEventListener("load", onLoad);
    if (document.fonts?.ready) {
      document.fonts.ready.then(refreshAll).catch(() => {});
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener("load", onLoad);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className="tp-root">
      <LandingNav
        navAuthSlot={navAuthSlot}
        mobileAuthSlot={mobileAuthSlot}
        onNav={handleNav}
      />
      <main>
        <HeroSection heroCtaSlot={heroCtaSlot} reduced={reduced} onNav={handleNav} />
        <CharacteristicsMarquee />
        <WorkflowCanvas reduced={reduced} />
        <NfcDemo />
        <HelpSection />
        <ClosingCtaSection closingCtaSlot={closingCtaSlot} />
      </main>
      <LandingFooter onNav={handleNav} />
    </div>
  );
}
