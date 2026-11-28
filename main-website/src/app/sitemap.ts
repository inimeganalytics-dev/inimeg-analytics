import type { MetadataRoute } from "next";
import { es } from "@/content/es";
import { locales, site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/contact",
    "/privacy",
    ...es.services.items.map((s) => `/services/${s.slug}`),
    ...es.work.items.map((p) => `/work/${p.slug}`),
  ];
  return paths.flatMap((p) =>
    locales.map((lang) => ({
      url: `${site.url}/${lang}${p}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: p === "" ? 1 : p === "/privacy" ? 0.2 : 0.7,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${site.url}/${l}${p}`])) },
    })),
  );
}
