"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import type { CatalogFilters } from "@/lib/data/store";

type Props = {
  filters: CatalogFilters;
  categories: { slug: string; name: string; count: number }[];
  colors: { name: string; hex: string }[];
  fixedCategory?: string;
  total: number;
  children: ReactNode;
};

const SORTS = [
  ["featured", "Destacados"],
  ["newest", "Novedades"],
  ["price-asc", "Menor precio"],
  ["price-desc", "Mayor precio"],
] as const;

const PRICE_RANGES = [
  ["", "", "Cualquier precio"],
  ["", "20000", "Hasta $ 20.000"],
  ["20000", "50000", "$ 20.000 – $ 50.000"],
  ["50000", "100000", "$ 50.000 – $ 100.000"],
  ["100000", "", "Más de $ 100.000"],
] as const;

export function CatalogShell({ filters, categories, colors, fixedCategory, total, children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [sheet, setSheet] = useState(false);

  function update(mutate: (p: URLSearchParams) => void, path = pathname) {
    const next = new URLSearchParams(params.toString());
    mutate(next);
    next.delete("pagina");
    const qs = next.toString();
    startTransition(() => router.push(qs ? `${path}?${qs}` : path, { scroll: false }));
  }

  const activeCount = (filters.colors?.length ?? 0) + (filters.inStock ? 1 : 0) + (filters.min != null || filters.max != null ? 1 : 0) + (!fixedCategory && filters.category ? 1 : 0);

  const panel = (
    <div className="space-y-8">
      {!fixedCategory && (
        <fieldset>
          <legend className="label-mono mb-3">Categoría</legend>
          <ul className="space-y-1 text-sm">
            <li>
              <button type="button" onClick={() => update((p) => p.delete("categoria"))} className={`w-full rounded-lg px-2 py-1.5 text-left hover:bg-paper-2 ${!filters.category ? "font-semibold" : "text-ink-2"}`}>
                Todas
              </button>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <button type="button" onClick={() => update((p) => p.set("categoria", c.slug))} aria-pressed={filters.category === c.slug} className={`flex w-full justify-between rounded-lg px-2 py-1.5 text-left hover:bg-paper-2 ${filters.category === c.slug ? "bg-paper-2 font-semibold" : "text-ink-2"}`}>
                  {c.name} <span className="text-ink-3 tabular-nums">{c.count}</span>
                </button>
              </li>
            ))}
          </ul>
        </fieldset>
      )}
      {fixedCategory && (
        <div>
          <p className="label-mono mb-3">Otras categorías</p>
          <ul className="space-y-1 text-sm">
            {categories.filter((c) => c.slug !== fixedCategory).map((c) => (
              <li key={c.slug}><Link href={`/categoria/${c.slug}`} className="block rounded-lg px-2 py-1.5 text-ink-2 hover:bg-paper-2 hover:text-ink">{c.name}</Link></li>
            ))}
          </ul>
        </div>
      )}
      <fieldset>
        <legend className="label-mono mb-3">Precio</legend>
        <div className="space-y-1.5 text-sm">
          {PRICE_RANGES.map(([min, max, label]) => {
            const checked = String(filters.min ?? "") === min && String(filters.max ?? "") === max;
            return (
              <label key={label} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 hover:bg-paper-2">
                <input type="radio" name="price" className="accent-plan" checked={checked} onChange={() => update((p) => { if (min) p.set("min", min); else p.delete("min"); if (max) p.set("max", max); else p.delete("max"); })} />
                {label}
              </label>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label-mono mb-3">Color</legend>
        <div className="flex flex-wrap gap-2">
          {colors.map((c) => {
            const on = filters.colors?.includes(c.name) ?? false;
            return (
              <button
                key={c.name}
                type="button"
                aria-pressed={on}
                onClick={() => update((p) => { const all = p.getAll("color"); p.delete("color"); (on ? all.filter((x) => x !== c.name) : [...all, c.name]).forEach((x) => p.append("color", x)); })}
                className={`inline-flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-2.5 text-xs transition ${on ? "border-ink bg-ink text-paper" : "border-line bg-white hover:border-ink"}`}
              >
                <span className="h-4 w-4 rounded-full ring-1 ring-black/10" style={{ background: c.hex }} />
                {c.name}
              </button>
            );
          })}
        </div>
      </fieldset>
      <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
        <span className="font-medium">Solo con stock</span>
        <input type="checkbox" role="switch" className="h-5 w-9 cursor-pointer appearance-none rounded-full bg-paper-3 transition before:block before:h-4 before:w-4 before:translate-x-0.5 before:translate-y-0.5 before:rounded-full before:bg-white before:transition checked:bg-plan checked:before:translate-x-4.5" checked={!!filters.inStock} onChange={(e) => update((p) => (e.target.checked ? p.set("stock", "1") : p.delete("stock")))} />
      </label>
      {activeCount > 0 && (
        <button type="button" onClick={() => update((p) => { ["categoria", "min", "max", "color", "stock"].forEach((k) => p.delete(k)); })} className="text-sm font-semibold text-plan hover:underline">
          Limpiar filtros ({activeCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
      <aside className="hidden lg:block" aria-label="Filtros">
        <div className="sticky top-32">{panel}</div>
      </aside>
      <div>
        <div className="mb-6 flex items-center justify-between gap-3 border-b border-line pb-4">
          <p className="text-sm text-ink-2" aria-live="polite">
            {pending ? "Actualizando…" : `${total} ${total === 1 ? "producto" : "productos"}`}
          </p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setSheet(true)} className="btn btn-ghost btn-sm lg:hidden">
              Filtros{activeCount ? ` (${activeCount})` : ""}
            </button>
            <label className="flex items-center gap-2 text-sm">
              <span className="hidden text-ink-2 sm:inline">Ordenar</span>
              <select value={filters.sort} onChange={(e) => update((p) => (e.target.value === "featured" ? p.delete("orden") : p.set("orden", e.target.value)))} className="h-9 rounded-full border border-line bg-white px-3 text-sm" aria-label="Ordenar productos">
                {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          </div>
        </div>
        <div className={`transition-opacity ${pending ? "pointer-events-none opacity-50" : ""}`} aria-busy={pending}>
          {children}
        </div>
      </div>
      {sheet && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Filtros">
          <button className="absolute inset-0 bg-ink/40" onClick={() => setSheet(false)} aria-label="Cerrar filtros" />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] animate-fade-up overflow-y-auto rounded-t-3xl bg-paper p-6 pb-8">
            <div className="mb-6 flex items-center justify-between">
              <p className="text-lg font-semibold">Filtros</p>
              <button onClick={() => setSheet(false)} className="h-9 w-9 rounded-full hover:bg-paper-2" aria-label="Cerrar">✕</button>
            </div>
            {panel}
            <button className="btn btn-primary mt-8 w-full" onClick={() => setSheet(false)}>
              Ver {total} productos
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
