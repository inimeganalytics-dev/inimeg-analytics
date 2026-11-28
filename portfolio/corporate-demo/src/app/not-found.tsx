import Link from "next/link";
import { Render } from "@/components/Render";
import { projects } from "@/content/projects";

export default function NotFound() {
  const p = projects[3];
  return (
    <section className="pt-[calc(var(--ribbon-h)+var(--header-h))]">
      <div className="container-x grid gap-12 py-20 md:grid-cols-12 md:py-28">
        <div className="md:col-span-6">
          <p className="eyebrow">Error 404 · Plano no encontrado</p>
          <h1 className="display mt-6 text-[clamp(3rem,8vw,7rem)]">
            Esta página <em className="text-oxide">no figura</em> en el proyecto.
          </h1>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-ink-2">
            Puede que el enlace esté desactualizado o que la página se haya movido. Le sugerimos volver a un punto conocido.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/" className="btn btn-solid">Volver al inicio <span aria-hidden>→</span></Link>
            <Link href="/proyectos" className="btn btn-ghost">Ver proyectos</Link>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden bg-paper-2 md:col-span-6">
          <Render kind={p.render} palette={p.palette} seed="404" view="plan" title="Planta ilustrativa" className="absolute inset-0 h-full w-full" />
          <span className="display absolute bottom-4 right-6 text-[7rem] leading-none text-ink/10" aria-hidden>404</span>
        </div>
      </div>
    </section>
  );
}
