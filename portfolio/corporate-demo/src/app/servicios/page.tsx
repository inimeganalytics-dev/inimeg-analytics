import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Render } from "@/components/Render";
import { CtaBand } from "@/components/CtaBand";
import { services } from "@/content/services";
import { projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Servicios",
  description: "Proyecto de arquitectura, ingeniería estructural, dirección de obra, interiorismo corporativo, planeamiento urbano y sustentabilidad. Servicios de Halden (empresa ficticia, demo).",
  alternates: { canonical: "/servicios" },
};

export default function ServiciosPage() {
  return (
    <>
      <PageHero
        eyebrow="Servicios"
        title={
          <>
            Seis disciplinas, <em className="text-oxide">un</em> responsable.
          </>
        }
        lead="Se contratan por separado o como servicio integral. En ambos casos trabajamos sobre un modelo coordinado y con un plan de etapas cerrado desde el inicio."
        crumbs={[{ href: "/servicios", label: "Servicios" }]}
      />
      <section className="container-x py-16 md:py-24">
        <div className="grid gap-x-8 gap-y-20 md:grid-cols-2">
          {services.map((s, i) => {
            const pal = projects.find((p) => p.render === s.render)?.palette ?? projects[0].palette;
            return (
              <Reveal key={s.slug} delay={(i % 2) * 120} className={i % 2 === 1 ? "md:mt-24" : ""}>
                <Link href={`/servicios/${s.slug}`} className="group block">
                  <div className="relative aspect-[3/2] overflow-hidden bg-paper-2">
                    <Render kind={s.render} palette={pal} seed={s.slug} view={i % 2 ? "elevation" : "axon"} title={`Ilustración del servicio ${s.title}`} label={s.title.toUpperCase()} className="render-zoom absolute inset-0 h-full w-full" annotate="minimal" />
                  </div>
                  <div className="mt-6 grid grid-cols-[3rem_1fr] gap-4 border-t border-line pt-5">
                    <span className="font-mono text-xs text-oxide">{s.number}</span>
                    <div>
                      <h2 className="display text-4xl transition-colors group-hover:text-oxide md:text-5xl">{s.title}</h2>
                      <p className="mt-4 max-w-md leading-relaxed text-ink-2">{s.short}</p>
                      <ul className="mt-6 flex flex-wrap gap-2">
                        {s.scope.slice(0, 3).map((sc) => (
                          <li key={sc} className="border border-line-strong px-3 py-1 text-xs text-ink-2">{sc}</li>
                        ))}
                      </ul>
                      <span className="link-underline mt-6 inline-block text-sm font-medium">Ver alcance y etapas →</span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>
      <CtaBand title="¿No sabe qué servicio necesita?" text="Es normal. Cuéntenos el problema y le proponemos el alcance adecuado, sin compromiso." />
    </>
  );
}
