"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const statement =
  "Ein Ladekabel ist das Teil, an das niemand denkt, bis es nicht funktioniert. Unsere sind in Deutschland gestaltet, und wir schreiben auf jede Verpackung, was drin steckt: Leistung, Datenrate, Länge, Material. Und bei fünf davon zeigt der Stecker selbst, ob es stimmt.";

export default function Marke() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          gsap.utils.toArray<HTMLElement>("[data-word]", root.current),
          { opacity: 0.18 },
          {
            opacity: 1,
            stagger: 0.05,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 65%", scrub: true },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section id="marke" ref={root} className="mx-auto grid max-w-[1400px] gap-y-8 px-5 py-28 md:grid-cols-12 md:gap-x-10 md:px-10 md:py-44">
      <p className="text-sm text-muted md:col-span-2 md:pt-3">Über TAS</p>
      <p className="text-[clamp(1.7rem,3.4vw,3.2rem)] font-medium leading-[1.1] tracking-[-0.035em] md:col-span-10">
        {statement.split(" ").map((w, i) => (
          <span key={i} data-word>
            {w}{" "}
          </span>
        ))}
      </p>
    </section>
  );
}
