import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { deleteProductAction } from "@/app/actions/admin";
import { ProductArt } from "@/components/art/product-art";
import { ConfirmButton } from "@/components/admin/delete-button";
import { AdminSearch } from "@/components/admin/search-input";
import { AdminSkeleton, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { adminListProducts } from "@/lib/data/admin";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Productos" };

async function Products({ searchParams }: { searchParams: PageProps<"/admin/productos">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 60) : undefined;
  const rows = await adminListProducts(q);
  return (
    <>
      <PageHeader eyebrow="Catálogo" title="Productos" actions={<Link href="/admin/productos/nuevo" className="btn btn-primary btn-sm">+ Nuevo producto</Link>}>
        <p className="mt-1 text-sm text-ink-2">{rows.length} productos · {rows.reduce((s, r) => s + r.stock, 0)} unidades en stock</p>
      </PageHeader>
      <div className="mb-4"><AdminSearch placeholder="Buscar por nombre o slug" /></div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-line text-left">
            <tr className="label-mono">
              <th className="px-4 py-3 font-normal">Producto</th>
              <th className="px-4 py-3 font-normal">Categoría</th>
              <th className="px-4 py-3 text-right font-normal">Precio</th>
              <th className="px-4 py-3 text-right font-normal">Stock</th>
              <th className="px-4 py-3 font-normal">Estado</th>
              <th className="px-4 py-3"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((p) => (
              <tr key={p.id} className="hover:bg-paper/50">
                <td className="px-4 py-3">
                  <Link href={`/admin/productos/${p.id}`} className="flex items-center gap-3 font-semibold hover:text-plan">
                    <span className="h-10 w-12 shrink-0 overflow-hidden rounded-lg bg-paper-2"><ProductArt kind={p.art} color={p.color ?? "#2E2F2C"} className="h-full w-full" title="" /></span>
                    <span>{p.name}<span className="block text-xs font-normal text-ink-3">{p.variantCount} variantes · /{p.slug}</span></span>
                  </Link>
                </td>
                <td className="px-4 py-3 text-ink-2">{p.categoryName ?? "—"}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatPrice(p.price)}</td>
                <td className="px-4 py-3 text-right tabular-nums"><span className={p.stock === 0 ? "font-semibold text-danger" : p.stock <= 10 ? "font-semibold text-warn" : ""}>{p.stock}</span></td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.active ? "bg-ok-soft text-ok" : "bg-paper-3 text-ink-2"}`}>{p.active ? "Publicado" : "Oculto"}</span>
                  {p.featured && <span className="ml-1 rounded-full bg-plan-soft px-2 py-0.5 text-xs font-semibold text-plan-dark">Destacado</span>}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <Link href={`/admin/productos/${p.id}`} className="btn btn-ghost btn-sm mr-1">Editar</Link>
                  <ConfirmButton action={deleteProductAction.bind(null, p.id)} label="Eliminar" confirmLabel="Eliminar" />
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-ink-2">No hay productos que coincidan.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function AdminProductsPage({ searchParams }: PageProps<"/admin/productos">) {
  return (
    <Suspense fallback={<AdminSkeleton rows={8} />}>
      <Products searchParams={searchParams} />
    </Suspense>
  );
}
