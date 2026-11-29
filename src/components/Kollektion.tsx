"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { formatPrice, products } from "@/lib/products";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Horizontal scrollende Produktreihe (Desktop), auf Mobile ein normales Raster. */
export default function Kollektion() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
        const distance = () => track.scrollWidth - window.innerWidth;
        gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => "+=" + distance(),
            scrub: 0.6,
            pin: true,
            invalidateOnRefresh: true,
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="kollektion" ref={root} className="relative overflow-hidden bg-ink text-paper md:h-svh">
      <div data-track className="flex h-full flex-col gap-6 px-5 py-24 md:w-max md:flex-row md:items-center md:gap-8 md:px-10 md:py-0">
        <div className="shrink-0 md:w-[34vw] md:pr-10">
          <p className="eyebrow text-[#ff8a73]">Kollektion · {products.length} Kabel</p>
          <h2 className="mt-5 text-5xl font-semibold leading-[0.92] tracking-[-0.04em] md:text-7xl">
            Ein Kabel für jede Aufgabe.
          </h2>
          <p className="mt-6 max-w-sm text-paper/60">
            Von 27 W für das iPhone bis 240 W für den Laptop. Mit oder ohne Display, magnetisch oder klassisch.
          </p>
        </div>

        {products.map((p) => (
          <Link
            key={p.sku}
            href={`/produkte/${p.slug}`}
            className="group relative flex shrink-0 flex-col overflow-hidden rounded-3xl bg-paper text-ink md:h-[74svh] md:w-[min(26vw,400px)]"
          >
            <div className="flex items-center justify-between p-5">
              <span className="eyebrow text-muted">{p.sku}</span>
              {p.features.includes("live-watt-display") && (
                <span className="eyebrow rounded-full bg-brand px-2.5 py-1 text-[0.62rem] text-paper">Display</span>
              )}
              {p.features.includes("magnetic") && (
                <span className="eyebrow rounded-full bg-ink px-2.5 py-1 text-[0.62rem] text-paper">Magnetic</span>
              )}
            </div>
            <div className="relative aspect-[4/5] w-full md:aspect-auto md:flex-1">
              <Image
                src={p.image}
                alt={`${p.name} ${p.watts} W, ${p.lengthCm} cm`}
                fill
                sizes="(min-width: 768px) 26vw, 90vw"
                className="product-render object-contain transition duration-700 ease-out group-hover:scale-105"
              />
            </div>
            <div className="border-t border-line p-5">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-semibold">{p.name}</h3>
                <span className="text-sm text-muted">{formatPrice(p.price)}</span>
              </div>
              <p className="mt-1 font-mono text-xs text-muted">
                {p.connector} · {p.watts} W · {p.lengthCm} cm
              </p>
            </div>
          </Link>
        ))}
        <div className="hidden w-[10vw] shrink-0 md:block" />
      </div>
    </section>
  );
}
