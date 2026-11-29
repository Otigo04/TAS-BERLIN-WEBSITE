"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Dictionary } from "@/i18n";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Marke({ t }: { t: Dictionary["brand"] }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          gsap.utils.toArray<HTMLElement>("[data-word]", root.current),
          { opacity: 0.22 },
          {
            opacity: 1,
            stagger: 0.05,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 70%", scrub: true },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section id="marke" ref={root} data-theme="brand" className="relative overflow-hidden bg-brand py-28 text-paper md:py-44">
      <div className="mx-auto grid max-w-[1440px] gap-y-8 px-5 md:grid-cols-12 md:gap-x-10 md:px-10">
        <p className="text-sm text-brass md:col-span-2 md:pt-3">{t.kicker}</p>
        <p className="text-[clamp(1.8rem,3.6vw,3.4rem)] font-medium leading-[1.08] tracking-[-0.035em] md:col-span-10">
          {t.statement.split(" ").map((w, i) => (
            <span key={i} data-word>
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
