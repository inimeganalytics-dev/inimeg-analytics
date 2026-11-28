import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminSkeleton, PageHeader } from "@/components/admin/ui";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireAdmin } from "@/lib/auth";
import { adminGetCustomer } from "@/lib/data/admin";
import { formatDate, formatDateTime, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Cliente" };

async function Customer({ params }: { params: PageProps<"/admin/clientes/[id]">["params"] }) {
  await requireAdmin();
  const { id } = await params;
  const c = Number.isInteger(Number(id)) ? await adminGetCustomer(Number(id)) : null;
  if (!c) notFound();
  const paid = c.orders.filter((o) => o.status !== "cancelled" && o.status !== "pending");
  const spent = paid.reduce((s, o) => s + o.total, 0);
  const last = c.orders[0];
  return (
    <>
      <Link href="/admin/clientes" className="text-sm text-ink-2 hover:text-ink">← Clientes</Link>
      <PageHeader eyebrow={c.registered ? "Cliente con cuenta" : "Cliente invitado"} title={c.name}><p className="mt-1 text-sm text-ink-2">{c.email}{c.phone ? ` · ${c.phone}` : ""}</p></PageHeader>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Pedidos", String(c.orders.length)],
          ["Total comprado", formatPrice(spent)],
          ["Ticket promedio", formatPrice(paid.length ? Math.round(spent / paid.length) : 0)],
          ["Cliente desde", formatDate(c.createdAt)],
        ].map(([l, v]) => (
          <div key={l} className="card p-4"><p className="label-mono">{l}</p><p className="mt-2 text-xl font-semibold tabular-nums">{v}</p></div>
        ))}
      </div>
      {last && <p className="mt-4 text-sm text-ink-2">Última dirección: {last.address}, {last.city}, {last.province} (CP {last.postalCode})</p>}
      <section className="card mt-4 overflow-hidden">
        <h2 className="p-5 pb-2 font-semibold">Historial de pedidos</h2>
        <ul className="divide-y divide-line">
          {c.orders.map((o) => (
            <li key={o.id}>
              <Link href={`/admin/pedidos/${o.id}`} className="flex flex-wrap items-center gap-x-5 gap-y-1 px-5 py-3 text-sm hover:bg-paper/50">
                <span className="font-semibold">{o.number}</span>
                <span className="text-ink-2">{formatDateTime(o.createdAt)}</span>
                <span className="ml-auto"><StatusBadge status={o.status} /></span>
                <span className="w-24 text-right font-semibold tabular-nums">{formatPrice(o.total)}</span>
              </Link>
            </li>
          ))}
          {c.orders.length === 0 && <li className="px-5 py-6 text-sm text-ink-2">Sin pedidos.</li>}
        </ul>
      </section>
    </>
  );
}

export default function CustomerPage({ params }: PageProps<"/admin/clientes/[id]">) {
  return <Suspense fallback={<AdminSkeleton />}><Customer params={params} /></Suspense>;
}
