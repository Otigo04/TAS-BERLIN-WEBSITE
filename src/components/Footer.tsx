import Link from "next/link";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-ink">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 py-12 text-sm md:grid-cols-12 md:px-10">
        <div className="md:col-span-6">
          <Logo variant="black" className="h-9 w-auto" />
        </div>
        <ul className="space-y-1.5 md:col-span-3">
          <li><Link href="/#kollektion" className="hover:underline hover:underline-offset-4">Alle Kabel</Link></li>
          <li><Link href="/#technik" className="hover:underline hover:underline-offset-4">Technik</Link></li>
          <li><Link href="/#marke" className="hover:underline hover:underline-offset-4">Über TAS</Link></li>
        </ul>
        <ul className="space-y-1.5 text-muted md:col-span-3">
          <li>Impressum (folgt)</li>
          <li>Datenschutz (folgt)</li>
          <li>AGB und Widerruf (folgt)</li>
        </ul>
      </div>
      <div className="mx-auto max-w-[1400px] px-5 pb-10 md:px-10">
        <Logo variant="wordmark" className="h-auto w-full opacity-95" />
      </div>
      <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-2 px-5 pb-8 text-xs text-muted md:flex-row md:px-10">
        <span>© {new Date().getFullYear()} TAS Berlin</span>
        <span>Lightning is a trademark of Apple Inc.</span>
      </div>
    </footer>
  );
}
