import Image from "next/image";
import Reveal from "./Reveal";

const figures = [
  { value: "240", unit: "W", label: "Höchste Ladeleistung", text: "USB Power Delivery 3.1 mit E-Marker. Bei C08, C09 und C10." },
  { value: "480", unit: "Mbps", label: "Datenrate", text: "Alle zehn Kabel übertragen auch Daten, nicht nur Strom." },
  { value: "300", unit: "cm", label: "Längstes Kabel", text: "C05 mit Display. Die anderen gibt es in 100, 150 und 200 cm." },
];

export default function Technik() {
  return (
    <section id="technik" className="mx-auto max-w-[1400px] px-5 pt-28 pb-24 md:px-10 md:pt-44 md:pb-36">
      <Reveal className="grid gap-y-10 md:grid-cols-12 md:gap-x-10">
        <h2 data-reveal className="text-[clamp(2.2rem,4.6vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.045em] md:col-span-7">
          Was auf der Verpackung steht, hält das Kabel auch.
        </h2>
        <p data-reveal className="max-w-[34ch] self-end text-ink/70 md:col-span-4 md:col-start-9">
          Alle Werte auf dieser Seite stehen genauso auf unseren Verpackungen. Hier sind sie nur größer gedruckt.
        </p>
      </Reveal>

      <Reveal className="mt-16 grid border-t border-ink md:mt-24 md:grid-cols-3">
        {figures.map((f, i) => (
          <div
            data-reveal
            key={f.label}
            className={`border-b border-ink/15 py-8 md:border-b-0 md:py-10 ${i > 0 ? "md:border-l md:pl-8" : ""} ${i < 2 ? "md:pr-8" : ""}`}
          >
            <p className="text-sm text-muted">{f.label}</p>
            <p className="mt-6 text-[clamp(4rem,8vw,7.5rem)] font-medium leading-none tracking-[-0.06em] tabular-nums">
              {f.value}
              <span className="ml-2 align-top text-lg font-normal tracking-normal text-ink/60 md:text-xl">{f.unit}</span>
            </p>
            <p className="mt-6 max-w-[30ch] text-sm leading-snug text-ink/70">{f.text}</p>
          </div>
        ))}
      </Reveal>

      <Reveal className="mt-28 grid gap-y-16 md:mt-40 md:grid-cols-12 md:gap-x-10">
        <figure data-reveal className="md:col-span-7">
          <div className="relative aspect-[4/5] bg-paper-2 md:aspect-[5/4]">
            <Image
              src="/products/tas-c10.webp"
              alt="TAS Magnetic Cable 240 W, aufgerollt"
              fill
              sizes="(min-width: 768px) 55vw, 100vw"
              className="product-render object-cover object-[50%_62%]"
            />
          </div>
          <figcaption className="mt-4 grid gap-1 md:grid-cols-[10rem_1fr]">
            <span className="text-sm text-muted">TAS-C10</span>
            <span className="max-w-[44ch]">
              <strong className="font-medium">Magnetic Cable.</strong> Magnete im Geflecht ziehen die Windungen zusammen. Das Kabel
              rollt sich so selbst auf und bleibt in der Tasche ordentlich.
            </span>
          </figcaption>
        </figure>
        <figure data-reveal className="md:col-span-4 md:col-start-9 md:mt-40">
          <div className="relative aspect-[3/4] bg-paper-2">
            <Image
              src="/products/tas-c06.webp"
              alt="TAS USB-C auf Lightning Display Cable"
              fill
              sizes="(min-width: 768px) 30vw, 100vw"
              className="product-render object-cover object-top"
            />
          </div>
          <figcaption className="mt-4">
            <span className="block text-sm text-muted">TAS-C03, TAS-C06</span>
            <span className="mt-1 block">
              <strong className="font-medium">Lightning.</strong> Für ältere iPhones und AirPods, mit 27&nbsp;W. C06 hat zusätzlich
              die Watt-Anzeige.
            </span>
          </figcaption>
        </figure>
      </Reveal>
    </section>
  );
}
