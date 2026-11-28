import Link from "next/link";
import { getAvailableColors, getCategories, listProducts } from "@/lib/data/store";
import { parseCatalogParams } from "@/lib/catalog-params";
import { CatalogShell } from "./catalog-shell";
import { ProductCard } from "./product-card";

type SP = Record<string, string | string[] | undefined>;

export async function Catalog({ searchParams, category }: { searchParams: Promise<SP>; category?: string }) {
  const sp = await searchParams;
  const filters = parseCatalogParams(sp, category);
  const [cats, colors, result] = await Promise.all([getCategories(), getAvailableColors(), listProducts(filters)]);

  const pageHref = (n: number) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) for (const x of ([] as string[]).concat(v ?? [])) p.append(k, x);
    if (n > 1) p.set("pagina", String(n));
    else p.delete("pagina");
    const qs = p.toString();
    return qs ? `?${qs}` : "?";
  };

  return (
    <CatalogShell filters={filters} categories={cats} colors={colors} fixedCategory={category} total={result.total}>
      {result.items.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-dashed border-line px-6 py-16 text-center">
          <p className="label-mono">Sin resultados</p>
          <p className="mx-auto mt-3 max-w-sm text-ink-2">
            {filters.q ? <>No encontramos productos para “{filters.q}”.</> : "Ningún producto coincide con estos filtros."} Probá con otra búsqueda o limpiá los filtros.
          </p>
          <Link href={category ? `/categoria/${category}` : "/catalogo"} className="btn btn-ghost mt-6">Ver todos los productos</Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 xl:grid-cols-3">
            {result.items.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          {result.pages > 1 && (
            <nav className="mt-12 flex justify-center gap-2" aria-label="Paginación">
              {Array.from({ length: result.pages }, (_, i) => i + 1).map((n) => (
                <Link key={n} href={pageHref(n)} aria-current={n === result.page ? "page" : undefined} className={`grid h-10 w-10 place-items-center rounded-full text-sm font-semibold ${n === result.page ? "bg-ink text-paper" : "border border-line hover:border-ink"}`}>
                  {n}
                </Link>
              ))}
            </nav>
          )}
        </>
      )}
    </CatalogShell>
  );
}

export function CatalogSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12" aria-busy="true" aria-label="Cargando catálogo">
      <div className="hidden space-y-3 lg:block">{Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton h-6" />)}</div>
      <div>
        <div className="skeleton mb-6 h-9" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i}><div className="skeleton aspect-[4/3]" /><div className="skeleton mt-3 h-4 w-2/3" /><div className="skeleton mt-2 h-4 w-1/3" /></div>
          ))}
        </div>
      </div>
    </div>
  );
}
