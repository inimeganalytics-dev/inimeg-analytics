import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { AdminSkeleton, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { adminListCategories } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Categorías" };

async function Categories() {
  await requireAdmin();
  const cats = await adminListCategories();
  return (
    <>
      <PageHeader eyebrow="Catálogo" title="Categorías"><p className="mt-1 text-sm text-ink-2">El orden define cómo aparecen en el menú y en la home.</p></PageHeader>
      <CategoriesManager categories={cats} />
    </>
  );
}

export default function CategoriesPage() {
  return <Suspense fallback={<AdminSkeleton />}><Categories /></Suspense>;
}
