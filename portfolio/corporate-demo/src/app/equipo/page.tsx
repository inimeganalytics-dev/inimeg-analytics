import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { Avatar } from "@/components/Avatar";
import { CtaBand } from "@/components/CtaBand";
import { initials, team } from "@/content/team";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Equipo",
  description: "Socios y líderes de área de Halden, estudio ficticio de arquitectura e ingeniería. Personas ficticias con avatares abstractos (sitio demostrativo).",
  alternates: { canonical: "/equipo" },
};

const disciplines = ["Arquitectura", "Ingeniería", "Gestión", "Interiorismo", "Sustentabilidad"] as const;

export default function EquipoPage() {
  const partners = team.filter((m) => m.partner);
  const leads = team.filter((m) => !m.partner);
  return (
    <>
      <PageHero
        eyebrow="Equipo"
        title={
          <>
            Personas que <em className="text-oxide">firman</em> lo que proyectan.
          </>
        }
        lead={`${site.stats[3].value} profesionales en Buenos Aires y Montevideo. Cada proyecto tiene un socio responsable y un equipo estable de principio a fin.`}
        crumbs={[{ href: "/equipo", label: "Equipo" }]}
      >
        <p className="mt-10 max-w-xl border-l-2 border-oxide pl-4 text-sm text-stone">
          Personas ficticias. Los retratos se reemplazan por composiciones abstractas generadas por código.
        </p>
      </PageHero>

      <section className="container-x py-20 md:py-28">
        <Reveal>
          <h2 className="eyebrow">Socios</h2>
        </Reveal>
        <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {partners.map((m, i) => (
            <Reveal as="article" key={m.name} delay={i * 100}>
              <Avatar name={m.name} initials={initials(m.name)} className="aspect-[5/6] w-full" />
              <div className="mt-5 border-t border-ink pt-4">
                <h3 className="display text-3xl">{m.name}</h3>
                <p className="mt-1 text-sm text-oxide">{m.role}</p>
                <p className="mt-4 leading-relaxed text-ink-2">{m.bio}</p>
                <p className="mt-4 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-stone">
                  {m.discipline} · {m.office}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-paper-2/60 py-20 md:py-28">
        <div className="container-x">
          <Reveal>
            <h2 className="eyebrow">Líderes de área</h2>
          </Reveal>
          <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-5">
            {leads.map((m, i) => (
              <Reveal as="article" key={m.name} delay={(i % 5) * 70}>
                <Avatar name={m.name} initials={initials(m.name)} className="aspect-[5/6] w-full" />
                <h3 className="mt-4 text-lg font-medium">{m.name}</h3>
                <p className="text-sm text-stone">{m.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-2">{m.bio}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x grid gap-12 py-20 md:grid-cols-12 md:py-28">
        <Reveal className="md:col-span-5">
          <p className="eyebrow">Disciplinas</p>
          <h2 className="display mt-5 text-5xl">Un equipo, cinco miradas.</h2>
        </Reveal>
        <ul className="md:col-span-6 md:col-start-7">
          {disciplines.map((d) => {
            const n = team.filter((m) => m.discipline === d).length;
            return (
              <li key={d} className="flex items-baseline justify-between border-t border-line py-5 last:border-b">
                <span className="text-xl">{d}</span>
                <span className="font-mono text-xs text-stone">{n} {n === 1 ? "líder" : "líderes"}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="bg-ink text-paper">
        <div className="container-x flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-center">
          <div>
            <p className="eyebrow text-paper/50">Trabajá con nosotros</p>
            <p className="display mt-4 max-w-2xl text-4xl">Buscamos arquitectos e ingenieros que disfruten del detalle.</p>
          </div>
          <Link href="/contacto" className="btn btn-light">Enviar perfil <span aria-hidden>→</span></Link>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
