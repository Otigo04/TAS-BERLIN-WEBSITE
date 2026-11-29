import Image from "next/image";

const variants = {
  /** Rote Pille, Standard für Header */
  red: { src: "/brand/tas-logo-red.png", w: 720, h: 400 },
  /** Schwarze Pille */
  black: { src: "/brand/tas-logo-black.png", w: 720, h: 400 },
  /** Schriftzug ohne Hintergrund, rot */
  wordmark: { src: "/brand/tas-wordmark-red.png", w: 1600, h: 761 },
  /** Kabeldruck grau (wie auf dem Kabel aufgedruckt) */
  "cable-gray": { src: "/brand/tas-cable-print-gray.png", w: 1200, h: 571 },
  /** Kabeldruck weiß, für dunkle Flächen */
  "cable-white": { src: "/brand/tas-cable-print-white.png", w: 1200, h: 571 },
} as const;

export type LogoVariant = keyof typeof variants;

export default function Logo({
  variant = "red",
  className = "h-7 w-auto",
  priority = false,
}: {
  variant?: LogoVariant;
  className?: string;
  priority?: boolean;
}) {
  const v = variants[variant];
  return <Image src={v.src} alt="TAS BERLIN" width={v.w} height={v.h} className={className} priority={priority} />;
}
