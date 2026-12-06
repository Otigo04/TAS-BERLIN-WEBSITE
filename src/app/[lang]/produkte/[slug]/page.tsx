import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Footer from "@/components/Footer";
import ProductStage from "@/components/three/ProductStage";
import { formatPrice, getProduct, products } from "@/lib/products";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n";

export function generateStaticParams() {
  return locales.flatMap((lang) => products.map((p) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const p = getProduct(slug);
  if (!p || !isLocale(lang)) return {};
  return { title: `${p.name} ${p.watts} W · ${p.lengthCm} cm · TAS BERLIN`, description: p.tagline[lang] };
}

const stageBg = { Display: "bg-night", Magnetic: "bg-brand", Charging: "bg-paper-2" } as const;

export default async function ProductPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const p = getProduct(slug);
  if (!p || !isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const s = t.product.specs;

  const specs: [string, string][] = [
    [s.model, p.sku],
    [s.connector, `USB-C → ${p.plug}`],
    [s.power, `${p.watts} W`],
    [s.protocol, p.protocol],
    [s.data, `${p.dataMbps} Mbps`],
    [s.length, `${p.lengthCm} cm`],
    [s.material, p.material[lang]],
  ];

  return (
    <main data-theme="light" className="bg-paper">
      <section className="mx-auto grid max-w-[1440px] gap-10 px-5 pt-24 pb-24 md:grid-cols-2 md:px-10 md:pt-28">
        <ProductStage
          image={p.cutout}
          model={p.model}
          coil={p.modelKind === "coil"}
          alt={`${p.name} ${p.watts} W`}
          className={`aspect-[4/5] w-full overflow-hidden md:sticky md:top-24 md:self-start ${stageBg[p.line]}`}
        />
        <div className="md:pt-10">
          <Link href={`/${lang}#kollektion`} className="text-sm text-muted hover:text-ink">
            ← {t.product.back}
          </Link>
          <p className="mt-10 text-sm text-brand">{p.sku}</p>
          <h1 className="mt-3 text-5xl font-medium leading-[0.95] tracking-[-0.045em] md:text-6xl">
            {p.name} {p.watts} W
          </h1>
          <p className="mt-5 text-lg text-ink/70">{p.tagline[lang]}</p>
          <p className="mt-8 text-2xl font-medium">{formatPrice(p.price, lang, t.product.priceTbd)}</p>
          <button
            type="button"
            disabled={p.price === null}
            className="mt-6 w-full bg-ink px-8 py-4 text-paper transition-colors hover:bg-brand disabled:cursor-not-allowed disabled:opacity-40 md:w-auto"
          >
            {t.product.addToCart}
          </button>
          <dl className="mt-12 divide-y divide-ink/15 border-y border-ink">
            {specs.map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 gap-4 py-4 text-sm">
                <dt className="text-muted">{k}</dt>
                <dd className="col-span-2">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <Footer t={t.footer} nav={t.nav} lang={lang} switchLabel={t.lang.switchTo} />
    </main>
  );
}
