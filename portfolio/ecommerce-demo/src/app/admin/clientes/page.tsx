import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminSearch } from "@/components/admin/search-input";
import { AdminSkeleton, PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { adminListCustomers } from "@/lib/data/admin";
import { formatDate, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Clientes" };

async function Customers({ searchParams }: { searchParams: PageProps<"/admin/clientes">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const rows = await adminListCustomers(typeof sp.q === "string" ? sp.q.slice(0, 60) : undefined);
  return (
    <>
      <PageHeader eyebrow="CRM" title="Clientes"><p className="mt-1 text-sm text-ink-2">{rows.length} clientes · {rows.filter((r) => r.registered).length} con cuenta</p></PageHeader>
      <div className="mb-4"><AdminSearch placeholder="Nombre o email" /></div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-line text-left"><tr className="label-mono"><th className="px-4 py-3 font-normal">Cliente</th><th className="px-4 py-3 font-normal">Tipo</th><th className="px-4 py-3 text-right font-normal">Pedidos</th><th className="px-4 py-3 text-right font-normal">Total comprado</th><th className="px-4 py-3 font-normal">Última compra</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map((c) => (
              <tr key={c.id} className="hover:bg-paper/50">
                <td className="px-4 py-3"><Link href={`/admin/clientes/${c.id}`} className="font-semibold hover:text-plan">{c.name}</Link><span className="block text-xs text-ink-3">{c.email}</span></td>
                <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${c.registered ? "bg-plan-soft text-plan-dark" : "bg-paper-3 text-ink-2"}`}>{c.registered ? "Cuenta" : "Invitado"}</span></td>
                <td className="px-4 py-3 text-right tabular-nums">{c.orders}</td>
                <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatPrice(c.spent)}</td>
                <td className="px-4 py-3 text-ink-2">{c.lastOrder ? formatDate(c.lastOrder) : "—"}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-ink-2">Sin resultados.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function CustomersPage({ searchParams }: PageProps<"/admin/clientes">) {
  return <Suspense fallback={<AdminSkeleton rows={10} />}><Customers searchParams={searchParams} /></Suspense>;
}
