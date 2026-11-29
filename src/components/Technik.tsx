import Image from "next/image";
import Reveal from "./Reveal";

const features = [
  {
    stat: "240",
    unit: "W",
    title: "USB Power Delivery 3.1",
    body: "Mit E-Marker-Chip für sichere Extended Power Range. Lädt Laptops genauso schnell wie das Original-Netzteil.",
  },
  {
    stat: "480",
    unit: "Mbps",
    title: "Daten inklusive",
    body: "Fotos, Backups und Sync laufen über dasselbe Kabel. Kein zweites Kabel nötig.",
  },
  {
    stat: "100",
    unit: "%",
    title: "Reiner Kupferkern",
    body: "Weniger Widerstand, weniger Wärme, mehr Leistung, die wirklich ankommt.",
  },
];

export default function Technik() {
  return (
    <section id="technik" className="relative mx-auto max-w-[1400px] px-5 py-28 md:px-10 md:py-40">
      <Reveal className="grid gap-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <p data-reveal className="eyebrow text-brand">
            Technik
          </p>
          <h2 data-reveal className="mt-5 text-4xl font-semibold leading-[0.95] tracking-[-0.035em] md:text-6xl">
            Gebaut für alles, was Strom braucht.
          </h2>
          <p data-reveal className="mt-6 max-w-md text-muted md:text-lg">
            Jedes TAS-Kabel wird in Berlin entwickelt und auf Leistung, Haltbarkeit und Haptik geprüft.
          </p>
        </div>
        <ul className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:col-span-7">
          {features.map((f) => (
            <li data-reveal key={f.title} className="grid gap-4 bg-paper p-8 sm:grid-cols-[180px_1fr] md:p-10">
              <p className="text-6xl font-semibold tracking-[-0.05em] tabular-nums">
                {f.stat}
                <span className="ml-1 text-xl font-medium tracking-normal text-brand">{f.unit}</span>
              </p>
              <div>
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal className="mt-24 grid gap-6 md:mt-32 md:grid-cols-2">
        <article data-reveal className="group relative overflow-hidden rounded-3xl bg-paper-2 p-8 md:p-10">
          <p className="eyebrow text-brand">Magnetic</p>
          <h3 className="mt-3 text-3xl font-semibold tracking-tight">Rollt sich selbst auf.</h3>
          <p className="mt-3 max-w-sm text-sm text-muted">
            Magnetische Glieder im Geflecht halten das Kabel ordentlich zusammen. Kein Knoten, kein Kabelsalat.
          </p>
          <div className="relative mx-auto mt-6 aspect-square w-full max-w-md">
            <Image
              src="/products/tas-c10.webp"
              alt="TAS Magnetic Cable 240 W, aufgerollt"
              fill
              sizes="(min-width: 768px) 40vw, 90vw"
              className="product-render object-contain transition duration-700 group-hover:scale-[1.04]"
            />
          </div>
        </article>
        <article data-reveal className="group relative overflow-hidden rounded-3xl bg-paper-2 p-8 md:p-10">
          <p className="eyebrow text-brand">Lightning</p>
          <h3 className="mt-3 text-3xl font-semibold tracking-tight">Auch für dein iPhone.</h3>
          <p className="mt-3 max-w-sm text-sm text-muted">
            USB-C auf Lightning mit 27 W Schnellladen, auf Wunsch mit Live-Watt-Anzeige.
          </p>
          <div className="relative mx-auto mt-6 aspect-square w-full max-w-md">
            <Image
              src="/products/tas-c06.webp"
              alt="TAS USB-C auf Lightning Display Cable"
              fill
              sizes="(min-width: 768px) 40vw, 90vw"
              className="product-render object-contain object-top transition duration-700 group-hover:scale-[1.04]"
            />
          </div>
        </article>
      </Reveal>
    </section>
  );
}
