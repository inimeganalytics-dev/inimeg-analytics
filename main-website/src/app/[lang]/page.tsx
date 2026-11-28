import { notFound } from "next/navigation";
import { getDictionary } from "@/content";
import { isLocale, site } from "@/lib/site";
import { Hero } from "@/components/Hero";
import { AboutSection, ProcessSection, ServicesSection, WorkSection } from "@/components/Sections";
import { ContactSection } from "@/components/ContactSection";
import { JsonLd } from "@/components/JsonLd";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.name,
    url: `${site.url}/${lang}`,
    logo: `${site.url}/brand/isotype-light.svg`,
    image: `${site.url}/brand/og-cover-${lang}.png`,
    description: t.meta.description,
    founder: { "@type": "Person", name: site.founder },
    areaServed: ["AR", "Worldwide"],
    knowsLanguage: ["es", "en"],
    ...(site.email ? { email: site.email } : {}),
    sameAs: [site.linkedin, site.github].filter(Boolean),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: t.services.eyebrow,
      itemListElement: t.services.items.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.summary, url: `${site.url}/${lang}/services/${s.slug}` },
      })),
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <Hero lang={lang} t={t} />
      <ServicesSection lang={lang} t={t} />
      <WorkSection lang={lang} t={t} />
      <ProcessSection t={t} />
      <AboutSection t={t} />
      <ContactSection lang={lang} t={t} />
    </>
  );
}

