/**
 * Nachbau der Watt-Anzeige im Stecker der TAS Display Cables (C04–C08).
 *
 * Wie auf den Verpackungen: drei 7-Segment-Stellen, jede um 90° im Uhrzeigersinn
 * gedreht und übereinander gestapelt (oben Hunderter, unten Einer), darunter
 * „W“ und „PD“. Leuchtende Segmente türkisblau, unbeleuchtete dunkelgrau.
 *
 * Koordinaten im viewBox (230 × 463) sind von der Druckdatei TAS-C08 abgemessen.
 */

type Seg = "a" | "b" | "c" | "d" | "e" | "f" | "g";

const DIGIT_SEGMENTS: Record<string, Seg[]> = {
  "0": ["a", "b", "c", "d", "e", "f"],
  "1": ["b", "c"],
  "2": ["a", "b", "g", "e", "d"],
  "3": ["a", "b", "g", "c", "d"],
  "4": ["f", "g", "b", "c"],
  "5": ["a", "f", "g", "c", "d"],
  "6": ["a", "f", "g", "e", "c", "d"],
  "7": ["a", "b", "c"],
  "8": ["a", "b", "c", "d", "e", "f", "g"],
  "9": ["a", "b", "c", "d", "f", "g"],
};

const T = 20; // Segmentstärke
const DIGIT_TOP = [13, 135, 257];
const DIGIT_H = 96;
const X_LEFT = 22;
const X_MID = 115;
const X_RIGHT = 208;

/** Rechtecke je Segment für eine Stelle (Stelle um 90° im Uhrzeigersinn gedreht). */
function segmentRects(top: number): Record<Seg, { x: number; y: number; w: number; h: number }> {
  const bottom = top + DIGIT_H;
  const vert = (cx: number) => ({ x: cx - T / 2, y: top + 10, w: T, h: DIGIT_H - 20 });
  const hor = (x0: number, cy: number) => ({ x: x0, y: cy - T / 2, w: 70, h: T });
  return {
    a: vert(X_RIGHT), // oben  → rechts
    g: vert(X_MID), //   Mitte → Mitte
    d: vert(X_LEFT), //  unten → links
    f: hor(130, top), //    oben links  → obere Reihe rechts
    e: hor(30, top), //     unten links → obere Reihe links
    b: hor(130, bottom), // oben rechts → untere Reihe rechts
    c: hor(30, bottom), //  unten rechts → untere Reihe links
  };
}

export function setLedValue(root: Element | null, value: number) {
  if (!root) return;
  const s = String(Math.max(0, Math.min(999, Math.round(value)))).padStart(3, "0");
  root.querySelectorAll<SVGRectElement>("[data-seg]").forEach((el) => {
    const [pos, seg] = el.dataset.seg!.split("-");
    const on = DIGIT_SEGMENTS[s[Number(pos)]].includes(seg as Seg);
    el.classList.toggle("led-on", on);
  });
}

export default function LedDisplay({ initial = 0 }: { initial?: number }) {
  const digits = String(initial).padStart(3, "0");
  return (
    <svg viewBox="0 0 230 463" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
      <defs>
        <filter id="led-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width="230" height="463" rx="10" fill="#26292c" />
      <g filter="url(#led-glow)">
        {DIGIT_TOP.map((top, pos) =>
          Object.entries(segmentRects(top)).map(([seg, r]) => (
            <rect
              key={`${pos}-${seg}`}
              data-seg={`${pos}-${seg}`}
              x={r.x}
              y={r.y}
              width={r.w}
              height={r.h}
              rx={T / 2}
              className={`led-seg${DIGIT_SEGMENTS[digits[pos]].includes(seg as Seg) ? " led-on" : ""}`}
            />
          )),
        )}
        <text x="44" y="412" transform="rotate(90 44 412)" className="led-label" textAnchor="middle" dominantBaseline="central">
          W
        </text>
        <text x="188" y="412" transform="rotate(90 188 412)" className="led-label" textAnchor="middle" dominantBaseline="central">
          PD
        </text>
      </g>
    </svg>
  );
}
