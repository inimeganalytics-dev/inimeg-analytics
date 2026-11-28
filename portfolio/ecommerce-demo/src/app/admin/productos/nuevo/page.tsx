import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductForm } from "@/components/admin/product-form";
import { AdminSkeleton, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { adminListCategories } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Nuevo producto" };

async function NewProduct() {
  await requireAdmin();
  const cats = await adminListCategories();
  return (
    <>
      <Link href="/admin/productos" className="text-sm text-ink-2 hover:text-ink">← Productos</Link>
      <PageHeader title="Nuevo producto" />
      <ProductForm
        id={null}
        categories={cats}
        initial={{ name: "", slug: "", tagline: "", description: "", details: "", categoryId: cats[0]?.id ?? null, price: 10000, compareAtPrice: null, art: "tray", active: true, featured: false, variants: [{ sku: "PL-NEW-01", colorName: "Grafito", colorHex: "#2E2F2C", size: "", stock: 10 }] }}
      />
    </>
  );
}

export default function NewProductPage() {
  return <Suspense fallback={<AdminSkeleton />}><NewProduct /></Suspense>;
}
