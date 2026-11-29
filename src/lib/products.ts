/**
 * Produktkatalog, abgeleitet aus den Verpackungs-Druckdateien (TAS-C01 bis TAS-C10).
 * Preise fehlen noch, deshalb ist `price` überall `null`.
 */

export type Connector = "USB-C → USB-C" | "USB-C → Lightning";

export type Feature =
  | "live-watt-display"
  | "magnetic"
  | "e-marker"
  | "pd"
  | "pure-copper"
  | "nylon-braid";

export interface Product {
  sku: string;
  slug: string;
  name: string;
  line: "Charging" | "Display" | "Magnetic";
  connector: Connector;
  watts: number;
  lengthCm: number;
  dataMbps: number;
  protocol: string;
  material: string;
  features: Feature[];
  image: string;
  /** Optionales 3D-Modell (GLB) unter public/models. Ersetzt auf der Produktseite das Bild. */
  model?: string;
  /** Preis in Euro-Cent; null solange Orhan keine Preise geliefert hat. */
  price: number | null;
  tagline: string;
}

export const products: Product[] = [
  {
    sku: "TAS-C01",
    slug: "usb-c-ladekabel-60w-100cm",
    name: "USB-C Charging Cable",
    line: "Charging",
    connector: "USB-C → USB-C",
    watts: 60,
    lengthCm: 100,
    dataMbps: 480,
    protocol: "USB PD",
    material: "100 % Kupferkern",
    features: ["pd", "pure-copper"],
    image: "/products/tas-c01.webp",
    price: null,
    tagline: "Das Alltagskabel. Kompakt, flexibel, zuverlässig.",
  },
  {
    sku: "TAS-C02",
    slug: "usb-c-ladekabel-60w-200cm",
    name: "USB-C Charging Cable",
    line: "Charging",
    connector: "USB-C → USB-C",
    watts: 60,
    lengthCm: 200,
    dataMbps: 480,
    protocol: "USB PD",
    material: "100 % Kupferkern",
    features: ["pd", "pure-copper"],
    image: "/products/tas-c01.webp",
    price: null,
    tagline: "Zwei Meter Reichweite für Sofa, Bett und Schreibtisch.",
  },
  {
    sku: "TAS-C03",
    slug: "usb-c-lightning-27w-200cm",
    name: "USB-C to Lightning Cable",
    line: "Charging",
    connector: "USB-C → Lightning",
    watts: 27,
    lengthCm: 200,
    dataMbps: 480,
    protocol: "USB PD",
    material: "100 % Kupferkern",
    features: ["pd", "pure-copper"],
    image: "/products/tas-c03.webp",
    price: null,
    tagline: "Schnellladen für iPhone, AirPods und Lightning-Geräte.",
  },
  {
    sku: "TAS-C04",
    slug: "usb-c-display-kabel-60w-100cm",
    name: "USB-C Display Cable",
    line: "Display",
    connector: "USB-C → USB-C",
    watts: 60,
    lengthCm: 100,
    dataMbps: 480,
    protocol: "USB PD",
    material: "Nylon-Geflecht · 100 % Kupferkern",
    features: ["live-watt-display", "pd", "nylon-braid", "pure-copper"],
    image: "/products/tas-c04.webp",
    price: null,
    tagline: "Sieh in Echtzeit, wie viel Leistung fließt.",
  },
  {
    sku: "TAS-C05",
    slug: "usb-c-display-kabel-35w-300cm",
    name: "USB-C Display Cable",
    line: "Display",
    connector: "USB-C → USB-C",
    watts: 35,
    lengthCm: 300,
    dataMbps: 480,
    protocol: "USB PD · E-Marker",
    material: "Nylon-Geflecht · 100 % Kupferkern",
    features: ["live-watt-display", "pd", "e-marker", "nylon-braid", "pure-copper"],
    image: "/products/tas-c04.webp",
    price: null,
    tagline: "Drei Meter mit Live-Watt-Anzeige.",
  },
  {
    sku: "TAS-C06",
    slug: "usb-c-lightning-display-27w-200cm",
    name: "USB-C to Lightning Display Cable",
    line: "Display",
    connector: "USB-C → Lightning",
    watts: 27,
    lengthCm: 200,
    dataMbps: 480,
    protocol: "USB PD",
    material: "Nylon-Geflecht · 100 % Kupferkern",
    features: ["live-watt-display", "pd", "nylon-braid", "pure-copper"],
    image: "/products/tas-c06.webp",
    price: null,
    tagline: "Live-Watt-Anzeige für dein iPhone.",
  },
  {
    sku: "TAS-C07",
    slug: "usb-c-display-kabel-100w-200cm",
    name: "USB-C Display Cable",
    line: "Display",
    connector: "USB-C → USB-C",
    watts: 100,
    lengthCm: 200,
    dataMbps: 480,
    protocol: "USB PD · E-Marker",
    material: "Nylon-Geflecht · 100 % Kupferkern",
    features: ["live-watt-display", "pd", "e-marker", "nylon-braid", "pure-copper"],
    image: "/products/tas-c07.webp",
    price: null,
    tagline: "100 W für Laptop und Tablet, mit Live-Anzeige.",
  },
  {
    sku: "TAS-C08",
    slug: "usb-c-display-kabel-240w-200cm",
    name: "USB-C Display Cable",
    line: "Display",
    connector: "USB-C → USB-C",
    watts: 240,
    lengthCm: 200,
    dataMbps: 480,
    protocol: "USB PD 3.1 · E-Marker",
    material: "Nylon-Geflecht · 100 % Kupferkern",
    features: ["live-watt-display", "pd", "e-marker", "nylon-braid", "pure-copper"],
    image: "/products/tas-c08.webp",
    price: null,
    tagline: "Volle 240 W. Und du siehst jedes einzelne Watt.",
  },
  {
    sku: "TAS-C09",
    slug: "usb-c-ladekabel-240w-200cm",
    name: "USB-C Charging Cable",
    line: "Charging",
    connector: "USB-C → USB-C",
    watts: 240,
    lengthCm: 200,
    dataMbps: 480,
    protocol: "USB PD 3.1 · E-Marker",
    material: "Nylon-Geflecht · 100 % Kupferkern",
    features: ["pd", "e-marker", "nylon-braid", "pure-copper"],
    image: "/products/tas-c09.webp",
    price: null,
    tagline: "240 W in hellem Geflecht mit TAS-Branding.",
  },
  {
    sku: "TAS-C10",
    slug: "magnetisches-kabel-240w-150cm",
    name: "Magnetic Cable",
    line: "Magnetic",
    connector: "USB-C → USB-C",
    watts: 240,
    lengthCm: 150,
    dataMbps: 480,
    protocol: "USB PD 3.1",
    material: "Magnetisches Nylon-Geflecht · 100 % Kupferkern",
    features: ["magnetic", "pd", "nylon-braid", "pure-copper"],
    image: "/products/tas-c10.webp",
    price: null,
    tagline: "Rollt sich von selbst auf. Kein Knoten, kein Kabelsalat.",
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const formatPrice = (cents: number | null) =>
  cents === null
    ? "Preis folgt"
    : new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);
