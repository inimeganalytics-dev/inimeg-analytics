import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { services } from "@/content/services";
import { projects } from "@/content/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url.replace(/\/$/, "");
  const statics = ["", "/estudio", "/servicios", "/proyectos", "/equipo", "/contacto"].map((p) => ({
    url: `${base}${p}`,
    changeFrequency: "monthly" as const,
    priority: p === "" ? 1 : 0.8,
  }));
  return [
    ...statics,
    ...services.map((s) => ({ url: `${base}/servicios/${s.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...projects.map((p) => ({ url: `${base}/proyectos/${p.slug}`, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
