import de from "./de";
import en from "./en";
import type { Locale } from "./config";

const dictionaries = { de, en };
export const getDictionary = (lang: Locale) => dictionaries[lang];
export type { Dictionary } from "./de";
