/**
 * TAS-C10 Magnetkabel: wie sich das Kabel von oben nach unten zur Spule aufrollt.
 *
 * Die Endform kommt aus Blender (design/3d/tools/c10_curve.py → c10-coil.json),
 * der Ablauf ist hier eine reine Funktion des Fortschritts t (0 → 1). Dadurch
 * kann der Scroll vor- und zurückspulen, und Blender (c10_shape.py) rechnet dieselben Bilder.
 *
 * Koordinaten in cm, bereits in three.js-Achsen (Y oben, +Z zur Kamera).
 */
import data from "./c10-coil.json";

export const COIL = {
  length: data.length,
  ds: data.ds,
  radius: data.radius,
  coilRadius: data.coilRadius,
  sLead: data.sLead,
  sHelixEnd: data.sHelixEnd,
};

/** Anzahl Stützpunkte entlang des Kabels (alle 0,25 cm) */
export const COUNT = data.points.length / 3;

/** Endform F(s), Blender (x, y, z) → three (x, z, -y) */
const F = new Float32Array(COUNT * 3);
for (let i = 0; i < COUNT; i++) {
  F[i * 3] = data.points[i * 3];
  F[i * 3 + 1] = data.points[i * 3 + 2];
  F[i * 3 + 2] = -data.points[i * 3 + 1];
}
export const FINAL = F;

/** Tangenten der Endform */
const TF = new Float32Array(COUNT * 3);
for (let i = 0; i < COUNT; i++) {
  const a = Math.max(0, i - 1);
  const b = Math.min(COUNT - 1, i + 1);
  let x = F[b * 3] - F[a * 3];
  let y = F[b * 3 + 1] - F[a * 3 + 1];
  let z = F[b * 3 + 2] - F[a * 3 + 2];
  const l = Math.hypot(x, y, z) || 1;
  x /= l;
  y /= l;
  z /= l;
  TF[i * 3] = x;
  TF[i * 3 + 1] = y;
  TF[i * 3 + 2] = z;
}

// Zeitplan (Anteile von t)
const T_HOLD = 0.05; // Kabel hängt still
const T_LEAD = 0.1; // oberes Stück legt sich an
const T_SNAPS = 0.86; // Windung für Windung
const T_SETTLE = 0.97; // freies Ende schwingt in die Endlage

/** Magnete etwa alle 7,5 cm */
const N_SNAPS = Math.ceil((COIL.sHelixEnd - COIL.sLead) / 7.5);
const STEP = (COIL.sHelixEnd - COIL.sLead) / N_SNAPS;
const SNAP_LEN = (T_SNAPS - T_LEAD) / N_SNAPS;

/** Anteil eines Schritts, der langsam heranzieht, bevor es klickt */
const CREEP = 0.62;
/** Moment im Schritt, in dem der Magnet anliegt */
const LAND = 0.72;

const smooth = (x: number) => {
  const c = x < 0 ? 0 : x > 1 ? 1 : x;
  return c * c * (3 - 2 * c);
};
/** schneller Klick mit kleinem Überschwingen */
const outBack = (q: number) => {
  const c1 = 1.1;
  const c3 = c1 + 1;
  const d = q - 1;
  return 1 + c3 * d * d * d + c1 * d * d;
};

interface Beat {
  /** aufgerollte Länge in cm */
  sc: number;
  /** Schritt (Magnet) und Fortschritt darin */
  k: number;
  u: number;
  /** Zeit seit dem letzten Klick, in Schrittlängen (Infinity = noch keiner) */
  since: number;
  /** welcher Klick das war */
  last: number;
  /** Überblendung in die Endlage */
  settle: number;
}

function beat(t: number): Beat {
  const x = (t - T_LEAD) / SNAP_LEN;
  // letzter Klick: Schritt j landet bei x = j + LAND
  let last = Math.floor(x - LAND);
  if (last > N_SNAPS - 1) last = N_SNAPS - 1;
  const since = last >= 0 ? x - (last + LAND) : Infinity;
  const settle = smooth((t - T_SNAPS - 0.01) / (T_SETTLE - T_SNAPS - 0.01));
  if (t <= T_HOLD) return { sc: 0, k: -1, u: 0, since: Infinity, last: -1, settle: 0 };
  if (t < T_LEAD) return { sc: COIL.sLead * smooth((t - T_HOLD) / (T_LEAD - T_HOLD)), k: -1, u: 0, since: Infinity, last: -1, settle: 0 };
  if (t >= T_SNAPS) return { sc: COIL.sHelixEnd, k: N_SNAPS, u: 0, since, last, settle };
  const k = Math.floor(x);
  const u = x - k;
  const a = COIL.sLead + k * STEP;
  const e = u < CREEP ? 0.12 * smooth(u / CREEP) : 0.12 + 0.88 * outBack((u - CREEP) / (1 - CREEP));
  return { sc: a + STEP * e, k, u, since, last, settle };
}

/**
 * Rechnet die Kabelform zum Zeitpunkt t in `out` (COUNT × xyz)
 * und das Magnetleuchten je Punkt in `glow` (0 … 1).
 */
export function coilShape(t: number, out: Float32Array, glow: Float32Array) {
  const b = beat(t);
  const ds = COIL.ds;
  let idx = Math.round(b.sc / ds);
  if (idx > COUNT - 1) idx = COUNT - 1;

  // aufgerollter Teil liegt schon in der Endform
  out.set(F.subarray(0, (idx + 1) * 3));

  // Pendeln nach jedem Klick, klingt schnell ab
  const amp = Number.isFinite(b.since) ? 0.2 * Math.exp(-b.since / 0.5) * Math.sin((2 * Math.PI * b.since) / 0.8) : 0;

  // hängender Teil: biegt aus der Spulenrichtung nach unten und pendelt
  const p0x = F[idx * 3];
  const p0z = F[idx * 3 + 2];
  const t0x = TF[idx * 3];
  const t0y = TF[idx * 3 + 1];
  const t0z = TF[idx * 3 + 2];
  const rl = Math.hypot(p0x, p0z) || 1;
  const awx = p0x / rl;
  const awz = p0z / rl;
  // seitlich = away × unten
  const sdx = -awz;
  const sdz = awx;
  let px = F[idx * 3];
  let py = F[idx * 3 + 1];
  let pz = F[idx * 3 + 2];
  for (let j = idx + 1; j < COUNT; j++) {
    const s = (j - idx) * ds;
    const turn = smooth(s / 3);
    const w = smooth(s / 60) * amp;
    let gx = awx * w + sdx * w * 0.3;
    let gy = -1;
    let gz = awz * w + sdz * w * 0.3;
    let l = Math.hypot(gx, gy, gz);
    gx /= l;
    gy /= l;
    gz /= l;
    let dx = t0x * (1 - turn) + gx * turn;
    let dy = t0y * (1 - turn) + gy * turn;
    let dz = t0z * (1 - turn) + gz * turn;
    l = Math.hypot(dx, dy, dz) || 1;
    dx /= l;
    dy /= l;
    dz /= l;
    px += dx * ds;
    py += dy * ds;
    pz += dz * ds;
    out[j * 3] = px;
    out[j * 3 + 1] = py;
    out[j * 3 + 2] = pz;
  }

  // freies Ende legt sich am Schluss in die Endlage
  if (b.settle > 0) {
    const k = b.settle;
    for (let i = idx * 3; i < COUNT * 3; i++) out[i] = out[i] * (1 - k) + F[i] * k;
  }

  // Magnetleuchten: frisch eingerastete Windung glimmt blau auf, vor dem Klick baut sich das Feld auf
  glow.fill(0);
  const lit = (from: number, to: number, g: number) => {
    if (g <= 0.002) return;
    const a = Math.max(0, Math.floor((from - 1.5) / ds));
    const e = Math.min(COUNT - 1, Math.ceil((to + 1) / ds));
    for (let i = a; i <= e; i++) {
      const s = i * ds;
      const v = g * smooth((s - (from - 1.5)) / 1.5) * smooth((to + 1 - s) / 1);
      if (v > glow[i]) glow[i] = v;
    }
  };
  if (b.last >= 0 && Number.isFinite(b.since)) {
    for (let n = 0; n < 2; n++) {
      const j = b.last - n;
      if (j < 0) break;
      const age = b.since + n;
      lit(COIL.sLead + j * STEP, COIL.sLead + (j + 1) * STEP, Math.exp(-age / 0.45));
    }
  }
  if (b.k >= 0 && b.k < N_SNAPS && b.u < LAND) {
    lit(b.sc - 0.5, b.sc + 3, 0.45 * smooth(b.u / CREEP));
  }
}

/** Startpunkt des Kabels (oberer Stecker), fest während der ganzen Animation */
export const TOP = [F[0], F[1], F[2]] as const;
