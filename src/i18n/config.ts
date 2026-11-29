export const locales = ["de", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "de";
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

/** Kontaktadresse von der Verpackung, für B2B-Anfragen. */
export const CONTACT_EMAIL = "o.tas@lider-berlin.de";
