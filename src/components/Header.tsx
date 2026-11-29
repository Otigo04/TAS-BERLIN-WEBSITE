"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import type { Dictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";

type Theme = "dark" | "light" | "brand" | "brass";

/**
 * Feste Kopfzeile, die ihre Farbe an den Abschnitt darunter anpasst.
 * Abschnitte markieren ihren Hintergrund mit data-theme.
 */
export default function Header({ lang, t, switchLabel }: { lang: Locale; t: Dictionary["nav"]; switchLabel: string }) {
  const pathname = usePathname() ?? `/${lang}`;
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const el = document
        .elementsFromPoint(window.innerWidth / 2, 34)
        .map((e) => e.closest<HTMLElement>("[data-theme]"))
        .find(Boolean);
      setTheme(((el?.dataset.theme as Theme) ?? "light") || "light");
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  const other = lang === "de" ? "en" : "de";
  const switchHref = pathname.replace(/^\/(de|en)(?=\/|$)/, `/${other}`);
  const onDark = theme === "dark" || theme === "brand";

  const nav = [
    { href: `/${lang}#funktionen`, label: t.features },
    { href: `/${lang}#kollektion`, label: t.collection },
    { href: `/${lang}#qualitaet`, label: t.quality },
    { href: `/${lang}#b2b`, label: t.b2b },
  ];

  return (
    <header
      data-header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${onDark ? "text-paper" : "text-ink"}`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:px-10">
        <Link href={`/${lang}`} aria-label="TAS BERLIN" className="flex items-center gap-2.5">
          <Logo variant={theme === "brand" ? "black" : "red"} priority className="h-7 w-auto md:h-8" />
          <span className="text-sm font-medium tracking-tight">{t.city}</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm md:gap-8">
          {nav.map((item) => (
            <a key={item.href} href={item.href} className="hidden opacity-70 transition-opacity hover:opacity-100 lg:block">
              {item.label}
            </a>
          ))}
          <Link href={switchHref} className="opacity-70 transition-opacity hover:opacity-100" hrefLang={other}>
            {switchLabel}
          </Link>
          <button type="button" className="tabular-nums" aria-label={`${t.cart}, 0`}>
            {t.cart} (0)
          </button>
        </nav>
      </div>
    </header>
  );
}
