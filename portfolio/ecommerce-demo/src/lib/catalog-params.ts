import type { CatalogFilters } from "./data/store";

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v: string | undefined) => {
  const n = Number(v);
  return v && Number.isFinite(n) && n >= 0 ? Math.round(n) : undefined;
};

export function parseCatalogParams(sp: SP, category?: string): CatalogFilters {
  const sort = one(sp.orden);
  const colors = ([] as string[]).concat(sp.color ?? []).filter(Boolean).slice(0, 10);
  return {
    q: one(sp.q)?.trim().slice(0, 60) || undefined,
    category: category ?? (one(sp.categoria) || undefined),
    min: num(one(sp.min)),
    max: num(one(sp.max)),
    colors,
    inStock: one(sp.stock) === "1",
    sort: sort === "newest" || sort === "price-asc" || sort === "price-desc" ? sort : "featured",
    page: num(one(sp.pagina)) || 1,
  };
}
