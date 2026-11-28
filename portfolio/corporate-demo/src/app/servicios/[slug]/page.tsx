import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Render } from "@/components/Render";
import { ProjectCard } from "@/components/ProjectCard";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { getService, services } from "@/content/services";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/servicios/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  return {
    title: s.title,
    description: `${s.lead} Servicio de Halden (empresa ficticia, sitio demostrativo).`,
    alternates: { canonical: `/servicios/${s.slug}` },
    openGraph: { title: `${s.title} · Halden`, description: s.short, url: `/servicios/${s.slug}` },
  };
}

export default async function ServicePage({ params }: PageProps<"/servicios/[slug]">) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();

  const related = projects.filter((p) => p.services.includes(s.slug)).slice(0, 3);
  const pal = projects.find((p) => p.render === s.render)?.palette ?? projects[0].palette;
  const idx = services.findIndex((x) => x.slug === s.slug);
  const next = services[(idx + 1) % services.length];

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: s.title,
        description: s.lead,
        serviceType: s.title,
        areaServed: ["AR", "UY"],
        provider: { "@type": "ProfessionalService", name: site.legalName, url: site.url },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: site.url },
          { "@type": "ListItem", position: 2, name: "Servicios", item: `${site.url}/servicios` },
          { "@type": "ListItem", position: 3, name: s.title, item: `${site.url}/servicios/${s.slug}` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: s.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  return (
    <>
      <JsonLd data={ld} />
      <PageHero
        eyebrow={`Servicio ${s.number} / 0${services.length}`}
        title={s.title}
        lead={s.lead}
        crumbs={[
          { href: "/servicios", label: "Servicios" },
          { href: `/servicios/${s.slug}`, label: s.title },
        ]}
      />

      <section className="container-x grid gap-12 py-16 md:grid-cols-12 md:py-24">
        <Reveal className="relative aspect-[4/3] overflow-hidden bg-paper-2 md:col-span-7">
          <Render kind={s.render} palette={pal} seed={s.slug} title={`Ilustración del servicio ${s.title}`} label={s.title.toUpperCase()} className="absolute inset-0 h-full w-full" />
        </Reveal>
        <div className="space-y-6 text-lg leading-relaxed text-ink-2 md:col-span-5">
          {s.body.map((b) => (
            <Reveal as="p" key={b.slice(0, 20)}>
              {b}
            </Reveal>
          ))}
          <Reveal className="border-t border-line pt-6">
            <h2 className="eyebrow">Para quién</h2>
            <ul className="mt-4 space-y-2 text-base text-ink">
              {s.forWhom.map((f) => (
                <li key={f} className="flex gap-3">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-oxide" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-line bg-paper-2/60">
        <div className="container-x grid gap-12 py-20 md:grid-cols-12 md:py-28">
          <Reveal className="md:col-span-4">
            <p className="eyebrow">Alcance</p>
            <h2 className="display mt-5 text-5xl">Qué incluye</h2>
          </Reveal>
          <ul className="grid gap-px bg-line sm:grid-cols-2 md:col-span-8">
            {s.scope.map((sc, i) => (
              <Reveal as="li" key={sc} delay={(i % 2) * 80} className="flex gap-4 bg-paper p-6">
                <span className="font-mono text-xs text-oxide">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[1.02rem]">{sc}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x py-20 md:py-28">
        <Reveal>
          <p className="eyebrow">Etapas</p>
          <h2 className="display mt-5 text-5xl md:text-6xl">Cómo lo hacemos</h2>
        </Reveal>
        <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
          <span className="absolute left-0 right-0 top-[7px] hidden h-px bg-line-strong md:block" aria-hidden />
          {s.phases.map((ph, i) => (
            <Reveal as="li" key={ph.title} delay={i * 90} className="relative">
              <span className="relative z-10 block h-[15px] w-[15px] border border-ink bg-paper" aria-hidden />
              <p className="mt-6 font-mono text-xs text-stone">Etapa {i + 1}</p>
              <h3 className="mt-2 text-2xl font-medium tracking-tight">{ph.title}</h3>
              <p className="mt-3 leading-relaxed text-ink-2">{ph.text}</p>
            </Reveal>
          ))}
        </ol>
        <Reveal className="mt-16 border-t border-line pt-8">
          <h3 className="eyebrow">Entregables</h3>
          <ul className="mt-5 flex flex-wrap gap-3">
            {s.deliverables.map((d) => (
              <li key={d} className="border border-ink px-4 py-2 text-sm">{d}</li>
            ))}
          </ul>
        </Reveal>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line py-20 md:py-28">
          <div className="container-x">
            <Reveal className="flex items-end justify-between gap-6">
              <h2 className="display text-4xl md:text-5xl">Obras con este servicio</h2>
              <Link href="/proyectos" className="link-underline hidden text-sm font-medium sm:inline">Todas las obras →</Link>
            </Reveal>
            <div className="mt-12 grid gap-10 md:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.slug} delay={i * 100}>
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-line">
        <div className="container-x grid gap-12 py-20 md:grid-cols-12 md:py-28">
          <Reveal className="md:col-span-4">
            <p className="eyebrow">Preguntas frecuentes</p>
          </Reveal>
          <div className="md:col-span-8">
            {s.faqs.map((f) => (
              <details key={f.q} className="group border-t border-line py-6 last:border-b">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-xl font-medium [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-2xl font-light transition-transform group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="mt-4 max-w-2xl leading-relaxed text-ink-2">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <Link href={`/servicios/${next.slug}`} className="group container-x flex items-center justify-between gap-6 py-12">
          <span>
            <span className="eyebrow">Siguiente servicio</span>
            <span className="display mt-3 block text-4xl transition-colors group-hover:text-oxide md:text-5xl">{next.title}</span>
          </span>
          <span className="text-3xl transition-transform group-hover:translate-x-2" aria-hidden>→</span>
        </Link>
      </section>

      <CtaBand title={`Hablemos de su proyecto de ${s.title.toLowerCase()}.`} />
    </>
  );
}
