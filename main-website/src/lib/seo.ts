import type { Metadata } from "next";
import { getDictionary } from "@/content";
import { locales, site, type Locale } from "./site";

type Opts = { title?: string; description?: string; path?: string };

export function buildMetadata(lang: Locale, { title, description, path = "" }: Opts = {}): Metadata {
  const t = getDictionary(lang);
  const url = `${site.url}/${lang}${path}`;
  const languages = Object.fromEntries(locales.map((l) => [l, `${site.url}/${l}${path}`]));
  return {
    metadataBase: new URL(site.url),
    title: title ? { absolute: t.meta.titleTemplate.replace("%s", title) } : t.meta.title,
    description: description ?? t.meta.description,
    alternates: { canonical: url, languages: { ...languages, "x-default": `${site.url}/es${path}` } },
    openGraph: {
      type: "website",
      url,
      siteName: site.name,
      locale: lang === "es" ? "es_AR" : "en_US",
      title: title ?? t.meta.title,
      description: description ?? t.meta.description,
      images: [{ url: `/brand/og-cover-${lang}.png`, width: 1200, height: 630, alt: t.meta.ogAlt }],
    },
    twitter: { card: "summary_large_image", title: title ?? t.meta.title, description: description ?? t.meta.description, images: [`/brand/og-cover-${lang}.png`] },
  };
}
