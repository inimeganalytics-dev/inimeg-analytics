import Link from "next/link";
import { HaldenLogo } from "./Logo";
import { site } from "@/content/site";
import { services } from "@/content/services";

export function Footer() {
  return (
    <footer className="bg-ink text-paper">
      <div className="container-x grid gap-12 py-20 md:grid-cols-12">
        <div className="md:col-span-12 lg:col-span-4">
          <HaldenLogo light />
          <p className="display mt-10 max-w-md text-4xl leading-[1.05] text-paper md:text-5xl">
            Proyectamos edificios que se construyen bien.
          </p>
          <Link href="/contacto" className="btn btn-light mt-10">
            Conversemos sobre su proyecto <span aria-hidden>→</span>
          </Link>
        </div>
        <div className="md:col-span-3 lg:col-span-2 lg:col-start-6">
          <h2 className="eyebrow text-paper/50">Estudio</h2>
          <ul className="mt-5 space-y-3 text-sm text-paper/80">
            {site.nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="link-underline hover:text-paper">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-5 lg:col-span-3">
          <h2 className="eyebrow text-paper/50">Servicios</h2>
          <ul className="mt-5 space-y-3 text-sm text-paper/80">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/servicios/${s.slug}`} className="link-underline hover:text-paper">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-4 lg:col-span-3">
          <h2 className="eyebrow text-paper/50">Oficinas</h2>
          <ul className="mt-5 space-y-5 text-sm text-paper/80">
            {site.offices.map((o) => (
              <li key={o.city}>
                <p className="text-paper">{o.city}</p>
                <p>{o.area}</p>
              </li>
            ))}
            <li>
              <a href={`mailto:${site.email}`} className="link-underline break-all hover:text-paper">
                {site.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/10">
        <div className="container-x flex flex-col gap-3 py-6 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-paper/50 md:flex-row md:items-center md:justify-between">
          <p>Halden es una empresa ficticia · Sitio demostrativo, sin fines comerciales</p>
          <p>
            Diseño y desarrollo:{" "}
            <a href={site.studioUrl} className="text-paper underline decoration-oxide underline-offset-4 hover:text-oxide-soft">
              INIMEG ANALYTICS
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
