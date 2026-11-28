import Link from "next/link";
import { Render } from "@/components/Render";
import { Reveal } from "@/components/Reveal";
import { ProjectCard } from "@/components/ProjectCard";
import { CtaBand } from "@/components/CtaBand";
import { site } from "@/content/site";
import { services } from "@/content/services";
import { formatArea, getProject, projects } from "@/content/projects";

const pillars = [
  { n: "A", title: "Proyectar", text: "Arquitectura con criterio constructivo y económico desde el primer croquis." },
  { n: "B", title: "Calcular", text: "Ingeniería integrada al diseño: estructuras más livianas, plantas más libres." },
  { n: "C", title: "Construir", text: "Dirección de obra con reportes semanales y un único responsable." },
];

const method = [
  { n: "01", title: "Diagnóstico", text: "Escuchamos, relevamos y definimos objetivos, presupuesto y plazos." },
  { n: "02", title: "Concepto", text: "Alternativas comparadas con números reales, no solo con imágenes." },
  { n: "03", title: "Proyecto", text: "Modelo BIM coordinado entre arquitectura, estructura e instalaciones." },
  { n: "04", title: "Obra", text: "Dirección técnica, control de costos y entrega documentada." },
];

export default function HomePage() {
  const hero = getProject("edificio-lumen-840")!;
  const featured = projects.filter((p) => p.featured && p.slug !== hero.slug);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden pt-[calc(var(--ribbon-h)+var(--header-h))]">
        <div className="container-x grid gap-10 pb-14 pt-10 md:pt-16 lg:grid-cols-12 lg:gap-6 lg:pb-20">
          <div className="flex flex-col lg:col-span-6 lg:pr-6">
            <p className="eyebrow flex items-center gap-3">
              <span className="inline-block h-px w-10 bg-ink" aria-hidden />
              Arquitectura e ingeniería · Buenos Aires — Montevideo
            </p>
            <h1 className="display mt-8 text-[clamp(3.2rem,8.4vw,8rem)]">
              Edificios que <em className="text-oxide">se construyen</em> como se dibujan.
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink-2 md:text-xl">
              Proyecto, estructura y dirección de obra bajo un mismo equipo. Diseñamos con el presupuesto, la normativa y el
              plazo resueltos dentro del proyecto.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/contacto" className="btn btn-solid">
                Iniciar un proyecto <span aria-hidden>→</span>
              </Link>
              <Link href="/proyectos" className="btn btn-ghost">
                Ver obras
              </Link>
            </div>
            <dl className="mt-auto hidden grid-cols-2 gap-x-8 gap-y-3 border-t border-line pt-6 font-mono text-[0.72rem] uppercase tracking-[0.1em] text-stone lg:mt-16 lg:grid">
              {site.offices.map((o) => (
                <div key={o.city} className="flex justify-between gap-4">
                  <dt className="text-ink">{o.city}</dt>
                  <dd>{o.coords}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative lg:col-span-6">
            <Link href={`/proyectos/${hero.slug}`} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden bg-paper-2 sm:aspect-[4/3] lg:aspect-[5/6]">
                <Render
                  kind={hero.render}
                  palette={hero.palette}
                  seed={hero.slug}
                  title={`Render ilustrativo de ${hero.name}`}
                  label={hero.name.toUpperCase()}
                  className="render-zoom absolute inset-0 h-full w-full"
                  animate
                  annotate="none"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-ink/70 to-transparent p-5 pt-20 text-paper md:p-7">
                  <div>
                    <p className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-paper/70">Obra destacada · {hero.year}</p>
                    <p className="mt-2 text-2xl font-medium tracking-tight md:text-3xl">{hero.name}</p>
                    <p className="mt-1 text-sm text-paper/75">
                      {hero.location} · {formatArea(hero.area)}
                    </p>
                  </div>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-paper/60 transition-colors group-hover:bg-paper group-hover:text-ink" aria-hidden>
                    →
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* cifras */}
        <div className="border-y border-line">
          <dl className="container-x grid grid-cols-2 md:grid-cols-4">
            {site.stats.map((s, i) => (
              <Reveal
                key={s.label}
                delay={i * 80}
                className={`py-8 md:py-10 ${i % 2 === 1 ? "pl-6 md:pl-8" : ""} ${i > 0 ? "md:border-l md:border-line md:pl-8" : ""} ${i % 2 === 1 ? "border-l border-line" : ""} ${i >= 2 ? "border-t border-line md:border-t-0" : ""}`}
              >
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="display block text-5xl md:text-6xl">{s.value}</span>
                  <span className="mt-2 block text-sm text-stone">{s.label}</span>
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* MANIFIESTO */}
      <section className="container-x grid gap-12 py-24 md:grid-cols-12 md:py-36">
        <Reveal className="md:col-span-4">
          <p className="eyebrow">El estudio</p>
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-stone">
            Fundado en {site.founded}. Arquitectos, ingenieros y directores de obra trabajando sobre un mismo modelo.
          </p>
        </Reveal>
        <div className="md:col-span-8">
          <Reveal as="h2" className="display text-[clamp(2.2rem,4.6vw,4.4rem)]">
            Un solo equipo para proyectar, calcular y construir. Menos interfaces, menos imprevistos, mejores edificios.
          </Reveal>
          <div className="mt-16 grid gap-10 sm:grid-cols-3">
            {pillars.map((p, i) => (
              <Reveal key={p.n} delay={i * 100} className="border-t border-ink pt-5">
                <span className="font-mono text-xs text-oxide">{p.n}</span>
                <h3 className="mt-3 text-xl font-medium">{p.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">{p.text}</p>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-14">
            <Link href="/estudio" className="link-underline text-[0.95rem] font-medium">
              Conocer el estudio →
            </Link>
          </Reveal>
        </div>
      </section>

      {/* PROYECTOS */}
      <section className="border-t border-line bg-paper-2/60 py-24 md:py-32">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Reveal>
              <p className="eyebrow">Obras seleccionadas</p>
              <h2 className="display mt-5 text-[clamp(2.4rem,5vw,4.6rem)]">Proyectos</h2>
            </Reveal>
            <Reveal>
              <Link href="/proyectos" className="btn btn-ghost">
                Ver las {projects.length} obras <span aria-hidden>→</span>
              </Link>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-x-8 gap-y-16 md:grid-cols-12">
            {featured.map((p, i) => (
              <Reveal
                key={p.slug}
                delay={(i % 2) * 120}
                className={i === 0 ? "md:col-span-7" : i === 1 ? "md:col-span-5 md:mt-40" : "md:col-span-6 md:col-start-4"}
              >
                <ProjectCard project={p} index={i} size={i === 0 ? "lg" : "md"} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICIOS */}
      <section className="bg-ink py-24 text-paper md:py-32" aria-labelledby="servicios-title">
        <div className="container-x">
          <div className="grid gap-8 md:grid-cols-12">
            <Reveal className="md:col-span-5">
              <p className="eyebrow text-paper/50">Servicios</p>
              <h2 id="servicios-title" className="display mt-5 text-[clamp(2.4rem,5vw,4.6rem)]">
                Del terreno a la llave.
              </h2>
            </Reveal>
            <Reveal className="self-end md:col-span-5 md:col-start-8" delay={100}>
              <p className="text-lg leading-relaxed text-paper/70">
                Seis disciplinas que se contratan por separado o como un servicio integral, con un único responsable.
              </p>
            </Reveal>
          </div>
          <ul className="mt-16 border-t border-paper/15">
            {services.map((s) => (
              <li key={s.slug} className="border-b border-paper/15">
                <Link href={`/servicios/${s.slug}`} className="group grid items-baseline gap-2 py-7 md:grid-cols-12 md:gap-6 md:py-9">
                  <span className="font-mono text-xs text-paper/40 md:col-span-1">{s.number}</span>
                  <span className="display text-3xl transition-colors group-hover:text-oxide-soft md:col-span-5 md:text-[2.6rem]">
                    {s.title}
                  </span>
                  <span className="text-[0.95rem] leading-relaxed text-paper/60 md:col-span-5">{s.short}</span>
                  <span className="hidden justify-self-end text-xl text-paper/40 transition-transform group-hover:translate-x-1 group-hover:text-paper md:col-span-1 md:block" aria-hidden>
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* MÉTODO */}
      <section className="container-x py-24 md:py-32">
        <Reveal>
          <p className="eyebrow">Método</p>
          <h2 className="display mt-5 max-w-3xl text-[clamp(2.4rem,5vw,4.6rem)]">Cuatro etapas, decisiones con datos.</h2>
        </Reveal>
        <ol className="mt-16 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {method.map((m, i) => (
            <Reveal as="li" key={m.n} delay={i * 90} className="bg-paper p-6 md:p-8">
              <span className="font-mono text-xs text-oxide">{m.n}</span>
              <h3 className="mt-10 text-2xl font-medium tracking-tight">{m.title}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">{m.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* TESTIMONIO (ficticio) */}
      <section className="border-t border-line">
        <div className="container-x grid gap-10 py-24 md:grid-cols-12 md:py-32">
          <Reveal className="md:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden bg-paper-2">
              {(() => {
                const p = getProject("sede-ombu")!;
                return <Render kind={p.render} palette={p.palette} seed={p.slug} view="detail" title={`Detalle ilustrativo de ${p.name}`} className="absolute inset-0 h-full w-full" />;
              })()}
            </div>
          </Reveal>
          <Reveal className="flex flex-col justify-center md:col-span-6 md:col-start-7" delay={120}>
            <p className="eyebrow">Testimonio ficticio · Sede Corporativa Ombú</p>
            <blockquote className="display mt-8 text-[clamp(1.9rem,3.4vw,3.1rem)] leading-[1.08]">
              “Teníamos tres oficinas y ninguna identidad. Halden nos entregó una sede, un plan de mudanza y un equipo que llegó
              a tiempo a cada reunión de obra.”
            </blockquote>
            <p className="mt-8 text-sm text-stone">Gerencia de operaciones · cliente ficticio con fines demostrativos</p>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
