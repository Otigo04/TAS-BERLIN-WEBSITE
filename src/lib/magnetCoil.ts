/**
 * TAS-C10 Magnetkabel: die Spule zieht sich auseinander, schwebt kurz offen
 * und schnappt dann Windung für Windung magnetisch wieder zusammen.
 *
 * Form und Ablauf sind eine reine Funktion des Fortschritts t (0 → 1), damit der
 * Scroll vor- und zurückspulen kann. Maße nach Produkt-Render und Verpackung TAS-C10.
 * Einheit cm, three.js-Achsen (Y oben, +Z zur Kamera).
 */

/** Kabel: Länge, Radius; Spule: Radius, Steigung (Windungen liegen dicht an) */
export const COIL = { length: 150, radius: 0.34, coilRadius: 4.8, pitch: 0.71 };

const R = COIL.coilRadius;
const P = COIL.pitch;
/** größter Abstand zwischen zwei Windungen, wenn die Spule offen ist */
const GAP_MAX = 2.4;

type V3 = [number, number, number];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const easeInOut = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

function hermite(p0: V3, t0: V3, p1: V3, t1: V3, u: number): V3 {
  const u2 = u * u;
  const u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;
  return [0, 1, 2].map((i) => h00 * p0[i] + h10 * t0[i] + h01 * p1[i] + h11 * t1[i]) as V3;
}

// Grundform in Spulen-Koordinaten (Achse Y, Windungen von oben nach unten):
// oberer Stecker über der Spule → Zuleitung → Helix → freies Ende, das flach ausläuft
const helixAt = (th: number, drop: number): V3 => [R * Math.cos(th), -(P * th) / (2 * Math.PI) - drop, -R * Math.sin(th)];
const helixTan = (th: number): V3 => norm([-Math.sin(th), -P / (2 * Math.PI * R), -Math.cos(th)]);

const LEAD_P0: V3 = [R - 2.3, 3.3, 3.7];
const LEAD_T0: V3 = norm([0.35, -0.75, -0.55]).map((v) => v * 6.5) as V3;
const N_LEAD = 60;
const N_TAIL = 60;

function leadPoint(u: number): V3 {
  return hermite(LEAD_P0, LEAD_T0, helixAt(0, 0), helixTan(0).map((v) => v * 6.5) as V3, u);
}
function tailPoint(end: V3, th: number, u: number): V3 {
  const te: V3 = [-Math.sin(th), 0, -Math.cos(th)];
  const ro: V3 = [Math.cos(th), 0, -Math.sin(th)];
  const p1 = add(add(add(end, te, 5.5), ro, 2.4), [0, -0.12, 0]);
  const t1 = norm(add(te.map((v) => v * 0.75) as V3, ro, 0.65)).map((v) => v * 6) as V3;
  return hermite(end, te.map((v) => v * 6) as V3, p1, t1, u);
}

function curveLength(pts: V3[]) {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += len(add(pts[i], pts[i - 1], -1));
  return l;
}

// Windungszahl so wählen, dass das Kabel genau 150 cm lang ist
const LEAD_LEN = curveLength(Array.from({ length: 400 }, (_, i) => leadPoint(i / 399)));
const TAIL_LEN = curveLength(Array.from({ length: 400 }, (_, i) => tailPoint(helixAt(0, 0), 0, i / 399)));
const TURN_LEN = Math.hypot(2 * Math.PI * R, P);
/** Gesamtwinkel der Helix */
export const THETA = ((COIL.length - LEAD_LEN - TAIL_LEN) / TURN_LEN) * 2 * Math.PI;
const LOOPS = THETA / (2 * Math.PI);
/** Lücken zwischen Windung i und i+1 */
export const GAPS = Math.floor(LOOPS);

const N_HEL = Math.ceil((THETA * R) / 0.25);
/** Stützpunkte entlang des Kabels */
export const COUNT = N_LEAD + N_HEL + N_TAIL;

/** Bogenlänge je Stützpunkt in Ruhelage (für das Geflecht-Muster) */
export const ARC = new Float32Array(COUNT);

// Drehung um die Hochachse: freies Ende zeigt nach vorn rechts zur Kamera (wie im Produkt-Render)
const ROT = (() => {
  const e = helixAt(THETA, 0);
  const a = tailPoint(e, THETA, 0.9);
  const b = tailPoint(e, THETA, 1);
  const want = Math.atan2(0.85, 0.55); // Richtung (x, z) = (0.55, 0.85)
  return want - Math.atan2(b[2] - a[2], b[0] - a[0]);
})();
const cr = Math.cos(ROT);
const sr = Math.sin(ROT);
const rot = (p: V3): V3 => [p[0] * cr - p[2] * sr, p[1], p[0] * sr + p[2] * cr];

/** Zeitplan der Lücken: auf (oben zuerst), offen schweben, zu (oben zuerst, magnetischer Schnapp) */
const OPEN_FROM = 0.06;
const OPEN_LEN = 0.26;
const OPEN_STAGGER = 0.045;
const CLOSE_FROM = 0.56;
const CLOSE_LEN = 0.14;
const CLOSE_STAGGER = 0.065;
const BOUNCE = 0.4; // Rückprall-Anteil nach dem Anschlag

export interface CoilState {
  /** aktuelle Lücke je Windungspaar in cm */
  gaps: Float32Array;
  /** Aufblitzen, wenn eine Lücke gerade zugeschnappt ist (0 … 1) */
  flash: Float32Array;
  /** Gesamtanhebung, damit die unterste Windung liegen bleibt */
  lift: number;
}

export function createState(): CoilState {
  return { gaps: new Float32Array(GAPS), flash: new Float32Array(GAPS), lift: 0 };
}

function gapsAt(t: number, time: number, s: CoilState) {
  for (let i = 0; i < GAPS; i++) {
    const open = easeInOut((t - OPEN_FROM - i * OPEN_STAGGER) / OPEN_LEN);
    // Zuschnappen: Magnet zieht immer schneller (q²), kurzer Rückprall nach dem Anschlag
    const q = (t - CLOSE_FROM - i * CLOSE_STAGGER) / CLOSE_LEN;
    let shut: number;
    let flash = 0;
    if (q <= 0) shut = 1;
    else if (q < 1) shut = 1 - q * q;
    else if (q < 1 + BOUNCE) {
      const b = (q - 1) / BOUNCE;
      shut = 0.06 * Math.sin(Math.PI * b) * (1 - b);
      flash = 1 - b;
    } else shut = 0;
    // offen schweben die Windungen leicht gegeneinander
    const hover = 0.09 * Math.sin(time * 1.6 + i * 1.3) * smooth(0.6, 1, open) * shut;
    s.gaps[i] = Math.max(0, GAP_MAX * open * shut + hover);
    s.flash[i] = flash;
  }
}

/** zusätzlicher Abstand nach unten an der Stelle θ (Lücken wachsen über ihre Windung hinweg) */
function dropAt(th: number, s: CoilState) {
  const x = th / (2 * Math.PI);
  let d = 0;
  for (let i = 0; i < GAPS; i++) {
    const r = Math.min(1, Math.max(0, x - i));
    // halb linear, halb weich: konstante Steigung je Windung ohne harte Übergänge
    d += s.gaps[i] * (0.6 * r + 0.4 * r * r * (3 - 2 * r));
  }
  return d;
}

/**
 * Rechnet die Kabelform zum Zeitpunkt t in `out` (COUNT × xyz) und das
 * Leuchten je Punkt (frisch zugeschnappte Windungen) in `glow`.
 */
export function coilShape(t: number, time: number, s: CoilState, out: Float32Array, glow: Float32Array) {
  gapsAt(t, time, s);
  const total = dropAt(THETA, s);
  s.lift = total;
  let k = 0;
  const put = (p: V3, g: number) => {
    const q = rot(p);
    out[k * 3] = q[0];
    out[k * 3 + 1] = q[1];
    out[k * 3 + 2] = q[2];
    glow[k] = g;
    k++;
  };
  for (let i = 0; i < N_LEAD; i++) put(add(leadPoint(i / N_LEAD), [0, total, 0]), 0);
  for (let i = 0; i < N_HEL; i++) {
    const th = (i / N_HEL) * THETA;
    const loop = Math.floor(th / (2 * Math.PI));
    // Leuchten auf den beiden Windungen, die gerade aufeinandergeschnappt sind
    const g = Math.max(s.flash[loop] ?? 0, s.flash[loop - 1] ?? 0);
    put(add(helixAt(th, dropAt(th, s)), [0, total, 0]), g);
  }
  const end = helixAt(THETA, 0);
  for (let i = 0; i < N_TAIL; i++) put(tailPoint(end, THETA, (i + 1) / N_TAIL), 0);
}

/**
 * Magnetfeld-Linien zwischen zwei Windungen, wie auf der Verpackung: kurze blaue
 * Striche, die von Windung zu Windung reichen. Je Linie: Fußpunkt, Länge, Stärke.
 */
export const LINES_PER_GAP = 44;
export function fieldLines(s: CoilState, base: Float32Array, length: Float32Array, strength: Float32Array) {
  const r = COIL.radius;
  let n = 0;
  for (let i = 0; i < GAPS; i++) {
    const g = s.gaps[i];
    // sichtbar, sobald sich die Windungen lösen; am stärksten kurz vor dem Zuschnappen
    const f = smooth(0.05, 0.45, g) * (0.55 + 0.6 * smooth(1.6, 0.35, g));
    for (let j = 0; j < LINES_PER_GAP; j++) {
      const th = 2 * Math.PI * (i + (j + 0.5) / LINES_PER_GAP);
      const th2 = th + 2 * Math.PI;
      const ok = th2 <= THETA;
      const top = add(helixAt(th, dropAt(th, s)), [0, s.lift - r, 0]);
      const bottom = ok ? add(helixAt(th2, dropAt(th2, s)), [0, s.lift + r, 0]) : top;
      const b = rot(bottom);
      base[n * 3] = b[0];
      base[n * 3 + 1] = b[1];
      base[n * 3 + 2] = b[2];
      length[n] = ok ? Math.max(0, top[1] - bottom[1]) : 0;
      // hinten etwas kräftiger, vorne zurückhaltend, damit das Kabel sichtbar bleibt
      const facing = 0.55 + 0.45 * Math.sin(th - ROT);
      strength[n] = ok ? f * facing : 0;
      n++;
    }
  }
}
export const LINE_COUNT = GAPS * LINES_PER_GAP;

/** Ruhelage (zu): für Bildausschnitt und Schatten */
export function restBounds() {
  const s = createState();
  const pts = new Float32Array(COUNT * 3);
  const g = new Float32Array(COUNT);
  const box = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity], openTop: -Infinity };
  coilShape(0, 0, s, pts, g);
  for (let i = 0; i < COUNT; i++) {
    for (let a = 0; a < 3; a++) {
      box.min[a] = Math.min(box.min[a], pts[i * 3 + a]);
      box.max[a] = Math.max(box.max[a], pts[i * 3 + a]);
    }
  }
  // höchster Punkt, wenn die Spule ganz offen ist
  coilShape(0.47, 0, s, pts, g);
  for (let i = 0; i < COUNT; i++) box.openTop = Math.max(box.openTop, pts[i * 3 + 1]);
  return box;
}

// Bogenlänge der Ruhelage einmal vorrechnen
{
  const s = createState();
  const pts = new Float32Array(COUNT * 3);
  const g = new Float32Array(COUNT);
  coilShape(0, 0, s, pts, g);
  ARC[0] = 0;
  for (let i = 1; i < COUNT; i++) {
    ARC[i] = ARC[i - 1] + Math.hypot(pts[i * 3] - pts[i * 3 - 3], pts[i * 3 + 1] - pts[i * 3 - 2], pts[i * 3 + 2] - pts[i * 3 - 1]);
  }
}
