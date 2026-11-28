// Configuración pública del sitio. Todo lo que cambia entre entornos sale de variables de entorno.
export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

const clean = (v: string | undefined) => (v && v.trim() ? v.trim() : undefined);

export const site = {
  name: "INIMEG ANALYTICS",
  founder: "Mariano Mignelli",
  url: (clean(process.env.NEXT_PUBLIC_SITE_URL) ?? "http://localhost:3000").replace(/\/$/, ""),
  email: clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL) ?? "inimeganalytics@gmail.com",
  // Solo dígitos, formato internacional sin "+" (ej. 5491112345678)
  whatsapp: clean(process.env.NEXT_PUBLIC_WHATSAPP)?.replace(/\D/g, ""),
  linkedin: clean(process.env.NEXT_PUBLIC_LINKEDIN_URL),
  github: clean(process.env.NEXT_PUBLIC_GITHUB_URL),
  demos: {
    corporate: clean(process.env.NEXT_PUBLIC_DEMO_CORPORATE_URL) ?? "http://localhost:3001",
    ecommerce: clean(process.env.NEXT_PUBLIC_DEMO_ECOMMERCE_URL) ?? "http://localhost:3002",
  },
};

export function whatsappLink(text: string) {
  if (!site.whatsapp) return undefined;
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function mailtoLink(subject: string, body = "") {
  if (!site.email) return undefined;
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const localePath = (lang: Locale, path = "") => `/${lang}${path === "/" ? "" : path}`;
