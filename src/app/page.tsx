import HeroShowcase from "@/components/hero/HeroShowcase";
import Technik from "@/components/Technik";
import Kollektion from "@/components/Kollektion";
import Marke from "@/components/Marke";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main>
      <HeroShowcase />
      <Technik />
      <Kollektion />
      <Marke />
      <Footer />
    </main>
  );
}
