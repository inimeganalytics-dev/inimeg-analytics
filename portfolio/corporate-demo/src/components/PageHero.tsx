import Link from "next/link";
import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  lead,
  crumbs,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: string;
  crumbs?: { href: string; label: string }[];
  children?: ReactNode;
}) {
  return (
    <section className="border-b border-line pt-[calc(var(--ribbon-h)+var(--header-h)+56px)] pb-16 md:pb-24">
      <div className="container-x">
        {crumbs && (
          <nav aria-label="Ruta de navegación" className="mb-10">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-stone">
              <li>
                <Link href="/" className="hover:text-ink">
                  Inicio
                </Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={c.href} className="flex items-center gap-2">
                  <span aria-hidden>/</span>
                  {i === crumbs.length - 1 ? (
                    <span aria-current="page" className="text-ink">
                      {c.label}
                    </span>
                  ) : (
                    <Link href={c.href} className="hover:text-ink">
                      {c.label}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-8">
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="display mt-6 text-[clamp(2.8rem,7vw,6.5rem)]">{title}</h1>
          </div>
          {lead && (
            <p className="self-end text-lg leading-relaxed text-ink-2 md:col-span-4 md:text-xl">{lead}</p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
