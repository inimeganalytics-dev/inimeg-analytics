"use client";
import { useMemo, useState, type ReactNode } from "react";
import { typologies, type Typology } from "@/content/projects";

/**
 * Filtro por tipología. Las tarjetas se renderizan en el servidor (SVG incluido)
 * y llegan como children; acá solo se decide cuáles mostrar.
 */
export function ProjectsGrid({ items }: { items: { slug: string; typology: Typology; node: ReactNode }[] }) {
  const [filter, setFilter] = useState<Typology | "todas">("todas");
  const counts = useMemo(() => {
    const c: Record<string, number> = { todas: items.length };
    for (const i of items) c[i.typology] = (c[i.typology] ?? 0) + 1;
    return c;
  }, [items]);
  const visible = items.filter((i) => filter === "todas" || i.typology === filter);
  const options = [{ value: "todas" as const, label: "Todas" }, ...typologies.filter((t) => counts[t.value])];

  return (
    <>
      <div className="flex flex-col justify-between gap-6 border-b border-line pb-6 md:flex-row md:items-center">
        <div role="group" aria-label="Filtrar por tipología" className="-mx-1 flex flex-wrap gap-2">
          {options.map((o) => {
            const active = filter === o.value;
            return (
              <button
                key={o.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(o.value)}
                className={`mx-1 inline-flex min-h-[40px] items-center gap-2 border px-4 text-sm transition-colors ${
                  active ? "border-ink bg-ink text-paper" : "border-line-strong text-ink-2 hover:border-ink hover:text-ink"
                }`}
              >
                {o.label}
                <span className={`font-mono text-[0.68rem] ${active ? "text-paper/60" : "text-stone"}`}>{counts[o.value]}</span>
              </button>
            );
          })}
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-stone" aria-live="polite">
          {visible.length} {visible.length === 1 ? "obra" : "obras"}
        </p>
      </div>
      <ul className="mt-12 grid gap-x-8 gap-y-16 md:grid-cols-2">
        {visible.map((i, n) => (
          <li key={i.slug} className={n % 2 === 1 ? "md:mt-24" : ""}>
            {i.node}
          </li>
        ))}
      </ul>
    </>
  );
}
