"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Dictionary } from "@/i18n";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const looks = [
  { theme: "dark", bg: "bg-night-2", text: "text-paper", kicker: "text-led", muted: "text-paper/60", img: "/products/cut/tas-c07.webp", w: 673, h: 1600 },
  { theme: "brand", bg: "bg-brand", text: "text-paper", kicker: "text-brass", muted: "text-paper/70", img: "/products/cut/tas-c10.webp", w: 1313, h: 1323 },
  { theme: "brass", bg: "bg-brass", text: "text-ink", kicker: "text-brand-deep", muted: "text-ink/65", img: "/products/cut/tas-c09.webp", w: 1194, h: 1600 },
] as const;

/** Drei Vollbild-Szenen, die sich beim Scrollen übereinanderschieben. */
export default function Scenes({ t }: { t: Dictionary["scenes"] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", root.current);
        panels.forEach((panel, i) => {
          const img = panel.querySelector("[data-scene-img]");
          const words = panel.querySelectorAll("[data-scene-text]");
          gsap.fromTo(
            img,
            { yPercent: 18, rotation: i === 1 ? -25 : -10, scale: 0.85 },
            {
              yPercent: -6,
              rotation: i === 1 ? 20 : 4,
              scale: 1.05,
              ease: "none",
              scrollTrigger: { trigger: panel, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
          gsap.from(words, {
            y: 70,
            opacity: 0,
            stagger: 0.08,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: panel, start: "top 60%" },
          });
          const next = panels[i + 1];
          if (next) {
            gsap.to(panel.querySelector("[data-panel-inner]"), {
              scale: 0.9,
              opacity: 0.35,
              ease: "none",
              scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
            });
          }
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="funktionen" ref={root} className="relative bg-night">
      {t.map((s, i) => {
        const l = looks[i];
        return (
          <div key={s.kicker} data-panel data-theme={l.theme} className={`sticky top-0 h-svh overflow-hidden ${l.bg} ${l.text}`}>
            <div data-panel-inner className="mx-auto grid h-full max-w-[1440px] origin-top grid-rows-[auto_1fr] px-5 pt-24 pb-10 md:grid-cols-12 md:grid-rows-1 md:gap-10 md:px-10 md:pt-0 md:pb-0">
              <div className="z-10 self-center md:col-span-5">
                <p data-scene-text className={`text-sm font-medium ${l.kicker}`}>
                  {String(i + 1).padStart(2, "0")} &nbsp;{s.kicker}
                </p>
                <h2 data-scene-text className="mt-5 text-[clamp(2.8rem,6.4vw,6.2rem)] font-medium leading-[0.9] tracking-[-0.05em]">
                  {s.title}
                </h2>
                <p data-scene-text className={`mt-6 max-w-[36ch] text-base leading-relaxed md:text-lg ${l.muted}`}>
                  {s.text}
                </p>
                <p data-scene-text className={`mt-8 font-mono text-xs tracking-wide ${l.muted}`}>
                  {s.sku}
                </p>
              </div>
              <div className="relative min-h-0 md:col-span-7">
                <div data-scene-img className="absolute inset-0 will-change-transform">
                  <Image src={l.img} alt="" fill sizes="(min-width: 768px) 55vw, 100vw" className="object-contain drop-shadow-[0_40px_60px_rgba(0,0,0,0.35)]" />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
