import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/content";
import { es } from "@/content/es";
import { isLocale, locales } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { ArrowRight, IconCheck, serviceIcons } from "@/components/Icons";
import { CtaBand } from "@/components/Sections";

const typeFor: Record<string, string> = {
  "web-development": "website",
  "web-applications": "webapp",
  "business-automation": "automation",
  "technology-consulting": "consulting",
};

export const dynamicParams = false;
export const generateStaticParams = () =>
  locales.flatMap((lang) => es.services.items.map((s) => ({ lang, slug: s.slug })));

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const s = getDictionary(lang).services.items.find((x) => x.slug === slug);
  if (!s) return {};
  return buildMetadata(lang, { title: s.title, description: `${s.subtitle}. ${s.summary}`, path: `/services/${slug}` });
}

export default async function ServicePage({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const s = t.services.items.find((x) => x.slug === slug);
  if (!s) notFound();
  const Icon = serviceIcons[s.slug as keyof typeof serviceIcons];
  const others = t.services.items.filter((x) => x.slug !== slug);

  return (
    <>
      <section className="wrap pt-10 pb-16 md:pt-16 md:pb-24">
        <nav aria-label="Breadcrumb" className="label text-mute-500">
          <Link href={`/${lang}#services`} className="hover:text-ink">{t.services.eyebrow}</Link>
          <span className="mx-2" aria-hidden="true">/</span>
          <span className="text-ink" aria-current="page">{s.title}</span>
        </nav>
        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            <p className="flex items-center gap-3 font-mono text-sm text-signal-deep">
              <span className="grid size-10 place-items-center rounded-full bg-ink text-paper"><Icon size={18} /></span>
              {s.index}
            </p>
            <h1 className="display mt-8">{s.title}</h1>
            <p className="mt-4 text-xl text-mute-600 md:text-2xl">{s.subtitle}</p>
          </div>
          <div className="lg:col-span-4 lg:self-end">
            <p className="text-lg text-ink-700">{s.description}</p>
            <Link href={`/${lang}/contact?type=${typeFor[s.slug]}`} className="btn btn-primary mt-8">
              {t.services.ctaButton}
              <ArrowRight size={18} className="arrow" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper-2/60">
        <div className="wrap grid gap-px py-0 lg:grid-cols-3">
          <div className="py-12 lg:pr-10 lg:border-r lg:border-line">
            <h2 className="label text-mute-600">{t.services.problems}</h2>
            <ul className="mt-6 space-y-5">
              {s.problems.map((p, i) => (
                <li key={p} className="flex gap-4 text-lg leading-snug">
                  <span className="font-mono text-xs text-signal-deep pt-1.5">{String(i + 1).padStart(2, "0")}</span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="py-12 lg:px-10 lg:border-r lg:border-line border-t border-line lg:border-t-0">
            <h2 className="label text-mute-600">{t.services.features}</h2>
            <ul className="mt-6 space-y-3">
              {s.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <IconCheck size={18} className="mt-1 shrink-0 text-signal-deep" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="py-12 lg:pl-10 border-t border-line lg:border-t-0">
            <h2 className="label text-mute-600">{t.services.benefits}</h2>
            <ul className="mt-6 space-y-4">
              {s.benefits.map((b) => (
                <li key={b} className="border-l-2 border-ink pl-4 text-lg leading-snug font-medium tracking-tight">{b}</li>
              ))}
            </ul>
            <h2 className="label mt-12 text-mute-600">{t.services.stack}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {s.stack.map((x) => (
                <li key={x} className="rounded border border-line bg-paper px-2.5 py-1 font-mono text-xs text-ink-700">{x}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap py-20">
        <h2 className="label text-mute-600">{t.services.others}</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {others.map((o) => {
            const OIcon = serviceIcons[o.slug as keyof typeof serviceIcons];
            return (
              <li key={o.slug}>
                <Link href={`/${lang}/services/${o.slug}`} className="group flex h-full flex-col gap-6 rounded-xl p-6 ring-1 ring-line transition-colors hover:bg-ink hover:text-paper">
                  <OIcon size={22} />
                  <span>
                    <span className="block text-xl font-semibold tracking-tight">{o.title}</span>
                    <span className="mt-1 block text-sm text-mute-600 group-hover:text-mute-300">{o.subtitle}</span>
                  </span>
                  <ArrowRight size={18} className="mt-auto transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <CtaBand lang={lang} t={{ ...t, cta: { ...t.cta, title: t.services.ctaTitle, text: t.services.ctaText, button: t.services.ctaButton } }} />
    </>
  );
}
