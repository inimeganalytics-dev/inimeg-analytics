import { docTotal, docNet } from "../data/seed";
import { account, dmy, low, money, moneyC, today, totalStock } from "../lib/logic";
import { useStore } from "../lib/store";
import { Card, Kpi } from "../components/ui";

export function Panel() {
  const { state } = useStore();
  const t = today();
  const month = t.slice(0, 7);
  const invoices = state.docs.filter((d) => d.type === "factura" && d.status !== "anulado");
  const monthInv = invoices.filter((d) => d.date.startsWith(month));
  const last30 = invoices.filter((d) => Date.parse(t) - Date.parse(d.date) <= 30 * 864e5);
  const prev30 = invoices.filter((d) => { const x = Date.parse(t) - Date.parse(d.date); return x > 30 * 864e5 && x <= 60 * 864e5; });
  const sales30 = last30.reduce((s, d) => s + docTotal(d), 0), salesPrev = prev30.reduce((s, d) => s + docTotal(d), 0);
  const accounts = state.customers.map((c) => account(state, c));
  const receivable = accounts.reduce((s, a) => s + a.balance, 0);
  const overdue = accounts.reduce((s, a) => s + a.overdue, 0);
  const stockValue = state.products.reduce((s, p) => s + totalStock(p) * p.cost, 0);
  const lows = state.products.filter(low);
  const margin30 = last30.reduce((s, d) => s + docNet(d) - d.items.reduce((x, i) => x + i.qty * (state.products.find((p) => p.id === i.productId)?.cost ?? 0), 0), 0) / (last30.reduce((s, d) => s + docNet(d), 0) || 1);
  const pending = state.docs.filter((d) => (d.type === "presupuesto" || d.type === "pedido" || d.type === "remito") && d.status === "abierto");

  // ventas por día (últimos 30) para un gráfico de barras simple en SVG
  const days = Array.from({ length: 30 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 29 + i); return d.toISOString().slice(0, 10); });
  const byDay = days.map((d) => invoices.filter((x) => x.date === d).reduce((s, x) => s + docTotal(x), 0));
  const max = Math.max(...byDay, 1);
  const top = [...state.customers].map((c) => ({ c, v: last30.filter((d) => d.customerId === c.id).reduce((s, d) => s + docTotal(d), 0) })).sort((a, b) => b.v - a.v).slice(0, 5);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Ventas últimos 30 días" value={moneyC(sales30)} hint={`${salesPrev ? (sales30 / salesPrev - 1 >= 0 ? "+" : "") + ((sales30 / salesPrev - 1) * 100).toFixed(1).replace(".", ",") + " % vs. 30 días previos" : ""} · ${monthInv.length} facturas este mes`} />
        <Kpi label="Margen bruto" value={`${(margin30 * 100).toFixed(1).replace(".", ",")} %`} hint="Sobre el neto facturado, a costo actual" />
        <Kpi label="Cuentas a cobrar" value={moneyC(receivable)} hint={`${moneyC(overdue)} vencido`} tone={overdue > receivable * 0.2 ? "warn" : undefined} />
        <Kpi label="Stock valorizado" value={moneyC(stockValue)} hint={`${lows.length} productos bajo el mínimo`} />
      </div>

      <Card title="Facturación diaria" subtitle="Últimos 30 días, IVA incluido">
        <div className="flex h-44 items-end gap-1" role="img" aria-label="Gráfico de barras de facturación diaria">
          {byDay.map((v, i) => (
            <div key={days[i]} className="group relative flex-1">
              <div className="rounded-t bg-navy/85 group-hover:bg-amber" style={{ height: `${(v / max) * 160}px` }} />
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded bg-ink px-2 py-1 text-xs whitespace-nowrap text-white group-hover:block">{dmy(days[i])}: {money(v)}</span>
            </div>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-xs text-muted"><span>{dmy(days[0])}</span><span>{dmy(days[29])}</span></div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Reponer ya" subtitle="Stock total por debajo del mínimo" action={<a href="#/compras" className="text-sm font-semibold text-navy hover:underline">Generar compra</a>}>
          <ul className="divide-y divide-line text-sm">
            {lows.slice(0, 6).map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 py-2"><span className="truncate">{p.name}</span><span className="tabular shrink-0 font-mono text-bad">{totalStock(p)} / {p.min}</span></li>
            ))}
            {!lows.length && <li className="py-2 text-muted">Todo el stock está sobre el mínimo.</li>}
          </ul>
        </Card>
        <Card title="Clientes con deuda vencida" action={<a href="#/clientes" className="text-sm font-semibold text-navy hover:underline">Cuentas</a>}>
          <ul className="divide-y divide-line text-sm">
            {accounts.filter((a) => a.overdue > 0).sort((a, b) => b.overdue - a.overdue).slice(0, 6).map((a) => (
              <li key={a.customer.id} className="flex items-center justify-between gap-2 py-2"><span className="truncate">{a.customer.name}</span><span className="tabular shrink-0 text-right font-mono"><span className="text-bad">{moneyC(a.overdue)}</span><span className="block text-xs text-muted">{a.oldestOverdueDays} días</span></span></li>
            ))}
          </ul>
        </Card>
        <Card title="Mejores clientes (30 días)">
          <ul className="divide-y divide-line text-sm">
            {top.map(({ c, v }) => <li key={c.id} className="flex items-center justify-between gap-2 py-2"><span className="truncate">{c.name}</span><span className="tabular shrink-0 font-mono">{moneyC(v)}</span></li>)}
          </ul>
          <p className="mt-3 text-xs text-muted">{pending.length} documentos en curso (presupuestos, pedidos y remitos sin facturar).</p>
        </Card>
      </div>
    </div>
  );
}
