"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { products, type Product } from "@/lib/products";
import type { ModelMotion } from "@/components/three/ProductModel";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";

const ProductModel = dynamic(() => import("@/components/three/ProductModel"), { ssr: false });

/** Alle Kabel, für die es ein 3D-Modell gibt */
const cables = products.filter((p): p is Product & { model: string } => !!p.model);

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Scroll-Fortschritt p (0 → 1) in die Bewegung des gewählten Kabels übersetzen */
function pose(cable: Product, p: number, m: ModelMotion) {
  if (cable.modelKind === "coil") {
    m.explode = 0;
    m.progress = clamp01((p - 0.03) / 0.9);
    m.tilt = 0.05;
    m.turn = -0.05 + 0.12 * p;
  } else {
    const open = clamp01((p - 0.1) / 0.8);
    m.progress = 0;
    m.explode = smooth(0, 0.4, open) * (1 - smooth(0.75, 1, open));
    m.turn = p;
    m.tilt = 0.03;
  }
}

function canRun3d() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Startseite: Kabel auswählen, dann scrollen. Das gewählte 3D-Modell zeigt dabei
 * seine Bewegung: TAS-C08 zerlegt sich, TAS-C10 geht auseinander und schnappt magnetisch wieder zusammen.
 * Die Bühne bleibt stehen (sticky), während der Abschnitt durchscrollt.
 */
export default function CableSelect({ t, lang }: { t: Dictionary["select"]; lang: Locale }) {
  const root = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const motion = useRef<ModelMotion>({ turn: 0, explode: 0, progress: 0, tilt: 0.03 });
  const scroll = useRef(0);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const [live, setLive] = useState(false);

  useEffect(() => setLive(canRun3d()), []);

  const apply = () => {
    pose(cables[activeRef.current], scroll.current, motion.current);
    if (bar.current) bar.current.style.transform = `scaleX(${scroll.current})`;
  };

  // Fortschritt direkt aus der Lage des Abschnitts: unabhängig davon, wann
  // die Pins weiter oben (Hero) ihre Abstände einfügen
  useEffect(() => {
    let last = -1;
    const tick = () => {
      const el = root.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? clamp01(-r.top / span) : 0;
      if (p === last) return;
      last = p;
      scroll.current = p;
      apply();
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  const choose = (i: number) => {
    activeRef.current = i;
    setActive(i);
    apply();
  };

  const cable = cables[active];
  if (!cable) return null;

  return (
    <section ref={root} aria-labelledby="select-title" data-theme="light" className="relative h-[360svh] bg-paper text-ink">
      <div className="sticky top-0 mx-auto grid h-svh max-w-[1440px] grid-rows-[auto_minmax(0,1fr)] gap-6 px-5 pt-20 pb-6 md:grid-cols-12 md:grid-rows-1 md:gap-10 md:px-10 md:py-0">
        <div className="flex flex-col justify-center md:col-span-5">
          <p className="text-sm text-brand">{t.kicker}</p>
          <h2 id="select-title" className="mt-3 text-4xl font-medium leading-[0.95] tracking-[-0.045em] md:text-6xl">
            {t.title}
          </h2>
          <p className="mt-4 max-w-[34ch] text-[15px] leading-snug text-ink/60 md:mt-5 md:text-base">{t.text}</p>

          <ul className="mt-6 md:mt-10">
            {cables.map((c, i) => {
              const on = i === active;
              return (
                <li key={c.sku}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => choose(i)}
                    className={`group flex w-full items-center justify-between gap-4 border-t border-ink/10 py-3.5 text-left transition-colors md:py-5 ${
                      on ? "text-ink" : "text-ink/35 hover:text-ink/70"
                    }`}
                  >
                    <span className="flex items-center gap-4">
                      <span
                        aria-hidden
                        className={`h-2 w-2 shrink-0 transition-all duration-300 ${on ? "scale-100 bg-brand" : "scale-50 bg-ink/25 group-hover:bg-ink/50"}`}
                      />
                      <span>
                        <span className="block text-xs tabular-nums text-muted">{c.sku}</span>
                        <span className="mt-0.5 block text-xl font-medium tracking-[-0.03em] md:text-[1.7rem]">{c.name}</span>
                      </span>
                    </span>
                    <span className="shrink-0 text-sm tabular-nums">
                      {c.watts} W · {c.lengthCm} cm
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="border-t border-ink/10 pt-5">
            <p className="text-sm text-ink/60">{t.actions[cable.modelKind ?? "explode"]}</p>
            <div className="mt-4 flex items-center gap-4">
              <div className="relative h-px flex-1 bg-ink/10">
                <div ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-brand" />
              </div>
              <Link href={`/${lang}/produkte/${cable.slug}`} className="text-sm font-medium underline decoration-ink/25 underline-offset-4 hover:decoration-ink">
                {t.toProduct}
              </Link>
            </div>
          </div>
        </div>

        <div className="relative min-h-0 md:col-span-7">
          {live ? (
            <ProductModel src={cable.model} kind={cable.modelKind ?? "explode"} motion={motion} className="absolute inset-0" />
          ) : (
            <Image src={cable.image} alt={`${cable.name} ${cable.watts} W`} fill sizes="(min-width: 768px) 58vw, 100vw" className="object-contain p-[8%]" />
          )}
        </div>
      </div>
    </section>
  );
}
