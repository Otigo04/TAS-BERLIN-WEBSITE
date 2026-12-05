"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import HeroShowcase from "./HeroShowcase";
import type { ModelMotion } from "@/components/three/ProductModel";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ProductModel = dynamic(() => import("@/components/three/ProductModel"), { ssr: false });

const MODEL = "/models/tas-c08-240w.glb";

/** Bauteile im GLB (Knotennamen aus Blender) */
const PARTS = [
  "Housing_Top",
  "Housing_Bottom",
  "Print_240W",
  "Watt_Display",
  "Plug_Shell",
  "Contacts_Carrier",
  "Contacts_Pins",
  "EMarker_Chip",
  "Strain_Relief",
  "Cable_Jacket",
  "Cable_Shield",
  "Wire_VBUS",
  "Wire_DP",
  "Wire_CC",
  "Wire_VCONN",
  "Wire_DN",
  "Wire_GND",
] as const;
type PartName = (typeof PARTS)[number];

/** Adern fächern für das Kupfer-Kapitel seitlich auf, statt nur nach unten zu rutschen */
const WIRE_FAN: Partial<Record<PartName, [number, number, number]>> = {
  Wire_VBUS: [-0.95, -0.55, 0],
  Wire_DP: [-0.6, -0.55, 0.12],
  Wire_CC: [-0.22, -0.55, 0.22],
  Wire_VCONN: [0.22, -0.55, 0.22],
  Wire_DN: [0.6, -0.55, 0.12],
  Wire_GND: [0.95, -0.55, 0],
  Cable_Shield: [0, -1.25, 0],
};

/** Was in welchem Kapitel auseinanderfährt, wohin die Kamera schaut und wie das Kabel steht */
const CHAPTERS: Record<string, { parts: PartName[]; focus: number; zoom: number; turn: number; tilt: number }> = {
  display: { parts: [], focus: 1.75, zoom: 1.75, turn: 1, tilt: 0.015 },
  housing: { parts: ["Housing_Top", "Housing_Bottom", "Print_240W", "Watt_Display"], focus: 1.5, zoom: 1.05, turn: 1.06, tilt: 0.02 },
  pd: { parts: ["Plug_Shell", "Contacts_Carrier", "Contacts_Pins"], focus: 3.4, zoom: 1.35, turn: 1.1, tilt: 0.03 },
  emarker: { parts: ["EMarker_Chip"], focus: 1.25, zoom: 1.3, turn: 1, tilt: 0 },
  braid: { parts: ["Strain_Relief", "Cable_Jacket"], focus: -2.2, zoom: 1.2, turn: 1.1, tilt: 0.02 },
  copper: {
    parts: ["Cable_Shield", "Wire_VBUS", "Wire_DP", "Wire_CC", "Wire_VCONN", "Wire_DN", "Wire_GND"],
    focus: -0.9,
    zoom: 1.2,
    turn: 1,
    tilt: 0.01,
  },
};

function canRun3d() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Startseiten-Hero mit dem echten 3D-Modell des TAS-C08 (240 W).
 * Beim Scrollen: zusammengebaut, eine volle Drehung, dann fährt Bauteil für
 * Bauteil auseinander, jeweils mit seinem Feature. Am Ende Gesamtansicht aller
 * Teile, danach baut sich das Kabel wieder zusammen und der Link zum Produkt erscheint.
 * Ohne WebGL oder mit „Bewegung reduzieren“ bleibt der bisherige Bild-Hero.
 */
export default function CableStory({ hero, story, lang }: { hero: Dictionary["hero"]; story: Dictionary["story"]; lang: Locale }) {
  const [mode, setMode] = useState<"pending" | "3d" | "fallback">("pending");
  useEffect(() => setMode(canRun3d() ? "3d" : "fallback"), []);
  if (mode === "fallback") return <HeroShowcase t={hero} lang={lang} />;
  return <Story hero={hero} story={story} lang={lang} live={mode === "3d"} />;
}

function Story({ hero, story, lang, live }: { hero: Dictionary["hero"]; story: Dictionary["story"]; lang: Locale; live: boolean }) {
  const root = useRef<HTMLElement>(null);
  const motion = useRef<ModelMotion>({ turn: 0, explode: 0, tilt: 0.03, parts: {}, offsets: WIRE_FAN, frame: { x: 0, focus: 0.2, zoom: 1 } });

  useGSAP(
    () => {
      if (!live) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        // Desktop: Kabel rechts, Text links. Handy: Kabel oben, Text unten.
        const side = desktop ? 0.95 : 0;
        const lift = desktop ? 0 : 0.5;
        // Hochformat zeigt viel weniger Breite: Nahaufnahmen dort zurückhaltender
        const zf = desktop ? 1 : 0.62;

        const s = {
          turn: 0,
          tilt: 0.03,
          explode: 0,
          x: side,
          y: desktop ? 0 : -0.62,
          focus: 0.2,
          zoom: desktop ? 1.05 : 0.6,
          ...Object.fromEntries(PARTS.map((p) => [p, 0])),
        } as Record<string, number>;

        const apply = () => {
          const m = motion.current;
          m.turn = s.turn;
          m.tilt = s.tilt;
          m.explode = s.explode;
          m.frame = { x: s.x, y: s.y, focus: s.focus, zoom: s.zoom };
          const parts: Record<string, number> = {};
          for (const p of PARTS) parts[p] = s[p];
          m.parts = parts;
        };
        apply();

        const counter = q("[data-count]")[0];
        const meter = { w: 0 };
        const renderCount = () => {
          if (counter) counter.textContent = String(Math.round(meter.w)).padStart(3, "0");
        };
        renderCount();

        gsap.set(q("[data-chapter]"), { autoAlpha: 0, y: 40 });
        gsap.set(q("[data-overview], [data-final]"), { autoAlpha: 0, y: 30 });
        gsap.set(q("[data-rail]"), { autoAlpha: 0 });
        gsap.from(q("[data-intro]"), { y: 80, opacity: 0, duration: 1.4, ease: "expo.out", stagger: 0.09, delay: 0.1 });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          onUpdate: apply,
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${window.innerHeight * 11}`,
            scrub: 0.6,
            pin: q("[data-stage]")[0],
            invalidateOnRefresh: true,
          },
        });

        // 1 · Zusammengebaut: Headline geht, Kabel dreht sich einmal ganz
        tl.to(q("[data-headline]"), { yPercent: -25, autoAlpha: 0, duration: 0.7 }, 0.25)
          .to(q("[data-scroll-hint]"), { autoAlpha: 0, duration: 0.3 }, 0)
          .to(s, { turn: 1, duration: 1.6, ease: "power1.inOut" }, 0)
          .to(s, { x: side, y: lift, zoom: desktop ? 1.15 : 0.7, duration: 1.2 }, 0.4)
          .to(q("[data-rail]"), { autoAlpha: 1, duration: 0.4 }, 1.4);

        // 2 · Kapitel: je ein Bauteil fährt heraus, das Feature erscheint
        const START = 1.8;
        const LEN = 1.6;
        const panels = q("[data-chapter]");
        const ticks = q("[data-tick]");
        story.chapters.forEach((c, i) => {
          const cfg = CHAPTERS[c.id];
          if (!cfg) return;
          const at = START + i * LEN;
          tl.to(s, { focus: cfg.focus, zoom: cfg.zoom * zf, turn: cfg.turn, tilt: cfg.tilt, x: side, y: lift, duration: 0.7 }, at);
          if (cfg.parts.length) {
            tl.to(s, { ...Object.fromEntries(cfg.parts.map((p) => [p, 1])), duration: 0.8, ease: "power3.inOut" }, at + 0.25);
          }
          tl.to(panels[i], { autoAlpha: 1, y: 0, duration: 0.4, ease: "power3.out" }, at + 0.35)
            .to(ticks[i], { opacity: 1, duration: 0.2 }, at + 0.35)
            .to(panels[i], { autoAlpha: 0, y: -30, duration: 0.3, ease: "power2.in" }, at + LEN - 0.3)
            .to(ticks[i], { opacity: 0.3, duration: 0.2 }, at + LEN - 0.2);
          if (c.id === "display") {
            tl.to(meter, { w: 240, duration: 0.9, ease: "power1.in", onUpdate: renderCount }, at + 0.4);
          }
        });

        // 3 · Gesamtansicht: alle achtzehn Teile, einmal herumgedreht
        const over = START + story.chapters.length * LEN;
        tl.to(q("[data-rail]"), { autoAlpha: 0, duration: 0.3 }, over)
          .to(s, { explode: 1, focus: 0.2, zoom: desktop ? 1 : 0.85, x: 0, y: desktop ? 0 : 0.3, tilt: 0.04, duration: 0.8 }, over)
          .to(s, { turn: 2, duration: 2, ease: "none" }, over + 0.2)
          .to(q("[data-overview]"), { autoAlpha: 1, y: 0, duration: 0.4, ease: "power3.out" }, over + 0.4)
          .to(q("[data-overview]"), { autoAlpha: 0, y: -20, duration: 0.3 }, over + 1.9);

        // 4 · Wieder zusammenbauen, Link zum Produkt
        const end = over + 2.2;
        tl.to(s, { ...Object.fromEntries(PARTS.map((p) => [p, 0])), explode: 0, duration: 1, ease: "power3.inOut" }, end)
          .to(s, { x: desktop ? -1.05 : 0, y: desktop ? 0 : 0.55, focus: 0.2, zoom: desktop ? 0.92 : 0.6, turn: 2.08, tilt: 0.03, duration: 1 }, end)
          .to(q("[data-final]"), { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" }, end + 0.8)
          .to({}, { duration: 0.6 });
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [live] },
  );

  return (
    <section ref={root} aria-label={hero.finalTitle} data-theme="dark" className="relative bg-night text-paper">
      <div data-stage className="relative h-svh w-full overflow-hidden bg-night">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(45% 60% at 60% 45%, rgba(207,163,94,0.12), transparent 70%), radial-gradient(70% 45% at 55% 110%, rgba(138,28,44,0.5), transparent 70%)",
          }}
        />

        {live && <ProductModel src={MODEL} motion={motion} shadow={false} className="absolute inset-0" />}

        <div data-headline className="pointer-events-none absolute inset-x-0 top-0 z-10 mx-auto max-w-[1440px] px-5 pt-28 md:px-10 md:pt-40">
          <p data-intro className="text-sm text-paper/55">
            {hero.kicker}
          </p>
          <h1 data-intro className="mt-5 max-w-[10ch] text-[clamp(3.2rem,9vw,9rem)] font-medium leading-[0.88] tracking-[-0.055em]">
            {hero.slogan}
          </h1>
          <p data-intro className="mt-7 max-w-[32ch] text-[15px] leading-snug text-paper/65 md:text-base">
            {hero.sub}
          </p>
        </div>

        {/* Feature je Bauteil */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 mx-auto h-[44svh] max-w-[1440px] bg-gradient-to-t from-night via-night/90 to-transparent px-5 md:inset-y-0 md:h-auto md:bg-none md:px-10">
          {story.chapters.map((c, i) => (
            <article key={c.id} data-chapter className="invisible absolute inset-x-5 bottom-10 md:inset-x-auto md:bottom-auto md:left-10 md:top-1/2 md:w-[26rem] md:-translate-y-1/2">
              <p className="flex items-baseline gap-3 text-sm">
                <span className="tabular-nums text-paper/40">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-led">{c.kicker}</span>
              </p>
              <p className="mt-4 text-[clamp(2.6rem,6vw,5.5rem)] font-medium leading-none tracking-[-0.05em] tabular-nums">
                {c.id === "display" ? (
                  <>
                    <span data-count>000</span> W
                  </>
                ) : (
                  c.stat
                )}
              </p>
              <h2 className="mt-4 text-2xl font-medium leading-tight tracking-[-0.02em] md:text-[2rem]">{c.title}</h2>
              <p className="mt-3 max-w-[34ch] text-[15px] leading-snug text-paper/65 md:text-base">{c.text}</p>
            </article>
          ))}
        </div>

        {/* Fortschritt durch die Bauteile */}
        <ol data-rail aria-hidden className="invisible absolute right-5 top-1/2 z-10 hidden -translate-y-1/2 space-y-3 text-right text-xs md:right-10 md:block">
          {story.chapters.map((c, i) => (
            <li key={c.id} data-tick className="flex items-center justify-end gap-3 opacity-30">
              <span>{c.kicker}</span>
              <span className="tabular-nums text-paper/60">{String(i + 1).padStart(2, "0")}</span>
            </li>
          ))}
        </ol>

        <p
          data-overview
          className="invisible pointer-events-none absolute inset-x-0 bottom-10 z-10 text-center text-[clamp(1.6rem,3.4vw,3rem)] font-medium tracking-[-0.03em] md:bottom-14"
        >
          {story.exploded}
        </p>

        <div className="pointer-events-none absolute inset-0 z-10 mx-auto flex max-w-[1440px] items-end px-5 pb-12 md:items-center md:justify-end md:px-10 md:pb-0">
          <div className="max-w-[26rem]">
            <p data-final className="invisible text-sm text-paper/55">
              {hero.finalMeta}
            </p>
            <h2 data-final className="invisible mt-3 text-4xl font-medium leading-[0.95] tracking-[-0.04em] md:text-[3.6rem]">
              {hero.finalTitle}
            </h2>
            <p data-final className="invisible mt-5 text-paper/70">
              {hero.finalText}
            </p>
            <div data-final className="invisible pointer-events-auto mt-8 flex items-center gap-8">
              <Link
                href={`/${lang}/produkte/usb-c-display-kabel-240w-200cm`}
                className="bg-led px-6 py-3.5 text-sm font-medium text-night transition-colors hover:bg-paper"
              >
                {hero.toProduct}
              </Link>
              <a href="#kollektion" className="text-sm underline decoration-paper/30 underline-offset-4 transition-colors hover:decoration-paper">
                {hero.allCables}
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
