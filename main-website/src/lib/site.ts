// Configuración pública del sitio. Todo lo que cambia entre entornos sale de variables de entorno.
export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

const clean = (v: string | undefined) => (v && v.trim() ? v.trim() : undefined);

const demoUrl = (v: string | undefined, port: number) =>
  clean(v) ?? (process.env.NODE_ENV === "production" ? undefined : `http://localhost:${port}`);

export const site = {
  name: "INIMEG ANALYTICS",
  founder: "Mariano Mignelli",
  url: (clean(process.env.NEXT_PUBLIC_SITE_URL) ?? "http://localhost:3000").replace(/\/$/, ""),
  email: clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL) ?? "inimeganalytics@gmail.com",
  // Solo dígitos, formato internacional sin "+" (ej. 5491112345678)
  whatsapp: clean(process.env.NEXT_PUBLIC_WHATSAPP)?.replace(/\D/g, ""),
  linkedin: clean(process.env.NEXT_PUBLIC_LINKEDIN_URL),
  github: clean(process.env.NEXT_PUBLIC_GITHUB_URL),
  // URL pública de cada demo. Sin variable, en desarrollo apunta a localhost y en producción el botón se oculta.
  demos: {
    corporate: demoUrl(process.env.NEXT_PUBLIC_DEMO_CORPORATE_URL, 3001),
    ecommerce: demoUrl(process.env.NEXT_PUBLIC_DEMO_ECOMMERCE_URL, 3002),
    mesa: demoUrl(process.env.NEXT_PUBLIC_DEMO_MESA_URL, 3003),
    alba: demoUrl(process.env.NEXT_PUBLIC_DEMO_ALBA_URL, 3004),
    norte: demoUrl(process.env.NEXT_PUBLIC_DEMO_NORTE_URL, 3005),
    lumen: demoUrl(process.env.NEXT_PUBLIC_DEMO_LUMEN_URL, 3006),
    rios: demoUrl(process.env.NEXT_PUBLIC_DEMO_RIOS_URL, 3007),
    pulso: demoUrl(process.env.NEXT_PUBLIC_DEMO_PULSO_URL, 3008),
    friosur: demoUrl(process.env.NEXT_PUBLIC_DEMO_FRIOSUR_URL, 3009),
    ferro: demoUrl(process.env.NEXT_PUBLIC_DEMO_FERRO_URL, 3010),
  } as Record<string, string | undefined>,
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
