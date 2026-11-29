import Link from "next/link";
import Logo from "./Logo";

const nav = [
  { href: "/#technik", label: "Technik" },
  { href: "/#kollektion", label: "Kabel" },
  { href: "/#marke", label: "Über TAS" },
];

export default function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-paper/92 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-5 md:h-16 md:px-10">
        <Link href="/" aria-label="TAS BERLIN Startseite" className="flex items-center gap-2.5">
          <Logo variant="red" priority className="h-7 w-auto md:h-8" />
          <span className="text-sm font-medium tracking-tight">Berlin</span>
        </Link>
        <nav className="flex items-center gap-7 text-sm">
          {nav.map((item) => (
            <a key={item.href} href={item.href} className="hidden text-ink/70 transition-colors hover:text-ink md:block">
              {item.label}
            </a>
          ))}
          <button type="button" className="tabular-nums transition-colors hover:text-brand" aria-label="Warenkorb, 0 Artikel">
            Warenkorb (0)
          </button>
        </nav>
      </div>
      <div className="h-px bg-ink/10" />
    </header>
  );
}
