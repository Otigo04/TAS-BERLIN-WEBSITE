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
| `src/app/[lang]/page.tsx` | Startseite (Showroom), `/de` und `/en` |
| `src/app/[lang]/produkte/[slug]` | Produktseiten, statisch generiert |
| `src/i18n/de.ts`, `en.ts` | Alle Texte auf Deutsch und Englisch |
| `src/middleware.ts` | Leitet `/` nach Browsersprache auf `/de` oder `/en` |
| `src/components/hero/HeroShowcase.tsx` | Hero: Kamerafahrt auf die Live-Watt-Anzeige |
| `src/components/Scenes.tsx` | Drei farbige Vollbild-Szenen (Display, Magnetic, 240 W) |
| `src/components/Kollektion.tsx` | Produktraster mit Filter (GSAP Flip) |
| `src/components/Vergleich.tsx` | Vergleichstabelle aller Kabel |
| `src/components/B2B.tsx` | B2B-Anfrage (öffnet E-Mail an die Adresse von der Verpackung) |
| `src/lib/products.ts` | Produktkatalog (aus den Verpackungs-Druckdateien abgeleitet) |
| `public/products` | Produkt-Renders aus den Verpackungen (WebP), `cut/` freigestellt mit Transparenz |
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
