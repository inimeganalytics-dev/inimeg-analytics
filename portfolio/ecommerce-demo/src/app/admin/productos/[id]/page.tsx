import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductForm } from "@/components/admin/product-form";
import { AdminSkeleton, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { adminGetProduct, adminListCategories } from "@/lib/data/admin";
import { ART_KINDS } from "@/lib/validation";

export const metadata: Metadata = { title: "Editar producto" };

async function EditProduct({ params }: { params: PageProps<"/admin/productos/[id]">["params"] }) {
  await requireAdmin();
  const { id } = await params;
  const pid = Number(id);
  if (!Number.isInteger(pid)) notFound();
  const [p, cats] = await Promise.all([adminGetProduct(pid), adminListCategories()]);
  if (!p) notFound();
  return (
    <>
      <Link href="/admin/productos" className="text-sm text-ink-2 hover:text-ink">← Productos</Link>
      <PageHeader title={p.name} eyebrow={`Producto #${p.id}`} />
      <ProductForm
        key={p.updatedAt.toISOString()}
        id={p.id}
        categories={cats}
        initial={{
          name: p.name, slug: p.slug, tagline: p.tagline, description: p.description, details: p.details,
          categoryId: p.categoryId, price: p.price, compareAtPrice: p.compareAtPrice,
          art: (ART_KINDS as readonly string[]).includes(p.art) ? (p.art as (typeof ART_KINDS)[number]) : "tray",
          active: p.active, featured: p.featured,
          variants: p.variants.map((v) => ({ id: v.id, sku: v.sku, colorName: v.colorName, colorHex: v.colorHex, size: v.size ?? "", stock: v.stock })),
        }}
      />
    </>
  );
}

export default function EditProductPage({ params }: PageProps<"/admin/productos/[id]">) {
  return <Suspense fallback={<AdminSkeleton rows={10} />}><EditProduct params={params} /></Suspense>;
}
