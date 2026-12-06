"""TAS-C10: Endform der Magnetkabel-Spule (Einheit cm, Z oben).

Erzeugt die Kurve F(s) (s = 0..150 cm, alle 0,25 cm) einmal und schreibt sie
- als .npy fuer Blender (design/3d/tools/c10_final_curve.npy)
- als JSON fuer den Web-Viewer (src/lib/c10-coil.json)
Aufruf: python3 design/3d/tools/c10_curve.py
"""
import json, math, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))

L = 150.0      # Kabellaenge
R = 5.0        # Spulenradius (Mitte Kabel)
RC = 0.30      # Kabelradius
PITCH = 0.62   # Hoehe je Windung, Windungen liegen dicht an
DS = 0.25


def herm(P0, T0, P1, T1, n=500):
    t = np.linspace(0, 1, n)[:, None]
    return (2*t**3-3*t**2+1)*P0 + (t**3-2*t**2+t)*T0 + (-2*t**3+3*t**2)*P1 + (t**3-t**2)*T1


def arclen(p):
    return np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])


def unit(v):
    return v / np.linalg.norm(v)


def build(theta):
    # oberer Stecker sitzt ueber der Spule, zeigt schraeg nach oben aussen
    P0 = np.array([R - 2.2, -3.6, 3.2])
    T0 = unit(np.array([0.35, 0.55, -0.75])) * 6.0
    Hs = np.array([R, 0.0, 0.0])
    lead = herm(P0, T0, Hs, np.array([0, 6.0, -0.1]))
    th = np.linspace(0, theta, int(theta * 80))
    hel = np.stack([R*np.cos(th), R*np.sin(th), -PITCH*th/(2*np.pi)], 1)
    E = hel[-1]
    Te = np.array([-np.sin(theta), np.cos(theta), 0.0])
    ro = np.array([np.cos(theta), np.sin(theta), 0.0])
    # unteres Ende loest sich nach aussen und liegt flach auf
    P1 = E + Te*5.5 + ro*2.6 + np.array([0, 0, -0.25])
    T1 = unit(Te*0.75 + ro*0.65) * 6.0
    tail = herm(E, Te*6.0, P1, T1)
    return np.concatenate([lead, hel[1:], tail[1:]]), arclen(lead)[-1], arclen(np.concatenate([lead, hel[1:]]))[-1]


lo, hi = 10.0, 40.0
for _ in range(60):
    m = (lo + hi) / 2
    p, _, _ = build(m)
    if arclen(p)[-1] > L:
        hi = m
    else:
        lo = m
theta = (lo + hi) / 2
P, s_lead, s_hel_end = build(theta)
s = arclen(P)

# Drehen: unteres Steckerende zeigt zur Kamera (-Y) und leicht nach rechts (+X)
d = unit(P[-1] - P[-40])
want = math.atan2(-0.8, 0.6)
rot = want - math.atan2(d[1], d[0])
c, sn = math.cos(rot), math.sin(rot)
P = P @ np.array([[c, -sn, 0], [sn, c, 0], [0, 0, 1]]).T

SG = np.arange(0, L + 1e-6, DS)
F = np.stack([np.interp(SG, s, P[:, i]) for i in range(3)], 1)
np.save(os.path.join(HERE, "c10_final_curve.npy"), F)

meta = {
    "length": L, "ds": DS, "radius": RC, "coilRadius": R, "pitch": PITCH,
    "sLead": round(float(s_lead), 3), "sHelixEnd": round(float(s_hel_end), 3),
    "loops": round(theta / (2*math.pi), 3),
    "points": [round(float(v), 3) for v in F.ravel()],
}
with open(os.path.join(ROOT, "src", "lib", "c10-coil.json"), "w") as f:
    json.dump(meta, f, separators=(",", ":"))
print("loops", theta/(2*math.pi), "lead", s_lead, "helix end", s_hel_end, "pts", len(F))
