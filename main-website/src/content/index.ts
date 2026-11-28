import type { Locale } from "@/lib/site";
import { es, type Dictionary } from "./es";
import { en } from "./en";

const dictionaries: Record<Locale, Dictionary> = { es, en };

export const getDictionary = (lang: Locale): Dictionary => dictionaries[lang];
export type { Dictionary };
export type Service = Dictionary["services"]["items"][number];
export type Project = Dictionary["work"]["items"][number];
