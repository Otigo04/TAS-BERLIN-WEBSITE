/**
 * Produktkatalog, abgeleitet aus den Verpackungs-Druckdateien (TAS-C01 bis TAS-C10).
 * Preise fehlen noch, deshalb ist `price` überall `null`.
 */
import type { Locale } from "@/i18n/config";

export type Feature = "live-watt-display" | "magnetic" | "e-marker" | "pd" | "pure-copper" | "nylon-braid";
type L = Record<Locale, string>;

export interface Product {
  sku: string;
  slug: string;
  name: string;
  line: "Charging" | "Display" | "Magnetic";
  plug: "USB-C" | "Lightning";
  watts: number;
  lengthCm: number;
  dataMbps: number;
  protocol: string;
  material: L;
  features: Feature[];
  /** Render mit weißem Hintergrund (für helle Flächen) */
  image: string;
  /** Freigestelltes Render mit Transparenz (für farbige und dunkle Flächen) */
  cutout: string;
  /** Optionales 3D-Modell (GLB) unter public/models. Ersetzt auf der Produktseite das Bild. */
  model?: string;
  /** Was das 3D-Modell beim Scrollen zeigt: Explosionsansicht (Standard) oder magnetisches Aufrollen */
  modelKind?: "explode" | "coil";
  /** Preis in Euro-Cent; null solange keine Preise feststehen. */
  price: number | null;
  tagline: L;
}

const copper: L = { de: "100 % Kupferkern", en: "100% copper core" };
const braid: L = { de: "Nylon-Geflecht, 100 % Kupferkern", en: "Nylon braid, 100% copper core" };

export const products: Product[] = [
  {
    sku: "TAS-C01", slug: "usb-c-ladekabel-60w-100cm", name: "USB-C Charging Cable", line: "Charging", plug: "USB-C",
    watts: 60, lengthCm: 100, dataMbps: 480, protocol: "USB PD", material: copper, features: ["pd", "pure-copper"],
    image: "/products/tas-c01.webp", cutout: "/products/cut/tas-c01.webp", price: null,
    tagline: { de: "Das Alltagskabel. Kompakt, flexibel, zuverlässig.", en: "The everyday cable. Compact, flexible, reliable." },
  },
  {
    sku: "TAS-C02", slug: "usb-c-ladekabel-60w-200cm", name: "USB-C Charging Cable", line: "Charging", plug: "USB-C",
    watts: 60, lengthCm: 200, dataMbps: 480, protocol: "USB PD", material: copper, features: ["pd", "pure-copper"],
    image: "/products/tas-c01.webp", cutout: "/products/cut/tas-c01.webp", price: null,
    tagline: { de: "Zwei Meter Reichweite für Sofa, Bett und Schreibtisch.", en: "Two metres of reach for sofa, bed and desk." },
  },
  {
    sku: "TAS-C03", slug: "usb-c-lightning-27w-200cm", name: "USB-C to Lightning Cable", line: "Charging", plug: "Lightning",
    watts: 27, lengthCm: 200, dataMbps: 480, protocol: "USB PD", material: copper, features: ["pd", "pure-copper"],
    image: "/products/tas-c03.webp", cutout: "/products/cut/tas-c03.webp", price: null,
    tagline: { de: "Schnellladen für iPhone, AirPods und Lightning-Geräte.", en: "Fast charging for iPhone, AirPods and Lightning devices." },
  },
  {
    sku: "TAS-C04", slug: "usb-c-display-kabel-60w-100cm", name: "USB-C Display Cable", line: "Display", plug: "USB-C",
    watts: 60, lengthCm: 100, dataMbps: 480, protocol: "USB PD", material: braid,
    features: ["live-watt-display", "pd", "nylon-braid", "pure-copper"],
    image: "/products/tas-c04.webp", cutout: "/products/cut/tas-c04.webp", price: null,
    tagline: { de: "Sieh in Echtzeit, wie viel Leistung fließt.", en: "See in real time how much power is flowing." },
  },
  {
    sku: "TAS-C05", slug: "usb-c-display-kabel-35w-300cm", name: "USB-C Display Cable", line: "Display", plug: "USB-C",
    watts: 35, lengthCm: 300, dataMbps: 480, protocol: "USB PD · E-Marker", material: braid,
    features: ["live-watt-display", "pd", "e-marker", "nylon-braid", "pure-copper"],
    image: "/products/tas-c04.webp", cutout: "/products/cut/tas-c04.webp", price: null,
    tagline: { de: "Drei Meter mit Live-Watt-Anzeige.", en: "Three metres with a live wattage display." },
  },
  {
    sku: "TAS-C06", slug: "usb-c-lightning-display-27w-200cm", name: "USB-C to Lightning Display Cable", line: "Display", plug: "Lightning",
    watts: 27, lengthCm: 200, dataMbps: 480, protocol: "USB PD", material: braid,
    features: ["live-watt-display", "pd", "nylon-braid", "pure-copper"],
    image: "/products/tas-c06.webp", cutout: "/products/cut/tas-c06.webp", price: null,
    tagline: { de: "Live-Watt-Anzeige für dein iPhone.", en: "A live wattage display for your iPhone." },
  },
  {
    sku: "TAS-C07", slug: "usb-c-display-kabel-100w-200cm", name: "USB-C Display Cable", line: "Display", plug: "USB-C",
    watts: 100, lengthCm: 200, dataMbps: 480, protocol: "USB PD · E-Marker", material: braid,
    features: ["live-watt-display", "pd", "e-marker", "nylon-braid", "pure-copper"],
    image: "/products/tas-c07.webp", cutout: "/products/cut/tas-c07.webp", price: null,
    tagline: { de: "100 W für Laptop und Tablet, mit Live-Anzeige.", en: "100 W for laptop and tablet, with live display." },
  },
  {
    sku: "TAS-C08", slug: "usb-c-display-kabel-240w-200cm", name: "USB-C Display Cable", line: "Display", plug: "USB-C",
    watts: 240, lengthCm: 200, dataMbps: 480, protocol: "USB PD 3.1 · E-Marker", material: braid,
    features: ["live-watt-display", "pd", "e-marker", "nylon-braid", "pure-copper"],
    image: "/products/tas-c08.webp", cutout: "/products/cut/tas-c08.webp", model: "/models/tas-c08-240w.glb", price: null,
    tagline: { de: "Volle 240 W. Und du siehst jedes einzelne Watt.", en: "A full 240 W. And you see every single watt." },
  },
  {
    sku: "TAS-C09", slug: "usb-c-ladekabel-240w-200cm", name: "USB-C Charging Cable", line: "Charging", plug: "USB-C",
    watts: 240, lengthCm: 200, dataMbps: 480, protocol: "USB PD 3.1 · E-Marker", material: braid,
    features: ["pd", "e-marker", "nylon-braid", "pure-copper"],
    image: "/products/tas-c09.webp", cutout: "/products/cut/tas-c09.webp", price: null,
    tagline: { de: "240 W in hellem Geflecht mit TAS-Branding.", en: "240 W in a light braid with TAS branding." },
  },
  {
    sku: "TAS-C10", slug: "magnetisches-kabel-240w-150cm", name: "Magnetic Cable", line: "Magnetic", plug: "USB-C",
    watts: 240, lengthCm: 150, dataMbps: 480, protocol: "USB PD 3.1",
    material: { de: "Magnetisches Nylon-Geflecht, 100 % Kupferkern", en: "Magnetic nylon braid, 100% copper core" },
    features: ["magnetic", "pd", "nylon-braid", "pure-copper"],
    image: "/products/tas-c10.webp", cutout: "/products/cut/tas-c10.webp", model: "/models/tas-c10-magnet.glb", modelKind: "coil", price: null,
    tagline: { de: "Rollt sich von selbst auf. Kein Knoten, kein Kabelsalat.", en: "Coils itself up. No knots, no tangle." },
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const formatPrice = (cents: number | null, lang: Locale, tbd: string) =>
  cents === null
    ? tbd
    : new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-IE", { style: "currency", currency: "EUR" }).format(cents / 100);
