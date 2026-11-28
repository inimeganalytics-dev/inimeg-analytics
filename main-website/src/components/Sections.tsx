import Link from "next/link";
import type { Dictionary } from "@/content";
import { site, type Locale } from "@/lib/site";
import { ArrowRight, ArrowUpRight, serviceIcons } from "./Icons";
import { Isotype } from "./Logo";
import { ProjectCover } from "./ProjectCover";

export function SectionHeader({
  index,
  eyebrow,
  title,
  lead,
  tone = "light",
}: {
  index: string;
  eyebrow: string;
  title: string;
  lead?: string;
  tone?: "light" | "dark";
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
      <p className={`label lg:col-span-3 flex items-center gap-3 ${tone === "dark" ? "text-mute-400" : "text-mute-600"}`} data-reveal>
        <span className="text-signal">{index}</span>
        <span aria-hidden="true" className={`h-px w-8 ${tone === "dark" ? "bg-ink-600" : "bg-line"}`} />
        {eyebrow}
      </p>
      <div className="lg:col-span-9">
        <h2 className="h-section max-w-4xl" data-reveal>{title}</h2>
        {lead && (
          <p className={`mt-6 max-w-2xl text-lg ${tone === "dark" ? "text-mute-300" : "text-ink-700"}`} data-reveal>
            {lead}
          </p>
        )}
      </div>
    </div>
  );
}

export function ServicesSection({ lang, t }: { lang: Locale; t: Dictionary }) {
  return (
    <section id="services" className="section" aria-labelledby="services-title">
      <div className="wrap">
        <div id="services-title">
          <SectionHeader index="01" eyebrow={t.services.eyebrow} title={t.services.title} lead={t.services.lead} />
        </div>
        <ul className="mt-16 grid border-t border-line md:grid-cols-2">
          {t.services.items.map((s, i) => {
            const Icon = serviceIcons[s.slug as keyof typeof serviceIcons];
            return (
              <li
                key={s.slug}
                className={`border-b border-line ${i % 2 === 0 ? "md:border-r" : ""}`}
                data-reveal
                style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}
              >
                <Link
                  href={`/${lang}/services/${s.slug}`}
                  className="group relative flex h-full flex-col gap-8 p-6 transition-colors duration-300 hover:bg-ink hover:text-paper md:p-10"
                >
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-xs text-mute-500 group-hover:text-mute-400">{s.index}</span>
                    <span className="grid size-11 place-items-center rounded-full border border-line transition-colors group-hover:border-signal group-hover:bg-signal group-hover:text-ink">
                      <Icon size={20} />
                    </span>
                  </div>
                  <div>
                    <h3 className="text-[1.75rem] md:text-[2.1rem] tracking-tight">{s.title}</h3>
                    <p className="mt-1 text-mute-600 group-hover:text-mute-300">{s.subtitle}</p>
                  </div>
                  <p className="max-w-md text-ink-700 group-hover:text-mute-300">{s.summary}</p>
                  <ul className="flex flex-wrap gap-2">
                    {s.features.slice(0, 3).map((f) => (
                      <li key={f} className="rounded-full border border-line px-3 py-1 text-xs text-ink-700 group-hover:border-ink-600 group-hover:text-mute-300">
                        {f}
                      </li>
                    ))}
                  </ul>
                  <span className="mt-auto inline-flex items-center gap-2 text-sm font-medium">
                    {t.services.more}
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function WorkSection({ lang, t }: { lang: Locale; t: Dictionary }) {
  return (
    <section id="work" className="section bg-paper-2/60 border-y border-line" aria-labelledby="work-title">
      <div className="wrap">
        <div id="work-title">
          <SectionHeader index="02" eyebrow={t.work.eyebrow} title={t.work.title} lead={t.work.lead} />
        </div>
        <ul className="mt-16 grid gap-6 lg:grid-cols-2 lg:gap-8">
          {t.work.items.map((p, i) => (
            <li key={p.slug} data-reveal style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
              <article className="group flex h-full flex-col overflow-hidden rounded-xl bg-paper ring-1 ring-line transition-shadow duration-300 hover:shadow-[0_30px_60px_-30px_rgba(11,12,14,0.35)]">
                <Link href={`/${lang}/work/${p.slug}`} className="block" tabIndex={-1} aria-hidden="true">
                  <ProjectCover project={p} />
                </Link>
                <div className="flex flex-1 flex-col p-6 md:p-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="label text-mute-600">{p.category}</span>
                    <span className="rounded-full bg-signal-soft px-2.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-signal-deep">
                      {t.work.demoBadge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-3xl tracking-tight">
                    <Link href={`/${lang}/work/${p.slug}`} className="hover:underline decoration-1 underline-offset-4">
                      {p.name}
                    </Link>
                  </h3>
                  <p className="mt-3 text-ink-700">{p.summary}</p>
                  <ul className="mt-5 space-y-1.5 text-sm text-ink-700">
                    {p.features.slice(0, 3).map((f) => (
                      <li key={f} className="flex gap-2.5">
                        <span className="mt-2 size-1.5 shrink-0 bg-signal" aria-hidden="true" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <ul className="mt-6 flex flex-wrap gap-1.5" aria-label={t.work.tech}>
                    {p.tech.map((x) => (
                      <li key={x} className="rounded border border-line px-2 py-0.5 font-mono text-[0.68rem] text-mute-600">{x}</li>
                    ))}
                  </ul>
                  {p.notice && <p role="note" className="mt-6 text-[0.8rem] text-mute-600">{p.notice}</p>}
                  <div className="mt-auto flex flex-wrap gap-3 pt-8">
                    <Link href={`/${lang}/work/${p.slug}`} className="btn btn-primary !min-h-11 !text-sm">
                      {t.work.viewCase}
                      <ArrowRight size={16} className="arrow" />
                    </Link>
                    {site.demos[p.demo] && (
                      <a href={site.demos[p.demo]} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !min-h-11 !text-sm">
                        {t.work.viewDemo}
                        <ArrowUpRight size={16} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ProcessSection({ t }: { t: Dictionary }) {
  return (
    <section id="process" className="section bg-ink text-paper" aria-labelledby="process-title">
      <div className="wrap">
        <div id="process-title">
          <SectionHeader index="03" eyebrow={t.process.eyebrow} title={t.process.title} lead={t.process.lead} tone="dark" />
        </div>
        <ol className="mt-16 grid gap-px overflow-hidden rounded-xl bg-ink-700 sm:grid-cols-2 lg:grid-cols-4">
          {t.process.steps.map((s, i) => (
            <li key={s.title} className="flex flex-col bg-ink p-6 md:p-8" data-reveal style={{ ["--reveal-delay" as string]: `${i * 50}ms` }}>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-signal">{String(i + 1).padStart(2, "0")}</span>
                <span aria-hidden="true" className="flex gap-1">
                  {t.process.steps.map((_, j) => (
                    <span key={j} className={`h-1 w-2.5 ${j <= i ? "bg-paper" : "bg-ink-600"}`} />
                  ))}
                </span>
              </div>
              <h3 className="mt-10 text-2xl tracking-tight">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-mute-300">{s.text}</p>
              <p className="mt-auto pt-8 text-xs text-mute-400">
                <span className="label text-mute-500">{t.process.outputLabel}</span>
                <span className="mt-1 block text-paper">{s.output}</span>
              </p>
            </li>
          ))}
          <li className="hidden flex-col justify-between bg-signal p-8 text-ink lg:flex">
            <Isotype size={40} className="text-ink [&_rect:last-child]:fill-paper" />
            <p className="text-2xl font-semibold leading-tight tracking-tight">{t.footer.tagline}</p>
          </li>
        </ol>
      </div>
    </section>
  );
}

export function AboutSection({ t }: { t: Dictionary }) {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="wrap">
        <div id="about-title">
          <SectionHeader index="04" eyebrow={t.about.eyebrow} title={t.about.title} />
        </div>
        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4 lg:col-start-4" data-reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-ink text-paper">
              <div aria-hidden="true" className="grid-lines absolute inset-0 text-paper" />
              <div className="absolute inset-0 flex flex-col justify-between p-7">
                <Isotype size={44} />
                <div>
                  <p className="text-[2.6rem] font-semibold leading-[0.95] tracking-[-0.04em]">
                    Mariano
                    <br />
                    Mignelli
                  </p>
                  <p className="label mt-4 text-mute-400">{t.about.founderRole}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 space-y-5 text-lg text-ink-700" data-reveal>
            {t.about.paragraphs.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        </div>
        <div className="mt-20 lg:grid lg:grid-cols-12 lg:gap-8">
          <p className="label text-mute-600 lg:col-span-3" data-reveal>{t.about.principlesTitle}</p>
          <ul className="mt-6 grid gap-px overflow-hidden rounded-xl bg-line ring-1 ring-line sm:grid-cols-2 lg:col-span-9 lg:mt-0">
            {t.about.principles.map((p, i) => (
              <li key={p.title} className="bg-paper p-6 md:p-8" data-reveal style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}>
                <span className="font-mono text-xs text-signal-deep">/{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 text-xl tracking-tight">{p.title}</h3>
                <p className="mt-2 text-ink-700">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function CtaBand({ lang, t }: { lang: Locale; t: Dictionary }) {
  return (
    <section className="wrap pb-24" aria-label={t.cta.title}>
      <div className="relative overflow-hidden rounded-2xl bg-signal p-8 md:p-14" data-reveal>
        <div aria-hidden="true" className="absolute -right-10 -bottom-16 text-ink/10">
          <Isotype size={320} className="[&_rect:last-child]:fill-transparent" />
        </div>
        <div className="relative max-w-2xl">
          <h2 className="h-section text-ink">{t.cta.title}</h2>
          <p className="mt-5 text-lg text-ink/80">{t.cta.text}</p>
          <Link href={`/${lang}/contact`} className="btn btn-primary mt-8 hover:!bg-paper">
            {t.cta.button}
            <ArrowRight size={18} className="arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
