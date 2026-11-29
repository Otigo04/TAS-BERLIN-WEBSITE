"use client";

import type { FormEvent } from "react";
import type { Dictionary } from "@/i18n";
import { CONTACT_EMAIL } from "@/i18n/config";

export default function B2B({ t }: { t: Dictionary["b2b"] }) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const f = t.fields;
    const body = [
      `${f.company}: ${d.get("company") ?? ""}`,
      `${f.name}: ${d.get("name") ?? ""}`,
      `${f.email}: ${d.get("email") ?? ""}`,
      `${f.qty}: ${d.get("qty") ?? ""}`,
      "",
      String(d.get("message") ?? ""),
    ].join("\n");
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t.subject)}&body=${encodeURIComponent(body)}`;
  };

  const field = "w-full border-b border-ink/40 bg-transparent py-3 text-lg outline-none transition-colors placeholder:text-ink/40 focus:border-ink";

  return (
    <section id="b2b" data-theme="brass" className="bg-brass py-24 text-ink md:py-36">
      <div className="mx-auto grid max-w-[1440px] gap-y-12 px-5 md:grid-cols-12 md:gap-x-10 md:px-10">
        <div className="md:col-span-5">
          <p className="text-sm font-medium text-brand-deep">{t.kicker}</p>
          <h2 className="mt-5 text-[clamp(2.6rem,5vw,4.8rem)] font-medium leading-[0.92] tracking-[-0.05em]">{t.title}</h2>
          <p className="mt-6 max-w-[38ch] text-ink/75">{t.text}</p>
        </div>
        <form onSubmit={submit} className="grid gap-x-8 gap-y-6 sm:grid-cols-2 md:col-span-6 md:col-start-7">
          <input name="company" required placeholder={t.fields.company} className={field} autoComplete="organization" />
          <input name="name" required placeholder={t.fields.name} className={field} autoComplete="name" />
          <input name="email" type="email" required placeholder={t.fields.email} className={field} autoComplete="email" />
          <input name="qty" inputMode="numeric" placeholder={t.fields.qty} className={field} />
          <textarea name="message" rows={3} placeholder={t.fields.message} className={`${field} resize-none sm:col-span-2`} />
          <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
            <button type="submit" className="bg-ink px-7 py-4 text-sm font-medium text-paper transition-colors hover:bg-brand-deep">
              {t.submit}
            </button>
            <span className="text-sm text-ink/60">{t.note}</span>
          </div>
        </form>
      </div>
    </section>
  );
}
