import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { formatPrice, getProduct, products } from "@/lib/products";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return p ? { title: `${p.name} ${p.watts} W · ${p.lengthCm} cm · TAS BERLIN`, description: p.tagline } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  if (!p) notFound();

  const specs: [string, string][] = [
    ["Modell", p.sku],
    ["Anschluss", p.connector],
    ["Leistung", `${p.watts} W`],
    ["Protokoll", p.protocol],
    ["Daten", `${p.dataMbps} Mbps`],
    ["Länge", `${p.lengthCm} cm`],
    ["Material", p.material],
  ];

  return (
    <main>
      <section className="mx-auto grid max-w-[1400px] gap-10 px-5 pt-28 pb-24 md:grid-cols-2 md:px-10 md:pt-36">
        <div className="relative aspect-[1792/2400] w-full overflow-hidden rounded-3xl bg-paper-2 md:sticky md:top-24 md:self-start">
          <Image src={p.image} alt={`${p.name} ${p.watts} W`} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="product-render object-contain" />
        </div>
        <div className="md:pt-10">
          <Link href="/#kollektion" className="eyebrow text-muted hover:text-ink">
            ← Kollektion
          </Link>
          <p className="eyebrow mt-8 text-brand">{p.sku}</p>
          <h1 className="mt-3 text-5xl font-semibold leading-[0.95] tracking-[-0.04em] md:text-6xl">
            {p.name} {p.watts} W
          </h1>
          <p className="mt-5 text-lg text-muted">{p.tagline}</p>
          <p className="mt-8 text-2xl font-semibold">{formatPrice(p.price)}</p>
          <button
            type="button"
            disabled={p.price === null}
            className="mt-6 w-full rounded-full bg-ink px-6 py-4 text-paper transition hover:bg-brand disabled:cursor-not-allowed disabled:opacity-40 md:w-auto"
          >
            In den Warenkorb
          </button>
          <dl className="mt-12 divide-y divide-line border-y border-line">
            {specs.map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 gap-4 py-4 text-sm">
                <dt className="text-muted">{k}</dt>
                <dd className="col-span-2">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <Footer />
    </main>
  );
}
