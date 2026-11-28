import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard, ProductGridSkeleton } from "@/components/store/product-card";
import { ProductPurchase } from "@/components/store/product-purchase";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/store";
import { FREE_SHIPPING_FROM, formatPrice } from "@/lib/format";
import { SITE } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Producto no encontrado" };
  return {
    title: p.name,
    description: `${p.tagline}. ${p.description}`.slice(0, 160),
    alternates: { canonical: `/producto/${p.slug}` },
    openGraph: { title: `${p.name} · Plano`, description: p.tagline, type: "website" },
  };
}

async function Related({ productId, categoryId }: { productId: number; categoryId: number | null }) {
  const items = await getRelatedProducts(productId, categoryId, 4);
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
      {items.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}

async function ProductContent({ params }: { params: PageProps<"/producto/[slug]">["params"] }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    sku: p.variants[0]?.sku,
    brand: { "@type": "Brand", name: "Plano (marca ficticia)" },
    category: p.category?.name,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "ARS",
      lowPrice: p.price,
      highPrice: p.price,
      offerCount: p.variants.length,
      availability: totalStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE.url}/producto/${p.slug}`,
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductPurchase
        name={p.name}
        art={p.art}
        price={p.price}
        compareAtPrice={p.compareAtPrice}
        variants={p.variants.map(({ id, sku, colorName, colorHex, size, stock }) => ({ id, sku, colorName, colorHex, size, stock }))}
        images={p.images.map(({ id, src, alt }) => ({ id, src, alt }))}
      >
        <nav aria-label="Migas de pan" className="label-mono">
          <Link href="/catalogo" className="hover:text-plan">Tienda</Link>
          {p.category && <> / <Link href={`/categoria/${p.category.slug}`} className="hover:text-plan">{p.category.name}</Link></>}
        </nav>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">{p.name}</h1>
        <p className="mt-2 text-lg text-ink-2">{p.tagline}</p>
      </ProductPurchase>

      <div className="mt-16 grid gap-10 border-t border-line pt-10 md:grid-cols-3">
        <div className="md:col-span-2">
          <h2 className="label-mono">Descripción</h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed">{p.description}</p>
        </div>
        <div>
          <h2 className="label-mono">Especificaciones</h2>
          <ul className="mt-3 divide-y divide-line border-y border-line text-sm">
            {p.details.split("\n").filter(Boolean).map((d) => <li key={d} className="py-2.5">{d}</li>)}
          </ul>
          <p className="mt-4 text-sm text-ink-2">Envío gratis desde {formatPrice(FREE_SHIPPING_FROM)} · Cambios sin cargo por 30 días.</p>
        </div>
      </div>

      <section className="mt-20" aria-labelledby="related">
        <h2 id="related" className="mb-8 text-2xl font-semibold tracking-tight sm:text-3xl">Combina con</h2>
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <Related productId={p.id} categoryId={p.categoryId} />
        </Suspense>
      </section>
    </>
  );
}

function ProductSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14" aria-busy="true" aria-label="Cargando producto">
      <div><div className="skeleton aspect-[4/3] rounded-[20px]" /><div className="mt-3 grid grid-cols-4 gap-3">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton aspect-[4/3]" />)}</div></div>
      <div className="space-y-4"><div className="skeleton h-4 w-32" /><div className="skeleton h-12 w-3/4" /><div className="skeleton h-5 w-1/2" /><div className="skeleton h-9 w-40" /><div className="skeleton mt-8 h-11 w-60" /><div className="skeleton h-11 w-full" /></div>
    </div>
  );
}

export default function ProductPage({ params }: PageProps<"/producto/[slug]">) {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 sm:pt-12">
      <Suspense fallback={<ProductSkeleton />}>
        <ProductContent params={params} />
      </Suspense>
    </div>
  );
}
