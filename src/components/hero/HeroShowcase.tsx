"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Position der Watt-Anzeige im Render tas-c08 (1792 × 2400 px), in Prozent.
 * Gemessen an den Segmenten der „88“-Anzeige im transparenten Stecker.
 */
const DISPLAY = { left: 31.5, top: 34.8, width: 9.2, height: 9.4 };
const ORIGIN = { x: DISPLAY.left + DISPLAY.width / 2, y: DISPLAY.top + DISPLAY.height / 2 };

const callouts = [
  { k: "01", title: "Live-Watt-Anzeige", body: "Das Display im Stecker zeigt in Echtzeit, wie viel Leistung gerade fließt." },
  { k: "02", title: "240 W · USB PD 3.1", body: "Genug Leistung für Laptop, Tablet und Smartphone. E-Marker-Chip inklusive." },
  { k: "03", title: "100 % Kupfer", body: "Reiner Kupferkern im dichten Nylon-Geflecht. 480 Mbps Datenübertragung." },
];

export default function HeroShowcase() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const digits = q<HTMLSpanElement>("[data-digits]")[0];
      const meter = { w: 0 };
      const render = () => {
        if (digits) digits.textContent = String(Math.round(meter.w)).padStart(3, " ");
      };

      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 768px)",
        },
        (ctx) => {
          const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };

          if (!motion) {
            meter.w = 240;
            render();
            gsap.set(q("[data-readout]"), { opacity: 1 });
            gsap.set(q("[data-final]"), { opacity: 1, y: 0 });
            return;
          }

          gsap.set(q("[data-product]"), { xPercent: desktop ? 22 : 8, yPercent: desktop ? 0 : 22, rotation: -7, scale: desktop ? 1 : 0.85 });
          gsap.set(q("[data-callout]"), { opacity: 0, y: 30 });
          gsap.set(q("[data-callbg]"), { opacity: 0 });
          gsap.set(q("[data-final]"), { opacity: 0, y: 40 });
          gsap.set(q("[data-readout]"), { opacity: 0 });

          // Intro beim Laden
          gsap.from(q("[data-intro]"), { y: 60, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, delay: 0.15 });
          gsap.from(q("[data-product-in]"), { y: 120, opacity: 0, duration: 1.6, ease: "expo.out", delay: 0.25, clearProps: "all" });

          const tl = gsap.timeline({
            defaults: { ease: "power2.inOut" },
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "+=380%",
              scrub: 0.8,
              pin: q("[data-stage]")[0],
              invalidateOnRefresh: true,
            },
          });

          // 1) Headline weg, Kamera fährt auf das Display
          tl.to(q("[data-headline]"), { yPercent: -30, opacity: 0, duration: 0.8 }, 0)
            .to(q("[data-scroll-hint]"), { opacity: 0, duration: 0.3 }, 0)
            .to(
              q("[data-product]"),
              {
                xPercent: 50 - ORIGIN.x,
                yPercent: 50 - ORIGIN.y,
                // Desktop: Display rechts der Mitte, links ist Platz für die Funktionen
                x: () => (desktop ? window.innerWidth * 0.16 : 0),
                y: () => (desktop ? 0 : -window.innerHeight * 0.14),
                rotation: 0,
                scale: desktop ? 2.7 : 2.4,
                duration: 1.6,
              },
              0.1,
            )
            .to(q("[data-readout]"), { opacity: 1, duration: 0.25, ease: "none" }, 0.9)
            .to(q("[data-glow]"), { opacity: 1, scale: 1, duration: 0.6 }, 0.9)
            .to(q("[data-callbg]"), { opacity: 1, duration: 0.3 }, 1.2)
            .to(meter, { w: 240, duration: 1.4, ease: "power1.in", onUpdate: render }, 1.0);

          // 2) Funktionen nacheinander einblenden
          q("[data-callout]").forEach((el, i) => {
            const at = 1.3 + i * 0.55;
            tl.to(el, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, at);
            if (i < 2) tl.to(el, { opacity: 0.25, duration: 0.3 }, at + 0.55);
          });

          // 3) Rausfahren, Produkt links, Abschluss-Text rechts
          tl.to(q("[data-callout]"), { opacity: 0, y: -20, duration: 0.4, stagger: 0.05 }, 3.3)
            .to(q("[data-callbg]"), { opacity: 0, duration: 0.4 }, 3.4)
            .to(q("[data-glow]"), { opacity: 0.35, duration: 0.6 }, 3.4)
            .to(
              q("[data-product]"),
              { x: 0, y: 0, xPercent: desktop ? -42 : 0, yPercent: desktop ? 0 : -16, scale: desktop ? 1.02 : 0.72, rotation: 4, duration: 1.4 },
              3.4,
            )
            .to(q("[data-final]"), { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" }, 4.2)
            .to({}, { duration: 0.4 });
        },
      );

      render();
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="TAS Display Cable 240 W" className="relative">
      <div data-stage className="relative h-svh w-full overflow-hidden bg-paper">
        {/* Hintergrund: feines Raster + Markenfarbe als leiser Verlauf */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 60% 50% at 70% 45%, rgba(138,28,44,0.07), transparent 70%), linear-gradient(to right, rgba(19,19,19,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(19,19,19,0.045) 1px, transparent 1px)",
            backgroundSize: "100% 100%, 96px 96px, 96px 96px",
          }}
        />

        {/* Headline */}
        <div data-headline className="absolute inset-x-0 top-0 z-10 mx-auto max-w-[1400px] px-5 pt-28 md:px-10 md:pt-40">
          <p data-intro className="eyebrow text-brand">
            Display Cable · TAS-C08
          </p>
          <h1 data-intro className="mt-5 max-w-[11ch] text-[clamp(3rem,9vw,8.5rem)] font-semibold leading-[0.9] tracking-[-0.045em]">
            Strom, sichtbar gemacht.
          </h1>
          <p data-intro className="mt-6 max-w-sm text-base text-muted md:text-lg">
            Ladekabel aus Berlin. Mit Live-Watt-Anzeige, bis zu 240 W und reinem Kupferkern.
          </p>
        </div>

        {/* Produkt */}
        <div className="absolute inset-0 grid place-items-center">
          <div data-product-in>
            <div
              data-product
              className="product-render relative aspect-[1792/2400] h-[70svh] will-change-transform md:h-[92svh]"
              style={{
                transformOrigin: `${ORIGIN.x}% ${ORIGIN.y}%`,
                containerType: "inline-size",
                maskImage: "linear-gradient(to bottom, black 82%, transparent 99%)",
              }}
            >
              <div
                data-glow
                aria-hidden
                className="absolute rounded-full opacity-0"
                style={{
                  left: `${ORIGIN.x - 9}%`,
                  top: `${ORIGIN.y - 7}%`,
                  width: "18%",
                  height: "14%",
                  transform: "scale(0.6)",
                  background: "radial-gradient(closest-side, rgba(255,90,54,0.35), transparent)",
                  filter: "blur(6px)",
                }}
              />
              <Image
                src="/products/tas-c08-hero.webp"
                alt="TAS Display Cable 240 W mit transparentem Stecker und Live-Watt-Anzeige"
                fill
                priority
                sizes="(min-width: 768px) 90vw, 100vw"
                quality={90}
                className="object-contain"
              />
              {/* Digitale Anzeige über dem Display im Render */}
              <div
                data-readout
                aria-hidden
                className="absolute flex flex-col items-center justify-center rounded-[0.6cqw] bg-[#17110f]/90"
                style={{
                  left: `${DISPLAY.left}%`,
                  top: `${DISPLAY.top}%`,
                  width: `${DISPLAY.width}%`,
                  height: `${DISPLAY.height}%`,
                }}
              >
                <span data-digits className="led-digits whitespace-pre text-[3.1cqw] leading-none font-medium">
                  {"  0"}
                </span>
                <span className="led-digits mt-[0.8cqw] text-[1.5cqw] leading-none">W</span>
              </div>
            </div>
          </div>
        </div>

        {/* Funktions-Callouts */}
        <div data-callbg aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[46svh] bg-gradient-to-t from-paper via-paper/95 to-transparent md:hidden" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 mx-auto max-w-[1400px] px-5 pb-8 md:inset-y-0 md:flex md:items-center md:px-10 md:py-0">
          <ol className="grid gap-4 md:max-w-sm md:gap-10">
            {callouts.map((c) => (
              <li key={c.k} data-callout className="border-t border-ink/15 pt-3 md:pt-4">
                <span className="eyebrow text-brand">{c.k}</span>
                <h2 className="mt-1 text-lg font-semibold tracking-tight md:mt-2 md:text-2xl">{c.title}</h2>
                <p className="mt-2 hidden text-sm leading-relaxed text-muted md:block">{c.body}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Abschluss */}
        <div className="absolute inset-0 z-10 mx-auto flex max-w-[1400px] items-end px-5 pb-12 md:items-center md:justify-end md:px-10 md:pb-0">
          <div className="max-w-md">
            <p data-final className="eyebrow text-brand">
              TAS-C08 · 200 cm
            </p>
            <h2 data-final className="mt-4 text-4xl font-semibold leading-[0.95] tracking-[-0.035em] md:text-6xl">
              USB-C Display Cable 240 W
            </h2>
            <p data-final className="mt-4 text-muted md:text-lg">
              Volle Leistung für alles, was du besitzt. Und du siehst jedes einzelne Watt.
            </p>
            <div data-final className="pointer-events-auto mt-8 flex flex-wrap gap-3">
              <a href="#kollektion" className="rounded-full bg-ink px-6 py-3 text-sm text-paper transition hover:bg-brand">
                Kollektion ansehen
              </a>
              <a href="#technik" className="rounded-full border border-ink/20 px-6 py-3 text-sm transition hover:border-ink">
                Technik
              </a>
            </div>
          </div>
        </div>

        <div data-scroll-hint className="eyebrow absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-muted">
          Scrollen
        </div>
      </div>
    </section>
  );
}
