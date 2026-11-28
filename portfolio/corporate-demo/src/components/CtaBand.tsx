import Link from "next/link";
import { Reveal } from "./Reveal";

export function CtaBand({ title = "¿Tiene un terreno, un edificio o una idea?", text = "Cuéntenos en qué etapa está. Le respondemos en 48 horas hábiles con próximos pasos concretos." }: { title?: string; text?: string }) {
  return (
    <section className="grid-bg border-t border-line">
      <div className="container-x grid gap-10 py-24 md:grid-cols-12 md:py-32">
        <Reveal className="md:col-span-8">
          <p className="eyebrow">Nuevo proyecto</p>
          <h2 className="display mt-6 text-[clamp(2.4rem,5.5vw,5rem)]">{title}</h2>
        </Reveal>
        <Reveal className="flex flex-col justify-end gap-8 md:col-span-4" delay={120}>
          <p className="text-lg leading-relaxed text-ink-2">{text}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/contacto" className="btn btn-solid">
              Solicitar una reunión <span aria-hidden>→</span>
            </Link>
            <Link href="/proyectos" className="btn btn-ghost">
              Ver proyectos
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
