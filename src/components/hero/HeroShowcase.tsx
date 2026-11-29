"use client";

import Image from "next/image";
import Link from "next/link";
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
  { label: "Anzeige", value: "Live, in Watt", note: "Das Display im Stecker zeigt die Leistung, die gerade tatsächlich fließt." },
  { label: "Leistung", value: "240 W, USB PD 3.1", note: "E-Marker-Chip im Stecker. Genug für Notebooks mit bis zu 240-W-Netzteil." },
  { label: "Leiter", value: "Kupfer, Nylongeflecht", note: "Reiner Kupferkern, 480 Mbps Daten, 200 cm lang." },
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

          gsap.set(q("[data-product]"), { xPercent: desktop ? 30 : 8, yPercent: desktop ? 0 : 22, rotation: -7, scale: desktop ? 1 : 0.85 });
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
            .to(q("[data-callbg]"), { opacity: 1, duration: 0.3 }, 1.2)
            .to(meter, { w: 240, duration: 1.4, ease: "power1.in", onUpdate: render }, 1.0);

          // 2) Funktionen nacheinander einblenden
          q("[data-callout]").forEach((el, i) => {
            const at = 1.3 + i * 0.55;
            tl.to(el, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, at);
            if (i < 2) tl.to(el, { opacity: 0.35, duration: 0.3 }, at + 0.55);
          });

          // 3) Rausfahren, Produkt links, Abschluss-Text rechts
          tl.to(q("[data-callout]"), { opacity: 0, y: -20, duration: 0.4, stagger: 0.05 }, 3.3)
            .to(q("[data-callbg]"), { opacity: 0, duration: 0.4 }, 3.4)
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

        {/* Headline */}
        <div data-headline className="absolute inset-x-0 top-0 z-10 mx-auto max-w-[1400px] px-5 pt-24 md:px-10 md:pt-36">
          <p data-intro className="text-sm text-muted">
            TAS-C08 &nbsp;/&nbsp; USB-C Display Cable
          </p>
          <h1 data-intro className="mt-4 max-w-[9ch] text-[clamp(3rem,8.4vw,8rem)] font-medium leading-[0.92] tracking-[-0.05em]">
            Du siehst, was fließt.
          </h1>
          <p data-intro className="mt-6 max-w-[30ch] text-[15px] leading-snug text-ink/70 md:text-base">
            Ein Ladekabel mit Anzeige im Stecker. Bis 240&nbsp;W. Von TAS aus Berlin.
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
                className="absolute flex flex-col items-center justify-center rounded-[0.3cqw] bg-[#17110f]/90"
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

        {/* Datenblatt-Zeilen */}
        <div data-callbg aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[42svh] bg-paper md:hidden" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 mx-auto max-w-[1400px] px-5 pb-8 md:inset-y-0 md:flex md:items-center md:px-10 md:py-0">
          <dl className="w-full md:max-w-[22rem]">
            {callouts.map((c) => (
              <div key={c.label} data-callout className="grid grid-cols-[6.5rem_1fr] gap-x-4 border-t border-ink py-3 md:py-5">
                <dt className="text-sm text-muted">{c.label}</dt>
                <dd>
                  <span className="block text-lg font-medium leading-tight md:text-[1.375rem]">{c.value}</span>
                  <span className="mt-1.5 hidden text-sm leading-snug text-muted md:block">{c.note}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Abschluss */}
        <div className="absolute inset-0 z-10 mx-auto flex max-w-[1400px] items-end px-5 pb-12 md:items-center md:justify-end md:px-10 md:pb-0">
          <div className="max-w-[26rem]">
            <p data-final className="text-sm text-muted">
              TAS-C08 &nbsp;/&nbsp; 200 cm &nbsp;/&nbsp; schwarz
            </p>
            <h2 data-final className="mt-3 text-4xl font-medium leading-[0.95] tracking-[-0.04em] md:text-[3.6rem]">
              USB-C Display Cable, 240&nbsp;W
            </h2>
            <p data-final className="mt-5 text-ink/70">
              Ladegerät, Kabel oder Gerät drosselt? Am Stecker liest du es sofort ab.
            </p>
            <div data-final className="pointer-events-auto mt-8 flex items-center gap-8">
              <Link href="/produkte/usb-c-display-kabel-240w-200cm" className="bg-ink px-6 py-3.5 text-sm text-paper transition-colors hover:bg-brand">
                Zum Produkt
              </Link>
              <a href="#kollektion" className="text-sm underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-ink">
                Alle zehn Kabel
              </a>
            </div>
          </div>
        </div>

        <div data-scroll-hint aria-hidden className="absolute bottom-6 left-5 z-10 text-sm text-muted md:left-10">
          ↓
        </div>
      </div>
    </section>
  );
}
