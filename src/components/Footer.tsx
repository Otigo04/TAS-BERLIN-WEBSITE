import Link from "next/link";
import Logo from "./Logo";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";

export default function Footer({ t, nav, lang, switchLabel }: { t: Dictionary["footer"]; nav: Dictionary["nav"]; lang: Locale; switchLabel: string }) {
  const other = lang === "de" ? "en" : "de";
  return (
    <footer data-theme="dark" className="bg-night text-paper">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 pt-16 pb-10 text-sm md:grid-cols-12 md:px-10">
        <p className="text-paper/55 md:col-span-6">{t.designed}</p>
        <ul className="space-y-1.5 md:col-span-3">
          <li className="mb-3 text-paper/45">{t.shop}</li>
          <li><Link href={`/${lang}#kollektion`} className="hover:text-led">{nav.collection}</Link></li>
          <li><Link href={`/${lang}#funktionen`} className="hover:text-led">{nav.features}</Link></li>
          <li><Link href={`/${lang}#b2b`} className="hover:text-led">{nav.b2b}</Link></li>
          <li><Link href={`/${other}`} hrefLang={other} className="hover:text-led">{switchLabel}</Link></li>
        </ul>
        <ul className="space-y-1.5 text-paper/55 md:col-span-3">
          <li className="mb-3 text-paper/45">{t.legal}</li>
          <li>{t.imprint}</li>
          <li>{t.privacy}</li>
          <li>{t.terms}</li>
        </ul>
      </div>
      <div className="mx-auto max-w-[1440px] px-5 pb-8 md:px-10">
        <Logo variant="wordmark" className="h-auto w-full" />
      </div>
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 border-t border-paper/15 px-5 py-6 text-xs text-paper/45 md:flex-row md:px-10">
        <span>© {new Date().getFullYear()} TAS Berlin</span>
        <span>{t.trademark}</span>
      </div>
    </footer>
  );
}
