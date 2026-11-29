import Link from "next/link";
import Logo from "./Logo";

const nav = [
  { href: "#technik", label: "Technik" },
  { href: "#kollektion", label: "Kollektion" },
  { href: "#marke", label: "Marke" },
];

export default function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-4 md:px-10">
        <Link href="/" aria-label="TAS BERLIN Startseite" className="flex items-center gap-3 rounded-full border border-line/80 bg-paper/70 py-1.5 pr-4 pl-1.5 backdrop-blur-md">
          <Logo className="h-7 w-auto" />
          <span className="eyebrow hidden text-ink sm:inline">Berlin</span>
        </Link>
        <nav className="flex items-center gap-1 rounded-full border border-line/80 bg-paper/70 p-1 backdrop-blur-md">
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hidden rounded-full px-4 py-2 text-sm text-ink/80 transition hover:bg-ink/5 hover:text-ink md:block"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            className="flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm text-paper transition hover:bg-brand"
            aria-label="Warenkorb, 0 Artikel"
          >
            Warenkorb
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-paper/15 px-1 text-xs tabular-nums">0</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
