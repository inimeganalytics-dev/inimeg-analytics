import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Render } from "@/components/Render";
import { CtaBand } from "@/components/CtaBand";
import { site } from "@/content/site";
import { getProject } from "@/content/projects";

export const metadata: Metadata = {
  title: "Estudio",
  description: "Halden es un estudio ficticio de arquitectura e ingeniería con sedes en Buenos Aires y Montevideo. Conozca su forma de trabajo, principios y trayectoria (contenido demostrativo).",
  alternates: { canonical: "/estudio" },
};

const timeline = [
  { year: "2011", text: "Inés Halden y Bruno Taddei abren el estudio en Buenos Aires con un encargo de vivienda colectiva." },
  { year: "2014", text: "Se incorpora el área de ingeniería estructural como disciplina propia." },
  { year: "2017", text: "Primer proyecto industrial de gran escala: 18.000 m² de naves logísticas." },
  { year: "2019", text: "Apertura de la oficina de Montevideo, dirigida por Camila Ferreyra." },
  { year: "2022", text: "Todo el estudio trabaja sobre modelos BIM federados entre ambas sedes." },
  { year: "2025", text: "Se suma la consultoría en sustentabilidad y modelado energético." },
];

const principles = [
  { title: "Precisión antes que gesto", text: "Una buena idea se demuestra en el detalle constructivo, no en el render." },
  { title: "Números a la vista", text: "Cada alternativa de proyecto se presenta con costo, superficie y plazo estimados." },
  { title: "Un interlocutor", text: "El cliente habla con una persona responsable de principio a fin." },
  { title: "Edificios que duran", text: "Materiales nobles, bajo mantenimiento y flexibilidad para usos futuros." },
];

export default function EstudioPage() {
  const p = getProject("centro-cultural-muelle")!;
  return (
    <>
      <PageHero
        eyebrow="Estudio"
        title={
          <>
            Arquitectura con <em className="text-oxide">oficio</em> de ingeniería.
          </>
        }
        lead="Somos un equipo de arquitectos, ingenieros y directores de obra que trabaja sobre un mismo modelo y con un mismo objetivo: que lo proyectado se construya bien."
        crumbs={[{ href: "/estudio", label: "Estudio" }]}
      />

      <section className="container-x py-16 md:py-24">
        <Reveal className="relative aspect-[16/9] overflow-hidden bg-paper-2 md:aspect-[21/9]">
          <Render kind={p.render} palette={p.palette} seed={p.slug} title={`Render ilustrativo de ${p.name}`} label="HALDEN · ESTUDIO" className="absolute inset-0 h-full w-full" />
        </Reveal>
      </section>

      <section className="container-x grid gap-12 pb-24 md:grid-cols-12 md:pb-32">
        <Reveal className="md:col-span-4">
          <p className="eyebrow">Cómo trabajamos</p>
        </Reveal>
        <div className="space-y-8 text-lg leading-relaxed text-ink-2 md:col-span-7 md:col-start-6 md:text-xl">
          <Reveal as="p">
            Halden nació de una convicción simple: los mejores edificios aparecen cuando arquitectura e ingeniería se sientan a
            la misma mesa desde el primer día. Por eso no tercerizamos la estructura ni la dirección de obra.
          </Reveal>
          <Reveal as="p">
            Hoy somos {site.stats[3].value} profesionales en dos oficinas, trabajando para desarrolladores, empresas e
            instituciones en Argentina y Uruguay. Proyectamos desde viviendas de 400 m² hasta torres de oficinas y centros
            logísticos de más de 20.000 m².
          </Reveal>
        </div>
      </section>

      <section className="bg-ink py-24 text-paper md:py-32">
        <div className="container-x">
          <Reveal>
            <p className="eyebrow text-paper/50">Principios</p>
            <h2 className="display mt-5 max-w-3xl text-[clamp(2.4rem,5vw,4.6rem)]">Lo que no negociamos.</h2>
          </Reveal>
          <div className="mt-16 grid gap-px bg-paper/15 sm:grid-cols-2">
            {principles.map((pr, i) => (
              <Reveal key={pr.title} delay={(i % 2) * 100} className="bg-ink p-8 md:p-12">
                <span className="font-mono text-xs text-oxide-soft">0{i + 1}</span>
                <h3 className="display mt-6 text-3xl md:text-4xl">{pr.title}</h3>
                <p className="mt-4 max-w-md leading-relaxed text-paper/65">{pr.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x grid gap-12 py-24 md:grid-cols-12 md:py-32">
        <Reveal className="md:col-span-4">
          <p className="eyebrow">Trayectoria</p>
          <h2 className="display mt-5 text-5xl">2011 — hoy</h2>
          <p className="mt-6 text-sm text-stone">Cronología ficticia, con fines demostrativos.</p>
        </Reveal>
        <ol className="md:col-span-7 md:col-start-6">
          {timeline.map((t, i) => (
            <Reveal as="li" key={t.year} delay={i * 60} className="grid grid-cols-[5rem_1fr] gap-6 border-t border-line py-6 md:grid-cols-[7rem_1fr]">
              <span className="display text-3xl">{t.year}</span>
              <span className="pt-1.5 leading-relaxed text-ink-2">{t.text}</span>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="border-t border-line">
        <div className="container-x grid gap-px bg-line py-px md:grid-cols-2">
          {site.offices.map((o) => (
            <Reveal key={o.city} className="bg-paper py-14 md:px-10">
              <p className="eyebrow">{o.country}</p>
              <h3 className="display mt-4 text-5xl">{o.city}</h3>
              <dl className="mt-8 space-y-2 text-ink-2">
                <div className="flex gap-3"><dt className="sr-only">Barrio</dt><dd>{o.area}</dd></div>
                <div className="flex gap-3"><dt className="sr-only">Dirección</dt><dd>{o.address}</dd></div>
                <div className="flex gap-3"><dt className="sr-only">Horario</dt><dd>{o.hours}</dd></div>
                <div className="flex gap-3 font-mono text-xs uppercase tracking-[0.1em] text-stone"><dt className="sr-only">Coordenadas</dt><dd>{o.coords}</dd></div>
              </dl>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x flex flex-col items-start justify-between gap-6 border-t border-line py-16 md:flex-row md:items-center">
        <p className="display text-3xl md:text-4xl">Conozca a las personas detrás de cada obra.</p>
        <Link href="/equipo" className="btn btn-ghost">Ver el equipo <span aria-hidden>→</span></Link>
      </section>

      <CtaBand />
    </>
  );
}
