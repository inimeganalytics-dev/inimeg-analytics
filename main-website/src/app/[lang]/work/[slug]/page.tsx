import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/content";
import { es } from "@/content/es";
import { isLocale, locales, site } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { ArrowRight, ArrowUpRight, IconCheck } from "@/components/Icons";
import { CtaBand } from "@/components/Sections";
import { ProjectCover } from "@/components/ProjectCover";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => es.work.items.map((p) => ({ lang, slug: p.slug })));

export async function generateMetadata({ params }: PageProps<"/[lang]/work/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const p = getDictionary(lang).work.items.find((x) => x.slug === slug);
  if (!p) return {};
  return buildMetadata(lang, { title: `${p.name} — ${p.category}`, description: p.summary, path: `/work/${slug}` });
}

export default async function WorkPage({ params }: PageProps<"/[lang]/work/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const p = t.work.items.find((x) => x.slug === slug);
  if (!p) notFound();
  const idx = t.work.items.indexOf(p);
  const other = t.work.items.length > 1 ? t.work.items[(idx + 1) % t.work.items.length] : undefined;

  return (
    <>
      <section className="wrap pt-10 md:pt-16">
        <nav aria-label="Breadcrumb" className="label text-mute-500">
          <Link href={`/${lang}#work`} className="hover:text-ink">{t.work.back}</Link>
          <span className="mx-2" aria-hidden="true">/</span>
          <span className="text-ink" aria-current="page">{p.name}</span>
        </nav>
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="label text-mute-600">{p.category} · {p.year}</span>
              <span className="rounded-full bg-signal-soft px-2.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-signal-deep">{t.work.demoBadge}</span>
            </div>
            <h1 className="display mt-6">{p.name}</h1>
            <p className="mt-6 max-w-2xl text-xl text-ink-700">{p.summary}</p>
          </div>
          <aside className="lg:col-span-4 lg:self-end rounded-xl bg-ink p-6 text-paper" aria-labelledby="try-title">
            <h2 id="try-title" className="label text-mute-400">{t.work.tryTitle}</h2>
            <p className="mt-3 text-sm text-mute-300">{site.demos[p.demo] ? t.work.tryText : t.work.demoSoon}</p>
            {p.access.length > 0 && (
              <div className="mt-4 border-t border-ink-700 pt-4">
                <p className="label text-mute-500">{t.work.accessTitle}</p>
                <ul className="mt-2 space-y-1 font-mono text-[0.72rem] leading-relaxed text-mute-300">
                  {p.access.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            )}
            {p.notice && (
              <p role="note" className="mt-4 rounded-md border border-signal/40 bg-signal/10 p-3 text-[0.8rem] leading-relaxed text-paper">
                {p.notice}
              </p>
            )}
            {site.demos[p.demo] ? (
              <a href={site.demos[p.demo]} target="_blank" rel="noopener noreferrer" className="btn btn-signal mt-5 w-full">
                {t.work.viewDemo}
                <ArrowUpRight size={18} />
              </a>
            ) : null}
          </aside>
        </div>
        <div className="mt-12 overflow-hidden rounded-xl ring-1 ring-line group">
          <ProjectCover project={p} priority />
        </div>
        <p className="mt-4 text-sm text-mute-600">{t.work.disclaimer}</p>
      </section>

      <section className="wrap grid gap-12 py-20 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4">
          <h2 className="label text-mute-600">{t.work.challenge}</h2>
          <p className="mt-4 text-lg text-ink-700">{p.challenge}</p>
          <h2 className="label mt-10 text-mute-600">{t.work.solution}</h2>
          <p className="mt-4 text-lg text-ink-700">{p.solution}</p>
        </div>
        <div className="lg:col-span-4 lg:col-start-6">
          <h2 className="label text-mute-600">{t.work.features}</h2>
          <ul className="mt-4 space-y-3">
            {p.features.map((f) => (
              <li key={f} className="flex gap-3 text-lg">
                <IconCheck size={20} className="mt-1 shrink-0 text-signal-deep" />
                {f}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-3 lg:col-start-10">
          <h2 className="label text-mute-600">{t.work.tech}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {p.tech.map((x) => (
              <li key={x} className="rounded border border-line px-2.5 py-1 font-mono text-xs text-ink-700">{x}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-y border-line bg-paper-2/60 py-20" aria-labelledby="gallery-title">
        <div className="wrap">
          <h2 id="gallery-title" className="label text-mute-600">{t.work.gallery}</h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-2">
            {p.gallery.filter((g) => g.kind === "desktop").map((g) => (
              <li key={g.src}>
                <figure>
                  <div className="overflow-hidden rounded-lg bg-paper ring-1 ring-line shadow-[0_20px_40px_-28px_rgba(11,12,14,0.4)]">
                    <Image src={g.src} alt={g.alt} width={1600} height={1000} sizes="(min-width: 768px) 50vw, 100vw" className="h-auto w-full" loading="lazy" />
                  </div>
                  <figcaption className="mt-3 text-sm text-mute-600">
                    <span className="label mr-2 text-mute-500">{t.work.desktopLabel}</span>
                    {g.alt}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-8 lg:mx-auto lg:max-w-4xl">
            {p.gallery.filter((g) => g.kind === "mobile").map((g, i) => (
              <li key={g.src} className={i === 2 ? "hidden sm:block" : ""}>
                <figure>
                  <div className="overflow-hidden rounded-[1.75rem] bg-ink p-1.5 shadow-[0_20px_40px_-24px_rgba(11,12,14,0.5)]">
                    <Image src={g.src} alt={g.alt} width={520} height={1066} sizes="(min-width: 768px) 260px, 45vw" className="h-auto w-full rounded-[1.4rem]" loading="lazy" />
                  </div>
                  <figcaption className="mt-3 text-center text-sm text-mute-600">{g.alt}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {other && (
        <section className="wrap py-20">
          <Link href={`/${lang}/work/${other.slug}`} className="group flex items-center justify-between gap-6 border-y border-line py-10">
            <span>
              <span className="label text-mute-500">{other.category}</span>
              <span className="mt-2 block text-4xl font-semibold tracking-tight md:text-6xl">{other.name}</span>
            </span>
            <ArrowRight size={36} className="shrink-0 transition-transform group-hover:translate-x-2" />
          </Link>
        </section>
      )}

      <CtaBand lang={lang} t={{ ...t, cta: { ...t.cta, title: t.work.ctaTitle, text: t.work.ctaText } }} />
    </>
  );
}
