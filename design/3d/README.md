# 3D-Modell TAS-C08 (USB-C Display Cable 240 W)

Nachgebaut nach dem Produkt-Render `public/products/tas-c08.webp` und der Verpackung TAS-C08
(240 W · PD 3.1 · E-Marker · Live-Watt-Display · Nylon-Geflecht). Maße aus dem Render vermessen,
Bezug: USB-C-Steckerbreite 8,34 mm. Modell-Einheit = 1 cm.

- `tas-c08-240w.blend` – Quelldatei (Blender 4.3), mit Studio (Papierton #F4F2EE), Kamera und
  Explosions-Animation (Bild 1–120: zu → offen → zu, E-Marker glüht in Bordeaux).
- `../../public/models/tas-c08-240w.glb` – Web-Export, Draco-komprimiert, WebP-Texturen (Geflecht-Normal-Map, Roughness-Maps), ca. 280 KB.
- `renders/` – Vorschau-Renders (Cycles).

## Bauteile im GLB

Jedes Teil ist ein eigener Knoten mit Pivot in seiner Mitte. `extras.explode` = Versatz bei voller
Explosion (three.js-Achsen, Y oben, +Z zur Kamera). Der Viewer (`src/components/three/ProductModel.tsx`)
liest das als `userData.explode`.

| Knoten | Teil |
| --- | --- |
| `Housing_Top`, `Housing_Bottom` | Gehäuse-Hälften vorn/hinten (rauchig transparent, schwarzer Ring unten) |
| `Print_240W` | „240W“-Aufdruck auf dem Ring (fährt mit `Housing_Top`) |
| `Plug_Shell` | goldene Steckerhülse |
| `Contacts_Carrier`, `Contacts_Pins` | oranger Kontaktträger, 2 × 12 Pins |
| `Board_PCB` | Platine (bleibt in der Mitte) |
| `Watt_Display` | 7-Segment-Watt-Anzeige „240 W PD“ (Emissive-Textur) |
| `EMarker_Chip` | E-Marker-Chip, fährt nach vorn, Material `TAS_EMarker_Chip` leuchtet im Viewer |
| `Wire_VBUS`, `Wire_GND`, `Wire_CC`, `Wire_DP`, `Wire_DN`, `Wire_VCONN` | Adern mit Kupferenden |
| `Cable_Shield` | Geflechtschirm |
| `Cable_Jacket` | schwarzer Nylon-Mantel |
| `Strain_Relief` | Zugentlastung |

## Neu exportieren

In Blender die Collection `TAS_C08` auswählen, Bild 1 einstellen, dann
File → Export → glTF 2.0: GLB, „Selected Objects“, „Custom Properties“ an, Animation aus,
Draco an (Level 7), Bildformat WebP.

---

# 3D-Modell TAS-C10 (Magnetic Cable 240 W, 150 cm) – Aufrollen

Nachgebaut nach `public/products/tas-c10.webp` und der Verpackung TAS-C10: hellgraues Nylon-Geflecht (Köper),
champagnerfarbene Alu-Gehäuse mit runden Kanten, die ohne Zugentlastung ins Geflecht übergehen, Stahl-Stecker.
Modell-Einheit = 1 cm, Kabel Ø 6 mm, Spule Radius 5 cm, ca. 4,4 Windungen.

- `tas-c10-magnet.blend` – Quelldatei (Blender 4.3): Collection `C10_Web` (Stecker + Geflecht-Material fürs Web),
  Collection `TAS_C10` (Rig mit 151 Knochen, Aufroll-Animation Bild 1–240 für Renders), Studio + Kamera.
- `../../public/models/tas-c10-magnet.glb` – Web-Export nur mit Stecker (`C10_Plug`) und Geflecht-Material
  (`C10_Braid_Sample`), Draco + WebP, ca. 220 KB. Kein Skelett: das Kabel selbst baut der Browser.
- `tools/c10_curve.py` – rechnet die Endform der Spule und schreibt `c10_final_curve.npy` (Blender) und
  `src/lib/c10-coil.json` (Web). Nach Änderungen einfach `python3 design/3d/tools/c10_curve.py`.
- `tools/c10_shape.py` – Ablauf des Aufrollens für Blender, dieselbe Rechnung wie `src/lib/magnetCoil.ts`.
- `renders/tas-c10-coiled.jpg`, `renders/tas-c10-coiling.jpg` – Vorschau-Renders.

## Ablauf (Fortschritt 0 → 1)

1. Das Kabel hängt am oberen Stecker gerade nach unten.
2. Von oben nach unten legt es sich Windung für Windung an: alle ~7,5 cm zieht es kurz langsam heran
   und klickt dann magnetisch ein (schneller Schnapp mit kleinem Überschwingen).
3. Nach jedem Klick pendelt das hängende Ende nach. Das gerade eingerastete Stück glimmt blau (#4AA8FF),
   kurz davor baut sich das Feld an der Kontaktstelle auf.
4. Zum Schluss legt sich das freie Ende mit dem unteren Stecker zur Kamera hin ab.

Im Web (`src/components/three/MagnetCoil.tsx`) wird der Kabelschlauch jedes Bild aus dieser Kurve neu
aufgebaut (rotationsminimierte Rahmen, keine Knochen, keine Knicke). Den Fortschritt liefert
`motion.progress`: auf der Startseite (`CableSelect`) der Scroll, auf der Produktseite ein einmaliges Abspielen.
