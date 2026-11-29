"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
import { formatPrice, products, type Product } from "@/lib/products";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";

gsap.registerPlugin(Flip, useGSAP);

type FilterKey = keyof Dictionary["collection"]["filters"];

const match: Record<FilterKey, (p: Product) => boolean> = {
  all: () => true,
  display: (p) => p.features.includes("live-watt-display"),
  magnetic: (p) => p.features.includes("magnetic"),
  lightning: (p) => p.plug === "Lightning",
  w240: (p) => p.watts === 240,
};

const cardLook = (p: Product) =>
  p.line === "Display"
    ? { card: "bg-night text-paper", meta: "text-paper/55", accent: "text-led" }
    : p.line === "Magnetic"
      ? { card: "bg-brand text-paper", meta: "text-paper/65", accent: "text-brass" }
      : { card: "bg-paper-2 text-ink", meta: "text-ink/55", accent: "text-brand" };

export default function Kollektion({ t, lang, priceTbd }: { t: Dictionary["collection"]; lang: Locale; priceTbd: string }) {
  const grid = useRef<HTMLOListElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const [filter, setFilter] = useState<FilterKey>("all");

  const choose = (f: FilterKey) => {
    if (f === filter) return;
    if (grid.current) flipState.current = Flip.getState(grid.current.querySelectorAll("[data-card]"));
    setFilter(f);
  };

  useGSAP(
    () => {
      if (!flipState.current) return;
      Flip.from(flipState.current, {
        duration: 0.6,
        ease: "power3.inOut",
        absolute: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.3 }),
      });
      flipState.current = null;
    },
    { dependencies: [filter], scope: grid },
  );

  const visible = products.filter(match[filter]);

  return (
    <section id="kollektion" data-theme="light" className="bg-paper py-24 md:py-36">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="grid gap-y-8 md:grid-cols-12 md:items-end">
          <h2 className="text-[clamp(2.6rem,5.4vw,5.2rem)] font-medium leading-[0.92] tracking-[-0.05em] md:col-span-7">
            {t.title}
            <br />
            <span className="text-ink/35">{t.titleMuted}</span>
          </h2>
          <div className="md:col-span-5 md:justify-self-end">
            <div role="tablist" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {(Object.keys(t.filters) as FilterKey[]).map((k) => (
                <button
                  key={k}
                  role="tab"
                  aria-selected={filter === k}
                  onClick={() => choose(k)}
                  className={`border-b-2 pb-1 transition-colors ${filter === k ? "border-brand text-ink" : "border-transparent text-ink/50 hover:text-ink"}`}
                >
                  {t.filters[k]}
                  <span className="ml-1.5 text-xs tabular-nums text-ink/40">{products.filter(match[k]).length}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <ol ref={grid} className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
          {visible.map((p) => {
            const look = cardLook(p);
            const extra = p.features.includes("live-watt-display") ? t.withDisplay : p.features.includes("magnetic") ? t.magnetic : "";
            return (
              <li key={p.sku} data-card data-flip-id={p.sku} className={look.card}>
                <Link href={`/${lang}/produkte/${p.slug}`} className="group flex h-full flex-col">
                  <div className="flex items-baseline justify-between px-5 pt-5 text-xs tabular-nums">
                    <span className={look.meta}>{p.sku}</span>
                    <span className={`font-medium ${look.accent}`}>{p.watts} W</span>
                  </div>
                  <div className="relative mx-5 my-4 aspect-[4/5] overflow-hidden">
                    <Image
                      src={p.cutout}
                      alt={`${p.name} ${p.watts} W, ${p.lengthCm} cm`}
                      fill
                      sizes="(min-width: 1024px) 24vw, (min-width: 640px) 45vw, 90vw"
                      className="object-contain transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:rotate-[-2deg]"
                    />
                  </div>
                  <div className="mt-auto px-5 pb-5">
                    <h3 className="text-lg leading-tight font-medium">
                      {p.lengthCm} cm {extra}
                    </h3>
                    <p className={`mt-1 text-sm ${look.meta}`}>
                      USB-C {t.to} {p.plug}
                    </p>
                    <p className="mt-4 text-sm">{formatPrice(p.price, lang, priceTbd)}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
