import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminSearch } from "@/components/admin/search-input";
import { AdminSkeleton, PageHeader } from "@/components/admin/ui";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireAdmin } from "@/lib/auth";
import { adminListOrders } from "@/lib/data/admin";
import { formatDateTime, formatPrice, STATUS_LABELS } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/validation";
import type { OrderStatus } from "@/db/schema";

export const metadata: Metadata = { title: "Pedidos" };

async function Orders({ searchParams }: { searchParams: PageProps<"/admin/pedidos">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = (ORDER_STATUSES as readonly string[]).includes(String(sp.estado)) ? (sp.estado as OrderStatus) : undefined;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 60) : undefined;
  const rows = await adminListOrders({ status, q });
  const tab = (s?: string) => `/admin/pedidos${s || q ? `?${new URLSearchParams({ ...(s ? { estado: s } : {}), ...(q ? { q } : {}) })}` : ""}`;
  return (
    <>
      <PageHeader eyebrow="Ventas" title="Pedidos"><p className="mt-1 text-sm text-ink-2">{rows.length} pedidos{status ? ` · ${STATUS_LABELS[status]}` : ""}</p></PageHeader>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav className="flex gap-1 overflow-x-auto" aria-label="Filtrar por estado">
          {[undefined, ...ORDER_STATUSES].map((s) => (
            <Link key={s ?? "all"} href={tab(s)} aria-current={s === status ? "page" : undefined} className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${s === status ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2"}`}>
              {s ? STATUS_LABELS[s] : "Todos"}
            </Link>
          ))}
        </nav>
        <AdminSearch placeholder="N.º de pedido, email o nombre" extra={{ estado: status }} />
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[680px] text-sm">
          <thead className="border-b border-line text-left">
            <tr className="label-mono">
              <th className="px-4 py-3 font-normal">Pedido</th><th className="px-4 py-3 font-normal">Cliente</th><th className="px-4 py-3 font-normal">Fecha</th>
              <th className="px-4 py-3 font-normal">Estado</th><th className="px-4 py-3 text-right font-normal">Ítems</th><th className="px-4 py-3 text-right font-normal">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((o) => (
              <tr key={o.id} className="hover:bg-paper/50">
                <td className="px-4 py-3"><Link href={`/admin/pedidos/${o.id}`} className="font-semibold hover:text-plan">{o.number}</Link></td>
                <td className="px-4 py-3"><span className="block">{o.fullName}</span><span className="text-xs text-ink-3">{o.email}</span></td>
                <td className="px-4 py-3 text-ink-2">{formatDateTime(o.createdAt)}</td>
                <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                <td className="px-4 py-3 text-right tabular-nums">{o.items}</td>
                <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatPrice(o.total)}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-ink-2">No hay pedidos con estos filtros.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function OrdersPage({ searchParams }: PageProps<"/admin/pedidos">) {
  return <Suspense fallback={<AdminSkeleton rows={10} />}><Orders searchParams={searchParams} /></Suspense>;
}
