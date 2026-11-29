# TAS BERLIN Webseite

Showroom und Webshop für TAS BERLIN Ladekabel.

## Stack

- **Next.js 15** (App Router) + **TypeScript**
- **Tailwind CSS 4** (Design-Tokens in `src/app/globals.css`)
- **GSAP + ScrollTrigger** für die Scroll-Animationen, **Lenis** für weiches Scrollen
- Zahlung später über **Stripe** (noch nicht eingebaut)

## Entwickeln

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # Produktions-Build
npm run lint
```

## Struktur

| Pfad | Inhalt |
| --- | --- |
| `src/app/page.tsx` | Startseite (Showroom) |
| `src/app/produkte/[slug]` | Produktseiten, statisch generiert |
| `src/components/hero/HeroShowcase.tsx` | Hero: Kamerafahrt auf die Live-Watt-Anzeige |
| `src/components/Kollektion.tsx` | Horizontal scrollende Produktreihe |
| `src/lib/products.ts` | Produktkatalog (aus den Verpackungs-Druckdateien abgeleitet) |
| `public/products` | Produkt-Renders aus den Verpackungen (WebP) |
| `public/brand/` | Original-Logos (rot, schwarz, Schriftzug, Kabeldruck grau/weiß) |
| `src/components/hero/LedDisplay.tsx` | Nachbau der dreistelligen Watt-Anzeige (gedrehte 7-Segment-Stellen) |
| `src/components/three/` | 3D-Viewer für GLB-Modelle (react-three-fiber) mit Drehung und Explosionsansicht |

## 3D-Modelle einbinden

1. GLB-Datei nach `public/models/` legen, z. B. `public/models/tas-c08.glb`.
2. In `src/lib/products.ts` beim Produkt `model: "/models/tas-c08.glb"` eintragen.
3. Die Produktseite zeigt dann statt des Bildes das Modell. Beim Scrollen dreht es sich einmal und fährt kurz auseinander. Ohne WebGL fällt die Seite automatisch auf das Bild zurück.

Damit die Explosionsansicht funktioniert, sollten Stecker, Gehäuse, Platine und Kabel im Modell **eigene Objekte** sein. Größe: möglichst unter 5 MB (Draco- oder Meshopt-komprimiert ist ideal).

## Noch offen

- Preise je Artikel (`price` in `src/lib/products.ts` ist `null`)
- 3D-Modelle der Kabel (siehe oben)
- Eigene Renders für TAS-C02 und TAS-C05 (nutzen aktuell das Bild von C01 bzw. C04)
- Warenkorb, Checkout mit Stripe, Impressum, Datenschutz, AGB
