import Link from "next/link";
import { products } from "@/lib/products";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";

export default function Vergleich({ t, lang }: { t: Dictionary["compare"]; lang: Locale }) {
  const yes = (on: boolean) => (on ? <span className="font-medium text-brand">{t.yes}</span> : <span className="text-ink/30">{t.no}</span>);
  return (
    <section data-theme="light" className="bg-paper pb-24 md:pb-36">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <h2 className="border-t-2 border-ink pt-6 text-2xl font-medium tracking-[-0.03em] md:text-3xl">{t.title}</h2>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm tabular-nums">
            <thead>
              <tr className="border-b border-ink text-ink/55">
                {Object.values(t.cols).map((c) => (
                  <th key={c} scope="col" className="py-3 pr-4 font-normal">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.sku} className="border-b border-ink/12 transition-colors hover:bg-paper-2">
                  <th scope="row" className="py-3.5 pr-4 font-medium">
                    <Link href={`/${lang}/produkte/${p.slug}`} className="hover:text-brand">
                      {p.sku}
                    </Link>
                  </th>
                  <td className="py-3.5 pr-4">USB-C → {p.plug}</td>
                  <td className="py-3.5 pr-4">
                    <span className="inline-block min-w-[3.5ch] text-right">{p.watts}</span> W
                  </td>
                  <td className="py-3.5 pr-4">{p.lengthCm} cm</td>
                  <td className="py-3.5 pr-4">{yes(p.features.includes("live-watt-display"))}</td>
                  <td className="py-3.5 pr-4">{yes(p.features.includes("e-marker"))}</td>
                  <td className="py-3.5 pr-4">{yes(p.features.includes("magnetic"))}</td>
                  <td className="py-3.5 pr-4">{p.dataMbps} Mbps</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
