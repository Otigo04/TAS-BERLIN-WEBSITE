"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ModelMotion } from "./ProductModel";

gsap.registerPlugin(ScrollTrigger);

const ProductModel = dynamic(() => import("./ProductModel"), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Zeigt das 3D-Modell, wenn eins hinterlegt ist und der Browser WebGL kann,
 * sonst das Produktbild. Beim Scrollen durch den Block dreht sich das Modell
 * ins Bild, zeigt in der Mitte die Vorderseite und fährt dort auseinander.
 */
export default function ProductStage({
  image,
  model,
  coil = false,
  alt,
  className = "",
}: {
  image: string;
  model?: string;
  /** Modell hat eine eingebaute Animation (Kabel rollt sich auf), die der Scroll steuert */
  coil?: boolean;
  alt: string;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const motion = useRef<ModelMotion>({ turn: 0, explode: 0, progress: 0, tilt: coil ? 0.05 : 0 });
  const [use3d, setUse3d] = useState(false);

  useEffect(() => {
    if (model && hasWebGL()) setUse3d(true);
  }, [model]);

  useEffect(() => {
    if (!use3d || !root.current) return;
    if (coil) {
      // Aufrollen läuft von selbst, sobald die Bühne im Bild ist (einmal ~8 s, Magnet-Klicks stecken im Clip)
      const m = motion.current;
      const run = () => gsap.fromTo(m, { progress: 0 }, { progress: 1, duration: 8, ease: "none", overwrite: true });
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top 80%",
        onEnter: run,
        onEnterBack: () => {
          if (m.progress === 0) run();
        },
        onLeave: () => {
          gsap.killTweensOf(m);
          m.progress = 1;
        },
        onLeaveBack: () => {
          gsap.killTweensOf(m);
          m.progress = 0;
        },
      });
      // Seite lädt schon mit sichtbarer Bühne: dann gibt es kein onEnter, also sofort starten
      if (root.current.getBoundingClientRect().top < window.innerHeight * 0.8) run();
      return () => {
        st.kill();
        gsap.killTweensOf(m);
      };
    }
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const p = self.progress;
        // Mitte des Blocks: Kabel zeigt nach vorn und fährt auseinander,
        // davor und danach dreht es sich ein Stück hinein bzw. hinaus.
        const open = Math.min(1, Math.max(0, (p - 0.25) / 0.5));
        motion.current.explode = Math.sin(Math.PI * open);
        motion.current.turn = p < 0.25 ? (p - 0.25) * 1.4 : p > 0.75 ? (p - 0.75) * 1.4 : 0;
      },
    });
    return () => st.kill();
  }, [use3d, coil]);

  return (
    <div ref={root} className={`relative ${className}`}>
      {use3d && model ? (
        <ProductModel src={model} motion={motion} className="absolute inset-0" />
      ) : (
        <Image src={image} alt={alt} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-contain p-[8%]" />
      )}
    </div>
  );
}
