import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderStatusControl } from "@/components/admin/order-status-control";
import { AdminSkeleton, PageHeader } from "@/components/admin/ui";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireAdmin } from "@/lib/auth";
import { adminGetOrder } from "@/lib/data/admin";
import { formatDateTime, formatPrice, PAYMENT_LABELS } from "@/lib/format";

export const metadata: Metadata = { title: "Detalle de pedido" };

async function OrderDetail({ params }: { params: PageProps<"/admin/pedidos/[id]">["params"] }) {
  await requireAdmin();
  const { id } = await params;
  const o = Number.isInteger(Number(id)) ? await adminGetOrder(Number(id)) : null;
  if (!o) notFound();
  return (
    <>
      <Link href="/admin/pedidos" className="text-sm text-ink-2 hover:text-ink">← Pedidos</Link>
      <PageHeader eyebrow={formatDateTime(o.createdAt)} title={`Pedido ${o.number}`} actions={<StatusBadge status={o.status} />} />
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <section className="card overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="border-b border-line text-left"><tr className="label-mono"><th className="px-4 py-3 font-normal">Producto</th><th className="px-4 py-3 font-normal">SKU</th><th className="px-4 py-3 text-right font-normal">Cant.</th><th className="px-4 py-3 text-right font-normal">Precio</th><th className="px-4 py-3 text-right font-normal">Subtotal</th></tr></thead>
              <tbody className="divide-y divide-line">
                {o.items.map((i) => (
                  <tr key={i.id}>
                    <td className="px-4 py-3"><span className="font-medium">{i.productName}</span><span className="block text-xs text-ink-2">{i.variantLabel}{!i.variantId && " · variante eliminada"}</span></td>
                    <td className="px-4 py-3 font-mono text-xs">{i.sku}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{i.quantity}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatPrice(i.unitPrice)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatPrice(i.unitPrice * i.quantity)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-line">
                <tr><td colSpan={4} className="px-4 pt-3 text-right text-ink-2">Subtotal</td><td className="px-4 pt-3 text-right tabular-nums">{formatPrice(o.subtotal)}</td></tr>
                <tr><td colSpan={4} className="px-4 py-1 text-right text-ink-2">Envío</td><td className="px-4 py-1 text-right tabular-nums">{o.shipping ? formatPrice(o.shipping) : "Gratis"}</td></tr>
                <tr><td colSpan={4} className="px-4 pb-4 text-right font-semibold">Total</td><td className="px-4 pb-4 text-right font-semibold tabular-nums">{formatPrice(o.total)}</td></tr>
              </tfoot>
            </table>
          </section>
          <section className="card p-5">
            <h2 className="font-semibold">Pagos</h2>
            <ul className="mt-3 divide-y divide-line text-sm">
              {o.payments.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.status === "approved" ? "bg-ok-soft text-ok" : p.status === "rejected" ? "bg-danger-soft text-danger" : "bg-paper-3"}`}>{PAYMENT_LABELS[p.status]}</span>
                  <span>{p.provider === "demo" ? "Demo (sin dinero real)" : p.provider}</span>
                  <span className="font-mono text-xs text-ink-3">{p.providerReference}</span>
                  <span className="ml-auto tabular-nums">{formatPrice(p.amount)}</span>
                  {p.message && <span className="w-full text-xs text-ink-2">{p.message}</span>}
                </li>
              ))}
              {o.payments.length === 0 && <li className="py-2 text-ink-2">Sin pagos registrados.</li>}
            </ul>
          </section>
        </div>
        <aside className="space-y-4">
          <section className="card p-5"><OrderStatusControl key={o.status} orderId={o.id} status={o.status} /></section>
          <section className="card p-5 text-sm">
            <h2 className="font-semibold">Cliente</h2>
            <p className="mt-2">{o.fullName}</p>
            <p className="text-ink-2">{o.email}<br />{o.phone}</p>
            {o.user && <Link href={`/admin/clientes/${o.user.id}`} className="mt-2 inline-block font-semibold text-plan hover:underline">Ver ficha del cliente →</Link>}
            <h2 className="mt-5 font-semibold">Envío</h2>
            <p className="mt-2 text-ink-2">{o.address}<br />{o.city}, {o.province}<br />CP {o.postalCode}</p>
            {o.notes && <p className="mt-3 rounded-lg bg-paper p-3 text-ink-2">“{o.notes}”</p>}
          </section>
        </aside>
      </div>
    </>
  );
}

export default function AdminOrderPage({ params }: PageProps<"/admin/pedidos/[id]">) {
  return <Suspense fallback={<AdminSkeleton />}><OrderDetail params={params} /></Suspense>;
}
