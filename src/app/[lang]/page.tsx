import { notFound } from "next/navigation";
import CableStory from "@/components/hero/CableStory";
import Scenes from "@/components/Scenes";
import CableSelect from "@/components/CableSelect";
import Kollektion from "@/components/Kollektion";
import Vergleich from "@/components/Vergleich";
import Qualitaet from "@/components/Qualitaet";
import Marke from "@/components/Marke";
import Service from "@/components/Service";
import B2B from "@/components/B2B";
import Footer from "@/components/Footer";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <main>
      <CableStory hero={t.hero} story={t.story} lang={lang} />
      <Scenes t={t.scenes} />
      <CableSelect t={t.select} lang={lang} />
      <Kollektion t={t.collection} lang={lang} priceTbd={t.product.priceTbd} />
      <Vergleich t={t.compare} lang={lang} />
      <Qualitaet t={t.quality} />
      <Marke t={t.brand} />
      <Service t={t.service} />
      <B2B t={t.b2b} />
      <Footer t={t.footer} nav={t.nav} lang={lang} switchLabel={t.lang.switchTo} />
    </main>
  );
}
