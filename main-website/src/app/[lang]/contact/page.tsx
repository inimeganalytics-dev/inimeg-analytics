import { notFound } from "next/navigation";
import { getDictionary } from "@/content";
import { isLocale } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { ContactSection } from "@/components/ContactSection";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return buildMetadata(lang, { title: t.contact.eyebrow, description: t.contact.lead, path: "/contact" });
}

export default async function ContactPage({ params, searchParams }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { type } = await searchParams;
  return <ContactSection lang={lang} t={getDictionary(lang)} defaultType={typeof type === "string" ? type : undefined} asPage />;
}
