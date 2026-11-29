import Reveal from "./Reveal";
import type { Dictionary } from "@/i18n";

export default function Qualitaet({ t }: { t: Dictionary["quality"] }) {
  return (
    <section id="qualitaet" data-theme="dark" className="bg-night py-24 text-paper md:py-40">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <Reveal className="grid gap-y-6 md:grid-cols-12">
          <p data-reveal className="text-sm text-led md:col-span-2 md:pt-4">
            {t.kicker}
          </p>
          <h2 data-reveal className="text-[clamp(2.6rem,5.6vw,5.4rem)] font-medium leading-[0.92] tracking-[-0.05em] md:col-span-10">
            {t.title}
          </h2>
        </Reveal>

        <Reveal className="mt-16 grid border-t border-paper/25 md:mt-24 md:grid-cols-3">
          {t.certs.map((c, i) => (
            <div key={c.code} data-reveal className={`border-b border-paper/15 py-8 md:border-b-0 md:py-12 ${i > 0 ? "md:border-l md:pl-10" : ""} md:pr-10`}>
              <p className="text-[clamp(3.6rem,7.4vw,7.2rem)] leading-[0.85] font-medium tracking-[-0.06em] text-brass">{c.code}</p>
              <p className="mt-6 max-w-[34ch] text-sm leading-relaxed text-paper/65">{c.text}</p>
            </div>
          ))}
        </Reveal>
        <p className="mt-6 text-sm text-paper/45">{t.certNote}</p>

        <Reveal className="mt-20 grid gap-10 md:mt-28 md:grid-cols-3">
          {t.points.map((p) => (
            <div key={p.title} data-reveal>
              <div className="h-[3px] w-10 bg-led" />
              <h3 className="mt-5 text-xl font-medium tracking-tight">{p.title}</h3>
              <p className="mt-2 max-w-[36ch] text-sm leading-relaxed text-paper/60">{p.text}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
