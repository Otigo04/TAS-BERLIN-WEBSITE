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
| `public/brand/logo.svg` | TAŞ-Logo, aus der Druckdatei vektorisiert |

## Noch offen

- Preise je Artikel (`price` in `src/lib/products.ts` ist `null`)
- Eigene Renders für TAS-C02 und TAS-C05 (nutzen aktuell das Bild von C01 bzw. C04)
- Warenkorb, Checkout mit Stripe, Impressum, Datenschutz, AGB
