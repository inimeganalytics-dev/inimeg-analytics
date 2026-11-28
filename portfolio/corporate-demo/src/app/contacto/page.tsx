import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/ContactForm";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Solicite una reunión con Halden (estudio ficticio). Formulario comercial para proyectos de arquitectura, ingeniería y dirección de obra. Sitio demostrativo de INIMEG ANALYTICS.",
  alternates: { canonical: "/contacto" },
};

export default function ContactoPage() {
  return (
    <>
      <PageHero
        eyebrow="Contacto"
        title={
          <>
            Empecemos por <em className="text-oxide">una conversación.</em>
          </>
        }
        lead="Cuéntenos en qué etapa está su proyecto. Un socio del estudio le responde en 48 horas hábiles con próximos pasos concretos."
        crumbs={[{ href: "/contacto", label: "Contacto" }]}
      />
      <section className="container-x grid gap-16 py-16 md:grid-cols-12 md:py-24">
        <div className="relative md:col-span-7">
          <ContactForm />
        </div>
        <aside className="space-y-12 md:col-span-4 md:col-start-9">
          <div>
            <h2 className="eyebrow">Escríbanos</h2>
            <a href={`mailto:${site.email}`} className="link-underline mt-4 inline-block break-all text-2xl">
              {site.email}
            </a>
            <p className="mt-2 text-sm text-stone">Dominio .example: dirección ficticia de demostración.</p>
          </div>
          {site.offices.map((o) => (
            <div key={o.city} className="border-t border-line pt-6">
              <h2 className="display text-3xl">{o.city}</h2>
              <p className="mt-3 text-ink-2">{o.area}</p>
              <p className="text-ink-2">{o.address}</p>
              <p className="mt-2 text-sm text-stone">{o.hours}</p>
            </div>
          ))}
          <div className="border-t border-line pt-6">
            <h2 className="eyebrow">Qué pasa después</h2>
            <ol className="mt-4 space-y-3 text-[0.95rem] text-ink-2">
              <li className="flex gap-3"><span className="font-mono text-xs text-oxide">01</span>Revisamos su consulta y le escribimos.</li>
              <li className="flex gap-3"><span className="font-mono text-xs text-oxide">02</span>Reunión inicial de 45 minutos, sin costo.</li>
              <li className="flex gap-3"><span className="font-mono text-xs text-oxide">03</span>Propuesta de alcance, etapas y honorarios.</li>
            </ol>
          </div>
        </aside>
      </section>
    </>
  );
}
