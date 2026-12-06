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

# 3D-Modell TAS-C10 (Magnetic Cable 240 W, 150 cm) – Aufroll-Animation

Nachgebaut nach `public/products/tas-c10.webp` und der Verpackung TAS-C10: helles Nylon-Geflecht,
champagnerfarbene Alu-Gehäuse, die ohne Zugentlastung ins Geflecht übergehen, Stahl-Stecker. Modell-Einheit = 1 cm.

- `tas-c10-magnet.blend` – Quelldatei (Blender 4.3), Studio in Papierton #F4F2EE, Kamera, Animation Bild 1–240 (24 fps).
- `../../public/models/tas-c10-magnet.glb` – Web-Export: Draco, WebP, Skelett (76 Knochen, alle 2 Bilder ein Key), ca. 500 KB.
- `tools/c10_shape.py`, `tools/c10_final_curve.npy` – Form der Endspule und Zeitablauf (Kriechen, Magnet-Klick, Pendeln).
- `renders/tas-c10-*.jpg` – Vorschau-Renders.

## Ablauf der Animation

1. Das Kabel hängt am oberen Stecker gerade nach unten.
2. Es rollt sich von oben nach unten zu einer Spule (ca. 4,4 Windungen, Radius 5 cm).
   Alle ~7,5 cm kriecht es langsam heran und **schnappt** dann magnetisch ein (schneller Klick mit leichtem Überschwingen).
3. Nach jedem Klick pendelt das hängende Ende nach.
4. Bei jedem Klick läuft ein blauer Magnet-Impuls (`Magnet_Pulse_01` … `_19`, Emission #4AA8FF) als Ring um die Klickstelle.
5. Am Ende schwingt das freie Ende in die Endlage (Stecker zeigt zur Kamera).

Die Clips (`C10_Coil` + je Impuls einer) laufen im Viewer gemeinsam über `motion.progress` (0 → 1),
siehe `ProductModel.tsx`. `ProductStage` startet die Animation mit `coil` einmal von selbst (ca. 8 s), sobald die Bühne sichtbar ist.

## Neu exportieren

Collections `TAS_C10` auswählen (Plug_*, Cable_Braid, C10_Armature, Magnet_*), glTF 2.0: GLB, „Selected Objects“,
Animation „Actions“, Sampling an (Schritt 2) + Optimize, Skinning an, Draco an, WebP.
