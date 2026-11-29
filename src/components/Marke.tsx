"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const statement =
  "Wir glauben, dass ein Ladekabel kein Wegwerfartikel ist. Darum entwickeln wir in Berlin Kabel, die man gern in die Hand nimmt, die halten, was die Verpackung verspricht, und die zeigen, was in ihnen steckt.";

export default function Marke() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          gsap.utils.toArray<HTMLElement>("[data-word]", root.current),
          { opacity: 0.12 },
          {
            opacity: 1,
            stagger: 0.05,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 60%", scrub: true },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section id="marke" ref={root} className="mx-auto max-w-[1400px] px-5 py-32 md:px-10 md:py-48">
      <p className="eyebrow text-brand">Designed in Germany · TAS Berlin</p>
      <p className="mt-8 text-[clamp(1.8rem,4.2vw,3.9rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
        {statement.split(" ").map((w, i) => (
          <span key={i} data-word>
            {w}{" "}
          </span>
        ))}
      </p>
    </section>
  );
}
