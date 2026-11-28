import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog, CatalogSkeleton } from "@/components/store/catalog";

export const metadata: Metadata = {
  title: "Tienda",
  description: "Todos los productos de Plano: desk mats, soportes, teclados, iluminación, organización y cables. Filtrá por precio, color y disponibilidad.",
  alternates: { canonical: "/catalogo" },
};

async function Heading({ searchParams }: { searchParams: PageProps<"/catalogo">["searchParams"] }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  return q ? (
    <>
      <p className="label-mono">Búsqueda</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">“{q}”</h1>
    </>
  ) : (
    <>
      <p className="label-mono">Tienda</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Todos los productos</h1>
    </>
  );
}

export default function CatalogPage({ searchParams }: PageProps<"/catalogo">) {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6">
      <header className="mb-10 max-w-2xl">
        <Suspense fallback={<><p className="label-mono">Tienda</p><div className="skeleton mt-3 h-12 w-80" /></>}>
          <Heading searchParams={searchParams} />
        </Suspense>
      </header>
      <Suspense fallback={<CatalogSkeleton />}>
        <Catalog searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
