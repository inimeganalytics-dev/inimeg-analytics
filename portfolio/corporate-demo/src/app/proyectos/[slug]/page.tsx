import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Render } from "@/components/Render";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { formatArea, getProject, projects, typologyLabel } from "@/content/projects";
import { getService } from "@/content/services";
import { site } from "@/content/site";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/proyectos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.summary} ${p.location}, ${p.year}. Obra ficticia del portfolio demostrativo de Halden.`,
    alternates: { canonical: `/proyectos/${p.slug}` },
    openGraph: { title: `${p.name} · Halden`, description: p.summary, url: `/proyectos/${p.slug}` },
  };
}

export default async function ProjectPage({ params }: PageProps<"/proyectos/[slug]">) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const idx = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(idx + 1) % projects.length];
  const ficha = [
    { label: "Ubicación", value: p.location },
    { label: "Año", value: String(p.year) },
    { label: "Estado", value: p.status },
    { label: "Superficie", value: formatArea(p.area) },
    { label: "Tipología", value: typologyLabel(p.typology) },
    { label: "Comitente", value: p.client },
  ];

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        name: p.name,
        description: p.summary,
        dateCreated: String(p.year),
        locationCreated: { "@type": "Place", name: p.location },
        creator: { "@type": "ProfessionalService", name: site.legalName, url: site.url },
        disambiguatingDescription: "Obra ficticia con fines demostrativos.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: site.url },
          { "@type": "ListItem", position: 2, name: "Proyectos", item: `${site.url}/proyectos` },
          { "@type": "ListItem", position: 3, name: p.name, item: `${site.url}/proyectos/${p.slug}` },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={ld} />
      <PageHero
        eyebrow={`${typologyLabel(p.typology)} · ${p.location} · ${p.year}`}
        title={p.name}
        lead={p.summary}
        crumbs={[
          { href: "/proyectos", label: "Proyectos" },
          { href: `/proyectos/${p.slug}`, label: p.name },
        ]}
      />

      <section className="container-x pt-10 md:pt-16">
        <Reveal className="relative aspect-[4/3] overflow-hidden bg-paper-2 md:aspect-[16/9]">
          <Render kind={p.render} palette={p.palette} seed={p.slug} title={`Render ilustrativo de ${p.name}, vista axonométrica`} label={p.name.toUpperCase()} className="absolute inset-0 h-full w-full" animate />
        </Reveal>
        <p className="mt-3 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-stone">Imagen generada por código · obra ficticia</p>
      </section>

      <section className="container-x grid gap-14 py-20 md:grid-cols-12 md:py-28">
        <Reveal as="aside" className="md:col-span-4" aria-label="Ficha técnica">
          <h2 className="eyebrow">Ficha técnica</h2>
          <dl className="mt-6 border-t border-ink">
            {ficha.map((f) => (
              <div key={f.label} className="grid grid-cols-[7rem_1fr] gap-4 border-b border-line py-3.5 text-[0.95rem]">
                <dt className="text-stone">{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
            <div className="grid grid-cols-[7rem_1fr] gap-4 border-b border-line py-3.5 text-[0.95rem]">
              <dt className="text-stone">Servicios</dt>
              <dd>
                <ul className="space-y-1">
                  {p.services.map((sl) => {
                    const s = getService(sl);
                    return s ? (
                      <li key={sl}>
                        <Link href={`/servicios/${sl}`} className="link-underline">
                          {s.title}
                        </Link>
                      </li>
                    ) : null;
                  })}
                </ul>
              </dd>
            </div>
          </dl>
        </Reveal>

        <div className="md:col-span-7 md:col-start-6">
          <Reveal>
            <h2 className="eyebrow">El desafío</h2>
            <p className="display mt-6 text-[clamp(1.9rem,3.2vw,2.9rem)] leading-[1.1]">{p.challenge}</p>
          </Reveal>
          <Reveal className="mt-14">
            <h2 className="eyebrow">La respuesta</h2>
            <ol className="mt-6 space-y-6">
              {p.response.map((r, i) => (
                <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-4 text-lg leading-relaxed text-ink-2">
                  <span className="pt-1 font-mono text-xs text-oxide">{String(i + 1).padStart(2, "0")}</span>
                  {r}
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="container-x grid gap-6 pb-20 md:grid-cols-12 md:pb-28">
        <Reveal className="md:col-span-7">
          <figure>
            <div className="relative aspect-[3/2] overflow-hidden bg-paper-2">
              <Render kind={p.render} palette={p.palette} seed={p.slug} view="plan" title={`Planta tipo ilustrativa de ${p.name}`} className="absolute inset-0 h-full w-full" />
            </div>
            <figcaption className="mt-3 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-stone">Planta tipo</figcaption>
          </figure>
        </Reveal>
        <Reveal className="md:col-span-5" delay={100}>
          <figure>
            <div className="relative aspect-[3/2] overflow-hidden bg-paper-2 md:aspect-[4/5]">
              <Render kind={p.render} palette={p.palette} seed={p.slug} view="detail" title={`Detalle ilustrativo de ${p.name}`} className="absolute inset-0 h-full w-full" />
            </div>
            <figcaption className="mt-3 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-stone">Detalle de fachada</figcaption>
          </figure>
        </Reveal>
        <Reveal className="md:col-span-12">
          <figure>
            <div className="relative aspect-[3/2] overflow-hidden bg-paper-2 md:aspect-[16/9]">
              <Render kind={p.render} palette={p.palette} seed={p.slug} view="elevation" title={`Vista frontal ilustrativa de ${p.name}`} label="VISTA FRONTAL" className="absolute inset-0 h-full w-full" />
            </div>
            <figcaption className="mt-3 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-stone">Vista frontal</figcaption>
          </figure>
        </Reveal>
      </section>

      <section className="border-y border-line bg-paper-2/60">
        <dl className="container-x grid grid-cols-2 md:grid-cols-4">
          {p.facts.map((f, i) => (
            <div key={f.label} className={`py-10 ${i % 2 === 1 ? "border-l border-line pl-6" : ""} ${i > 1 ? "border-t border-line md:border-t-0" : ""} ${i === 2 ? "md:border-l md:pl-6" : ""}`}>
              <dt className="eyebrow">{f.label}</dt>
              <dd className="display mt-3 text-3xl md:text-4xl">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <Link href={`/proyectos/${next.slug}`} className="group container-x flex items-center justify-between gap-6 py-12">
          <span>
            <span className="eyebrow">Siguiente obra</span>
            <span className="display mt-3 block text-4xl transition-colors group-hover:text-oxide md:text-6xl">{next.name}</span>
          </span>
          <span className="text-3xl transition-transform group-hover:translate-x-2" aria-hidden>→</span>
        </Link>
      </section>

      <CtaBand title="¿Un proyecto con desafíos parecidos?" />
    </>
  );
}
