"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import LedDisplay, { setLedValue } from "./LedDisplay";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Position des Anzeigefelds im Render tas-c08 (1792 × 2400 px), in Prozent:
 * x 568–742, y 820–1140 inklusive „W“/„PD“. Das Render zeigt nur „188“,
 * das echte Kabel drei volle Stellen, daher wird das Feld komplett überdeckt.
 */
const DISPLAY = { left: 31.7, top: 34.17, width: 9.71, height: 13.33 };
const ORIGIN = { x: DISPLAY.left + DISPLAY.width / 2, y: DISPLAY.top + DISPLAY.height / 2 };

export default function HeroShowcase({ t, lang }: { t: Dictionary["hero"]; lang: Locale }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const led = q("[data-readout]")[0];
      const bloom = q("[data-bloom]")[0];
      const meter = { w: 0 };
      const render = () => {
        setLedValue(led, meter.w);
        if (bloom) bloom.style.opacity = String(0.15 + (meter.w / 240) * 0.85);
      };

      const mm = gsap.matchMedia();
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 768px)" },
        (ctx) => {
          const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };

          if (!motion) {
            meter.w = 240;
            render();
            gsap.set(q("[data-readout], [data-bloom]"), { opacity: 1 });
            gsap.set(q("[data-final]"), { opacity: 1, y: 0 });
            return;
          }

          gsap.set(q("[data-product]"), { xPercent: desktop ? 30 : 8, yPercent: desktop ? 0 : 22, rotation: -7, scale: desktop ? 1 : 0.85 });
          gsap.set(q("[data-callout]"), { opacity: 0, y: 30 });
          gsap.set(q("[data-final]"), { opacity: 0, y: 40 });
          gsap.set(q("[data-readout], [data-bloom], [data-callbg]"), { opacity: 0 });

          gsap.from(q("[data-intro]"), { y: 80, opacity: 0, duration: 1.4, ease: "expo.out", stagger: 0.09, delay: 0.1 });
          gsap.from(q("[data-product-in]"), { y: 160, opacity: 0, duration: 1.8, ease: "expo.out", delay: 0.2, clearProps: "all" });
          gsap.from(q("[data-spot]"), { opacity: 0, scale: 0.6, duration: 2.2, ease: "power2.out", delay: 0.3 });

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

          tl.to(q("[data-headline]"), { yPercent: -30, opacity: 0, duration: 0.8 }, 0)
            .to(q("[data-scroll-hint]"), { opacity: 0, duration: 0.3 }, 0)
            .to(
              q("[data-product]"),
              {
                xPercent: 50 - ORIGIN.x,
                yPercent: 50 - ORIGIN.y,
                x: () => (desktop ? window.innerWidth * 0.16 : 0),
                y: () => (desktop ? 0 : -window.innerHeight * 0.14),
                rotation: 0,
                scale: desktop ? 2.7 : 2.4,
                duration: 1.6,
              },
              0.1,
            )
            .to(q("[data-spot]"), { opacity: 0.35, duration: 1.2 }, 0.1)
            .to(q("[data-readout]"), { opacity: 1, duration: 0.25, ease: "none" }, 0.9)
            .to(q("[data-callbg]"), { opacity: 1, duration: 0.3 }, 1.2)
            .to(meter, { w: 240, duration: 1.4, ease: "power1.in", onUpdate: render }, 1.0);

          q("[data-callout]").forEach((el, i) => {
            const at = 1.3 + i * 0.55;
            tl.to(el, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, at);
            if (i < 2) tl.to(el, { opacity: 0.35, duration: 0.3 }, at + 0.55);
          });

          tl.to(q("[data-callout]"), { opacity: 0, y: -20, duration: 0.4, stagger: 0.05 }, 3.3)
            .to(q("[data-callbg]"), { opacity: 0, duration: 0.4 }, 3.4)
            .to(q("[data-spot]"), { opacity: 1, duration: 1 }, 3.4)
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
    <section ref={root} aria-label={t.finalTitle} data-theme="dark" className="relative bg-night text-paper">
      <div data-stage className="relative h-svh w-full overflow-hidden bg-night">
        {/* Studiolicht hinter dem Produkt: warm von oben, Bordeaux vom Boden */}
        <div
          data-spot
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(40% 55% at 62% 42%, rgba(207,163,94,0.16), transparent 70%), radial-gradient(70% 45% at 55% 110%, rgba(138,28,44,0.55), transparent 70%)",
          }}
        />

        <div data-headline className="absolute inset-x-0 top-0 z-10 mx-auto max-w-[1440px] px-5 pt-28 md:px-10 md:pt-40">
          <p data-intro className="text-sm text-paper/55">
            {t.kicker}
          </p>
          <h1 data-intro className="mt-5 max-w-[10ch] text-[clamp(3.2rem,9vw,9rem)] font-medium leading-[0.88] tracking-[-0.055em]">
            {t.slogan}
          </h1>
          <p data-intro className="mt-7 max-w-[32ch] text-[15px] leading-snug text-paper/65 md:text-base">
            {t.sub}
          </p>
        </div>

        <div className="absolute inset-0 grid place-items-center">
          <div data-product-in>
            <div
              data-product
              className="relative aspect-[1792/2400] h-[70svh] will-change-transform md:h-[94svh]"
              style={{
                transformOrigin: `${ORIGIN.x}% ${ORIGIN.y}%`,
                containerType: "inline-size",
                maskImage: "linear-gradient(to bottom, black 80%, transparent 99%)",
              }}
            >
              {/* Licht der LEDs auf dem Gehäuse */}
              <div
                data-bloom
                aria-hidden
                className="absolute rounded-full"
                style={{
                  left: `${DISPLAY.left - 4}%`,
                  top: `${DISPLAY.top - 2}%`,
                  width: `${DISPLAY.width + 8}%`,
                  height: `${DISPLAY.height + 4}%`,
                  background: "radial-gradient(closest-side, rgba(53,242,212,0.45), transparent)",
                  filter: "blur(8px)",
                }}
              />
              <Image
                src="/products/cut/tas-c08-hero.webp"
                alt={t.finalTitle}
                fill
                priority
                sizes="(min-width: 768px) 90vw, 100vw"
                quality={90}
                className="object-contain"
              />
              <div
                data-readout
                aria-hidden
                className="absolute"
                style={{ left: `${DISPLAY.left}%`, top: `${DISPLAY.top}%`, width: `${DISPLAY.width}%`, height: `${DISPLAY.height}%` }}
              >
                <LedDisplay />
              </div>
            </div>
          </div>
        </div>

        <div data-callbg aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[42svh] bg-night md:hidden" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 mx-auto max-w-[1440px] px-5 pb-8 md:inset-y-0 md:flex md:items-center md:px-10 md:py-0">
          <dl className="w-full md:max-w-[22rem]">
            {t.specs.map((c) => (
              <div key={c.label} data-callout className="grid grid-cols-[6.5rem_1fr] gap-x-4 border-t border-paper/70 py-3 md:py-5">
                <dt className="text-sm text-led">{c.label}</dt>
                <dd>
                  <span className="block text-lg font-medium leading-tight md:text-[1.375rem]">{c.value}</span>
                  <span className="mt-1.5 hidden text-sm leading-snug text-paper/55 md:block">{c.note}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="absolute inset-0 z-10 mx-auto flex max-w-[1440px] items-end px-5 pb-12 md:items-center md:justify-end md:px-10 md:pb-0">
          <div className="max-w-[26rem]">
            <p data-final className="text-sm text-paper/55">
              {t.finalMeta}
            </p>
            <h2 data-final className="mt-3 text-4xl font-medium leading-[0.95] tracking-[-0.04em] md:text-[3.6rem]">
              {t.finalTitle}
            </h2>
            <p data-final className="mt-5 text-paper/70">
              {t.finalText}
            </p>
            <div data-final className="pointer-events-auto mt-8 flex items-center gap-8">
              <Link
                href={`/${lang}/produkte/usb-c-display-kabel-240w-200cm`}
                className="bg-led px-6 py-3.5 text-sm font-medium text-night transition-colors hover:bg-paper"
              >
                {t.toProduct}
              </Link>
              <a href="#kollektion" className="text-sm underline decoration-paper/30 underline-offset-4 transition-colors hover:decoration-paper">
                {t.allCables}
              </a>
            </div>
          </div>
        </div>

        <div data-scroll-hint aria-hidden className="absolute bottom-6 left-5 z-10 text-sm text-paper/50 md:left-10">
          ↓
        </div>
      </div>
    </section>
  );
}
