import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 py-14 md:grid-cols-4 md:px-10">
        <div className="md:col-span-2">
          <Logo className="h-9 w-auto" />
          <p className="mt-4 max-w-xs text-sm text-muted">Ladekabel, entwickelt in Berlin.</p>
        </div>
        <div className="text-sm">
          <p className="eyebrow text-muted">Shop</p>
          <ul className="mt-4 space-y-2">
            <li><a href="#kollektion" className="hover:text-brand">Alle Kabel</a></li>
            <li><a href="#technik" className="hover:text-brand">Technik</a></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="eyebrow text-muted">Rechtliches</p>
          <ul className="mt-4 space-y-2 text-muted">
            <li>Impressum (folgt)</li>
            <li>Datenschutz (folgt)</li>
            <li>AGB &amp; Widerruf (folgt)</li>
          </ul>
        </div>
      </div>
      <div className="mx-auto max-w-[1400px] px-5 pb-8 text-xs text-muted md:px-10">
        © {new Date().getFullYear()} TAS Berlin. Lightning is a trademark of Apple Inc.
      </div>
    </footer>
  );
}
