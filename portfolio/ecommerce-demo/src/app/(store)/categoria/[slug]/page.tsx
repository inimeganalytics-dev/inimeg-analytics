import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Catalog, CatalogSkeleton } from "@/components/store/catalog";
import { getCategoryBySlug } from "@/lib/data/store";

export async function generateMetadata({ params }: PageProps<"/categoria/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) return { title: "Categoría no encontrada" };
  return { title: cat.name, description: cat.description, alternates: { canonical: `/categoria/${cat.slug}` } };
}

async function CategoryContent({ params, searchParams }: PageProps<"/categoria/[slug]">) {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) notFound();
  return (
    <>
      <header className="mb-10 max-w-2xl">
        <nav aria-label="Migas de pan" className="label-mono">
          <Link href="/catalogo" className="hover:text-plan">Tienda</Link> / <span className="text-ink">{cat.name}</span>
        </nav>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">{cat.name}</h1>
        <p className="mt-3 text-lg text-ink-2">{cat.description}</p>
      </header>
      <Suspense fallback={<CatalogSkeleton />}>
        <Catalog searchParams={searchParams} category={cat.slug} />
      </Suspense>
    </>
  );
}

export default function CategoryPage(props: PageProps<"/categoria/[slug]">) {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-10 sm:px-6">
      <Suspense fallback={<><div className="skeleton mb-4 h-4 w-40" /><div className="skeleton mb-10 h-12 w-72" /><CatalogSkeleton /></>}>
        <CategoryContent {...props} />
      </Suspense>
    </div>
  );
}
