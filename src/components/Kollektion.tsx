"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { formatPrice, products } from "@/lib/products";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const extra = (f: string[]) =>
  f.includes("live-watt-display") ? "mit Anzeige" : f.includes("magnetic") ? "magnetisch" : "";

/** Horizontal scrollende Produktreihe (Desktop), auf Mobile eine Liste. */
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
    <section id="kollektion" ref={root} className="relative overflow-hidden border-t border-ink bg-paper-2 md:h-svh">
      <div data-track className="flex h-full flex-col px-5 py-20 md:w-max md:flex-row md:items-stretch md:px-0 md:pt-16 md:pb-0">
        <div className="flex shrink-0 flex-col justify-between md:w-[30vw] md:px-10 md:pt-10 md:pb-12">
          <h2 className="text-[clamp(2.4rem,4.4vw,4rem)] font-medium leading-[0.95] tracking-[-0.045em]">
            Zehn Kabel.
            <br />
            <span className="text-ink/45">Mehr nicht.</span>
          </h2>
          <p className="mt-6 max-w-[32ch] text-ink/70 md:mt-0">
            Von 27&nbsp;W für das iPhone bis 240&nbsp;W fürs Notebook. Jedes mit eigener Seite und vollständigen Daten.
          </p>
        </div>

        <ol className="mt-10 grid border-t border-ink/15 md:mt-0 md:flex md:border-t-0">
          {products.map((p, i) => (
            <li key={p.sku} className="border-b border-ink/15 md:w-[min(24vw,360px)] md:border-b-0 md:border-l md:bg-paper">
              <Link href={`/produkte/${p.slug}`} className="group flex h-full gap-5 py-5 md:flex-col md:gap-0 md:p-0">
                <div className="relative aspect-square w-28 shrink-0 bg-paper md:aspect-auto md:w-full md:flex-1">
                  <Image
                    src={p.image}
                    alt={`${p.name} ${p.watts} W, ${p.lengthCm} cm`}
                    fill
                    sizes="(min-width: 768px) 24vw, 112px"
                    className="product-render object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between md:flex-none md:px-6 md:pt-5 md:pb-10">
                  <div className="flex items-baseline justify-between text-sm text-muted tabular-nums">
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span>{p.sku}</span>
                  </div>
                  <h3 className="mt-2 text-lg leading-tight font-medium group-hover:underline group-hover:underline-offset-4">
                    {p.watts}&nbsp;W, {p.lengthCm}&nbsp;cm {extra(p.features)}
                  </h3>
                  <p className="mt-1 text-sm text-ink/70">{p.connector.replace("→", "auf")}</p>
                  <p className="mt-3 text-sm">{formatPrice(p.price)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ol>
        <div className="hidden w-[8vw] shrink-0 md:block" />
      </div>
    </section>
  );
}
