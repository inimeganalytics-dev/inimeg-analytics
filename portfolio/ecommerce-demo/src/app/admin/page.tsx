import Link from "next/link";
import { Suspense } from "react";
import { AdminSkeleton, Delta, PageHeader } from "@/components/admin/ui";
import { SalesChart } from "@/components/admin/sales-chart";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireAdmin } from "@/lib/auth";
import { getDashboard, LOW_STOCK } from "@/lib/data/admin";
import { formatDateTime, formatPrice } from "@/lib/format";

async function Dashboard() {
  const user = await requireAdmin();
  const d = await getDashboard(30);
  const kpis = [
    { label: "Ventas · 30 días", value: formatPrice(d.revenue), delta: <Delta current={d.revenue} previous={d.prevRevenue} /> },
    { label: "Pedidos pagados", value: String(d.orders), delta: <Delta current={d.orders} previous={d.prevOrders} /> },
    { label: "Ticket promedio", value: formatPrice(d.avgTicket), delta: <span className="text-xs text-ink-3">por pedido</span> },
    { label: "Por despachar", value: String(d.toShip), delta: <span className="text-xs text-ink-3">{d.pending} pendientes de pago</span> },
  ];
  return (
    <>
      <PageHeader eyebrow="Resumen" title={`Hola, ${user.name.split(" ")[0]}`} actions={<Link href="/admin/productos/nuevo" className="btn btn-primary btn-sm">+ Nuevo producto</Link>}>
        <p className="mt-1 text-sm text-ink-2">Datos ficticios generados por el seed · {d.customers} clientes</p>
      </PageHeader>
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Indicadores">
        {kpis.map((k) => (
          <div key={k.label} className="card p-4 sm:p-5">
            <p className="label-mono">{k.label}</p>
            <p className="mt-2 text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">{k.value}</p>
            <div className="mt-1">{k.delta}</div>
          </div>
        ))}
      </section>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <section className="card p-5" aria-labelledby="chart-t">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 id="chart-t" className="font-semibold">Ventas por día</h2>
            <span className="label-mono">últimos 30 días</span>
          </div>
          <SalesChart series={d.series} />
        </section>
        <section className="card p-5" aria-labelledby="top-t">
          <h2 id="top-t" className="font-semibold">Productos más vendidos</h2>
          <ol className="mt-4 space-y-3">
            {d.top.map((t, i) => (
              <li key={t.name} className="text-sm">
                <div className="flex justify-between gap-3"><span><span className="label-mono mr-2">{String(i + 1).padStart(2, "0")}</span>{t.name}</span><span className="tabular-nums text-ink-2">{t.units} u.</span></div>
                <div className="mt-1.5 h-1.5 rounded-full bg-paper-2"><div className="h-full rounded-full bg-plan" style={{ width: `${(t.revenue / (d.top[0]?.revenue || 1)) * 100}%` }} /></div>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <section className="card overflow-hidden" aria-labelledby="recent-t">
          <div className="flex items-center justify-between p-5 pb-3"><h2 id="recent-t" className="font-semibold">Últimos pedidos</h2><Link href="/admin/pedidos" className="text-sm font-semibold text-plan hover:underline">Ver todos</Link></div>
          <ul className="divide-y divide-line">
            {d.recent.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/pedidos/${o.id}`} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-paper/60">
                  <span className="font-semibold">{o.number}</span>
                  <span className="hidden truncate text-ink-2 sm:block">{o.fullName}</span>
                  <span className="ml-auto"><StatusBadge status={o.status} /></span>
                  <span className="w-24 text-right tabular-nums">{formatPrice(o.total)}</span>
                </Link>
                <span className="sr-only">{formatDateTime(o.createdAt)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="card overflow-hidden" aria-labelledby="stock-t">
          <div className="flex items-center justify-between p-5 pb-3"><h2 id="stock-t" className="font-semibold">Stock bajo <span className="label-mono ml-1">≤ {LOW_STOCK} u.</span></h2><Link href="/admin/productos" className="text-sm font-semibold text-plan hover:underline">Inventario</Link></div>
          {d.lowStock.length === 0 ? <p className="px-5 pb-5 text-sm text-ink-2">Todo el inventario está en niveles saludables.</p> : (
            <ul className="divide-y divide-line">
              {d.lowStock.map((v) => (
                <li key={v.id}>
                  <Link href={`/admin/productos/${v.productId}`} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-paper/60">
                    <span className="min-w-0 flex-1 truncate"><span className="font-medium">{v.name}</span> <span className="text-ink-2">· {[v.colorName, v.size].filter(Boolean).join(" · ")}</span></span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${v.stock === 0 ? "bg-danger-soft text-danger" : "bg-warn-soft text-warn"}`}>{v.stock === 0 ? "Agotado" : `${v.stock} u.`}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

export default function AdminHome() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}
