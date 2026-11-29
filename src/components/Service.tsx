import Reveal from "./Reveal";
import type { Dictionary } from "@/i18n";

export default function Service({ t }: { t: Dictionary["service"] }) {
  return (
    <section id="service" data-theme="light" className="bg-paper py-24 md:py-36">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <Reveal className="grid gap-y-6 md:grid-cols-12">
          <p data-reveal className="text-sm text-brand md:col-span-2 md:pt-4">
            {t.kicker}
          </p>
          <h2 data-reveal className="text-[clamp(2.6rem,5.4vw,5.2rem)] font-medium leading-[0.92] tracking-[-0.05em] md:col-span-10">
            {t.title}
          </h2>
        </Reveal>

        <Reveal className="mt-14 grid border-t-2 border-ink md:mt-20 md:grid-cols-3">
          {t.facts.map((f, i) => (
            <div key={f.unit} data-reveal className={`border-b border-ink/15 py-8 md:border-b-0 md:py-10 ${i > 0 ? "md:border-l md:pl-10" : ""} md:pr-10`}>
              <p className="text-[clamp(4rem,8vw,7.5rem)] leading-none font-medium tracking-[-0.06em]">
                {f.value}
                <span className="ml-3 align-top text-base font-normal tracking-normal text-brand md:text-lg">{f.unit}</span>
              </p>
              <p className="mt-6 max-w-[32ch] text-sm leading-relaxed text-ink/65">{f.text}</p>
            </div>
          ))}
        </Reveal>

        <div className="mt-24 grid gap-y-8 md:mt-32 md:grid-cols-12">
          <h3 className="text-2xl font-medium tracking-[-0.03em] md:col-span-4 md:text-3xl">{t.faqTitle}</h3>
          <div className="border-t border-ink md:col-span-8">
            {t.faq.map((f) => (
              <details key={f.q} className="group border-b border-ink/15">
                <summary className="flex items-center justify-between gap-6 py-5 text-lg font-medium">
                  {f.q}
                  <span aria-hidden className="faq-plus text-2xl leading-none font-light text-brand transition-transform duration-300">
                    +
                  </span>
                </summary>
                <p className="max-w-[60ch] pb-6 text-ink/70">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
