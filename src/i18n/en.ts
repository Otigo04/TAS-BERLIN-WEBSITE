import type { Dictionary } from "./de";

const en: Dictionary = {
  meta: {
    title: "TAS BERLIN · Charging, elevated.",
    description:
      "Premium charging cables from Berlin. USB-C and Lightning, up to 240 W, live wattage display, magnetic. CE, RoHS and REACH certified.",
  },
  nav: { features: "Features", collection: "Cables", quality: "Quality", b2b: "For business", cart: "Cart", city: "Berlin" },
  hero: {
    kicker: "TAS-C08 · USB-C Display Cable",
    slogan: "Charging, elevated.",
    sub: "Premium charging cables from Berlin. Up to 240 W, with a live display in the plug.",
    specs: [
      { label: "Display", value: "Live, in watts", note: "Three digits in the plug show the power flowing right now." },
      { label: "Power", value: "240 W, USB PD 3.1", note: "E-marker chip for laptops with chargers up to 240 W." },
      { label: "Conductor", value: "Copper, nylon braid", note: "Pure copper core, 480 Mbps data, 200 cm long." },
    ],
    finalMeta: "TAS-C08 · 200 cm · black",
    finalTitle: "USB-C Display Cable, 240 W",
    finalText: "Is the charger, cable or device holding back? Read it right off the plug.",
    toProduct: "View product",
    allCables: "All ten cables",
  },
  story: {
    chapters: [
      {
        id: "display",
        kicker: "Live display",
        title: "Every watt in sight.",
        text: "Three digits in the plug show the power flowing right now. If the charger, cable or device holds back, you see it instantly.",
        stat: "240 W",
      },
      {
        id: "housing",
        kicker: "Housing",
        title: "See-through, all the way in.",
        text: "The tinted housing shows what others hide: board, display and electronics, cleanly built into a tiny space.",
        stat: "TAS-C08",
      },
      {
        id: "pd",
        kicker: "USB Power Delivery 3.1",
        title: "A full 240 W. One cable.",
        text: "The USB-C plug negotiates the right power with the charger. From smartphones to laptops with a 240 W charger.",
        stat: "PD 3.1",
      },
      {
        id: "emarker",
        kicker: "E-marker chip",
        title: "A cable that knows its limits.",
        text: "The e-marker tells the charger this cable safely carries 240 W. Without it, most chargers stop at 60 W.",
        stat: "E-marker",
      },
      {
        id: "braid",
        kicker: "Nylon braid",
        title: "Made for every day.",
        text: "Dense nylon braid outside, strain relief at the plug. 200 cm long, so it reaches from desk to socket.",
        stat: "200 cm",
      },
      {
        id: "copper",
        kicker: "Conductor",
        title: "100% copper. Six wires.",
        text: "A pure copper core under a shield: less resistance, less heat, more power that arrives. Plus 480 Mbps data.",
        stat: "100% Cu",
      },
    ],
    exploded: "Eighteen parts. One cable.",
    progress: "Part",
  },
  select: {
    kicker: "In 3D",
    title: "Pick your cable.",
    text: "Tap a cable and scroll. It shows you what is inside.",
    actions: {
      explode: "Scroll: the cable comes apart into its components.",
      coil: "Scroll: the loops float apart and snap back together magnetically.",
    },
    scroll: "Scroll",
    toProduct: "View product",
  },
  scenes: [
    {
      kicker: "Display",
      title: "Every watt in sight.",
      text: "Five of our cables have a display in the plug. See instantly whether your charger delivers what it promises.",
      sku: "C04 · C05 · C06 · C07 · C08",
    },
    {
      kicker: "Magnetic",
      title: "Coils itself up.",
      text: "Magnets in the braid pull the loops together. No knots in your bag, no tangle on your desk.",
      sku: "C10 · 240 W · 150 cm",
    },
    {
      kicker: "240 W",
      title: "Power for everything.",
      text: "USB Power Delivery 3.1 with e-marker chip. From phone to laptop with a single cable.",
      sku: "C08 · C09 · C10",
    },
  ],
  collection: {
    title: "Ten cables.",
    titleMuted: "The right one for every job.",
    filters: { all: "All", display: "With display", magnetic: "Magnetic", lightning: "Lightning", w240: "240 W" },
    withDisplay: "with display",
    magnetic: "magnetic",
    to: "to",
  },
  compare: {
    title: "All cables compared",
    cols: { model: "Model", connector: "Connector", power: "Power", length: "Length", display: "Display", emarker: "E-marker", magnetic: "Magnetic", data: "Data" },
    yes: "yes",
    no: "–",
  },
  quality: {
    kicker: "Quality",
    title: "Tested, certified, supervised.",
    certs: [
      { code: "CE", text: "Compliant with EU directives for electrical safety and electromagnetic compatibility." },
      { code: "RoHS", text: "Free of lead, mercury, cadmium and other restricted substances." },
      { code: "REACH", text: "Meets the EU chemicals regulation for every material we use." },
    ],
    certNote: "All certificates are issued to TAS BERLIN.",
    points: [
      { title: "Supervised production", text: "Our own agents oversee manufacturing on site and inspect every batch." },
      { title: "Pure copper core", text: "Less resistance, less heat, more of the power actually arriving." },
      { title: "Designed in Germany", text: "Shape, colours and packaging are created by us in Berlin." },
    ],
  },
  brand: {
    kicker: "About TAS",
    statement:
      "A charging cable is the thing nobody thinks about until it fails. We think it should look as good as it works. So we design our cables in Berlin and print on every box exactly what is inside.",
  },
  service: {
    kicker: "Service",
    title: "Quick to your door.",
    facts: [
      { value: "1", unit: "business day", text: "Orders leave our warehouse within one business day at the latest." },
      { value: "CE", unit: "RoHS · REACH", text: "Every cable is certified for the EU market." },
      { value: "EN", unit: "DE", text: "Shop and support in English and German." },
    ],
    faqTitle: "Frequently asked",
    faq: [
      { q: "How fast is my order shipped?", a: "We process every order within one business day at most." },
      { q: "What exactly does the wattage display show?", a: "The power flowing through the cable at this moment, in watts. So you can see whether charger and device are fast charging." },
      { q: "Will a 240 W cable overload my phone?", a: "No. Charger and device negotiate power via USB Power Delivery. The cable only carries what is requested." },
      { q: "Do the cables transfer data too?", a: "Yes, all ten cables transfer data at 480 Mbps." },
      { q: "Are the cables certified?", a: "Yes. CE, RoHS and REACH, issued to TAS BERLIN." },
    ],
  },
  b2b: {
    kicker: "For retailers and businesses",
    title: "TAS in your range.",
    text: "We supply retailers, offices and companies. Tell us which cables and quantities you need, and we will reply with an offer including volume pricing.",
    fields: { company: "Company", name: "Name", email: "Email", qty: "Approx. quantity", message: "Which cables are you interested in?" },
    submit: "Send request",
    note: "Opens your email app with the request filled in.",
    subject: "B2B request TAS BERLIN",
  },
  product: {
    back: "All cables",
    addToCart: "Add to cart",
    priceTbd: "Price coming soon",
    specs: { model: "Model", connector: "Connector", power: "Power", protocol: "Protocol", data: "Data", length: "Length", material: "Material" },
  },
  footer: {
    shop: "Shop",
    legal: "Legal",
    imprint: "Imprint (coming)",
    privacy: "Privacy (coming)",
    terms: "Terms and returns (coming)",
    designed: "Designed in Germany",
    trademark: "Lightning is a trademark of Apple Inc.",
  },
  lang: { switchTo: "Deutsch", short: "DE" },
};

export default en;
