"""TAS-C10: Aufroll-Ablauf, gleiche Rechnung wie src/lib/magnetCoil.ts (fuer Blender-Renders).
Einheit cm, Blender-Achsen (Z oben). In Blender per exec(open(...).read()) laden.
"""
import json, math, os
import numpy as np

_here = os.path.dirname(os.path.abspath(__file__)) if "__file__" in globals() else TOOLS_DIR  # noqa: F821
F = np.load(os.path.join(_here, "c10_final_curve.npy"))
_meta = json.load(open(os.path.join(_here, "..", "..", "..", "src", "lib", "c10-coil.json")))
DS = _meta["ds"]; COUNT = len(F); S_LEAD = _meta["sLead"]; S_HEL_END = _meta["sHelixEnd"]
TF = np.gradient(F, axis=0); TF /= np.linalg.norm(TF, axis=1)[:, None]

T_HOLD, T_LEAD, T_SNAPS, T_SETTLE = 0.05, 0.10, 0.86, 0.97
N_SNAPS = math.ceil((S_HEL_END - S_LEAD) / 7.5)
STEP = (S_HEL_END - S_LEAD) / N_SNAPS
SNAP_LEN = (T_SNAPS - T_LEAD) / N_SNAPS
CREEP, LAND = 0.62, 0.72


def smooth(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)


def out_back(q):
    c1 = 1.1; c3 = c1 + 1; d = q - 1
    return 1 + c3 * d ** 3 + c1 * d * d


def beat(t):
    x = (t - T_LEAD) / SNAP_LEN
    last = min(math.floor(x - LAND), N_SNAPS - 1)
    since = x - (last + LAND) if last >= 0 else math.inf
    settle = smooth((t - T_SNAPS - 0.01) / (T_SETTLE - T_SNAPS - 0.01))
    if t <= T_HOLD: return 0.0, -1, 0.0, math.inf, -1, 0.0
    if t < T_LEAD: return S_LEAD * smooth((t - T_HOLD) / (T_LEAD - T_HOLD)), -1, 0.0, math.inf, -1, 0.0
    if t >= T_SNAPS: return S_HEL_END, N_SNAPS, 0.0, since, last, settle
    k = math.floor(x); u = x - k; a = S_LEAD + k * STEP
    e = 0.12 * smooth(u / CREEP) if u < CREEP else 0.12 + 0.88 * out_back((u - CREEP) / (1 - CREEP))
    return a + STEP * e, k, u, since, last, settle


def shape(t):
    sc, k, u, since, last, settle = beat(t)
    idx = min(int(round(sc / DS)), COUNT - 1)
    out = F.copy()
    amp = 0.2 * math.exp(-since / 0.5) * math.sin(2 * math.pi * since / 0.8) if math.isfinite(since) else 0.0
    p0 = F[idx]; t0 = TF[idx]
    away = np.array([p0[0], p0[1], 0.0]); away /= (np.linalg.norm(away) or 1)
    side = np.cross(away, [0, 0, -1.0])
    pos = p0.copy()
    for j in range(idx + 1, COUNT):
        s = (j - idx) * DS; turn = smooth(s / 3); w = smooth(s / 60) * amp
        g = np.array([0, 0, -1.0]) + away * w + side * w * 0.3; g /= np.linalg.norm(g)
        d = t0 * (1 - turn) + g * turn; d /= np.linalg.norm(d)
        pos = pos + d * DS; out[j] = pos
    if settle > 0:
        out[idx:] = out[idx:] * (1 - settle) + F[idx:] * settle
    return out
