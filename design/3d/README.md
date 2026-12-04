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
