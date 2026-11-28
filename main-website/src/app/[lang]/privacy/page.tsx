import { notFound } from "next/navigation";
import { getDictionary } from "@/content";
import { isLocale, site } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildMetadata(lang, { title: getDictionary(lang).privacy.title, path: "/privacy" });
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang).privacy;
  return (
    <article className="wrap max-w-3xl pt-12 pb-24 md:pt-20">
      <h1 className="h-section">{t.title}</h1>
      <p className="mt-4 text-sm text-mute-600">{t.updated}</p>
      <div className="mt-12 space-y-10">
        {t.sections.map((s) => (
          <section key={s.h}>
            <h2 className="text-xl tracking-tight">{s.h}</h2>
            <p className="mt-3 text-ink-700">{s.p}</p>
          </section>
        ))}
        <p className="text-ink-700">
          {site.name} · {site.founder}
          {site.email ? ` · ${site.email}` : ""}
        </p>
      </div>
    </article>
  );
}
