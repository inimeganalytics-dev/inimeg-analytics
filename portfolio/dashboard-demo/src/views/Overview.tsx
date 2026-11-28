import { Area, ComposedChart, Bar, BarChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import type { Dataset } from "../data/seed";
import { alerts, ars, arsCompact, bucketSeries, byBranch, byProduct, dailySeries, delta, num, pct, previous, totals, type Filter } from "../lib/metrics";
import { Card, Delta, Kpi } from "../components/ui";
import { BRANCH_COLORS, tooltipStyle } from "../lib/theme";
import { AlertItem } from "./Alerts";

export function Overview({ ds, filter, targetFoodCost }: { ds: Dataset; filter: Filter; targetFoodCost: number }) {
  const cur = totals(ds, filter);
  const prev = totals(ds, { ...filter, range: previous(filter.range) });
  const series = bucketSeries(dailySeries(ds, filter));
  const branches = byBranch(ds, filter).sort((a, b) => b.revenue - a.revenue);
  const products = byProduct(ds, filter).sort((a, b) => b.revenue - a.revenue).slice(0, 6);
  const topAlerts = alerts(ds, targetFoodCost).slice(0, 3);
  const maxProduct = products[0]?.revenue || 1;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Ventas" value={arsCompact(cur.revenue)} delta={delta(cur.revenue, prev.revenue)} />
        <Kpi label="Tickets" value={num(cur.tickets)} delta={delta(cur.tickets, prev.tickets)} />
        <Kpi label="Ticket promedio" value={ars(cur.avgTicket)} delta={delta(cur.avgTicket, prev.avgTicket)} />
        <Kpi label="Costo de mercadería" value={pct(cur.foodCost)} delta={delta(cur.foodCost, prev.foodCost)} invert hint={`obj. ${pct(targetFoodCost, 0)}`} />
      </div>

      <Card title="Ventas en el período" subtitle={series.length !== dailySeries(ds, filter).length ? "Agrupado por semana · línea punteada: período anterior" : "Por día · línea punteada: período anterior"}>
        <div className="h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={series} margin={{ left: 0, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1E3A2F" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#1E3A2F" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#E4DCCB" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#6E6A5E" }} tickLine={false} axisLine={false} minTickGap={24} />
              <YAxis tickFormatter={arsCompact} tick={{ fontSize: 12, fill: "#6E6A5E" }} tickLine={false} axisLine={false} width={64} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number, n) => [ars(v), n === "revenue" ? "Ventas" : "Período anterior"]} />
              <Area isAnimationActive={false} type="monotone" dataKey="revenue" stroke="#1E3A2F" strokeWidth={2} fill="url(#g)" />
              <Line isAnimationActive={false} type="monotone" dataKey="prevRevenue" stroke="#B9AE97" strokeDasharray="4 4" strokeWidth={1.5} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card title="Ventas por sucursal" className="lg:col-span-2">
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branches.map((b) => ({ name: b.branch.name, id: b.branch.id, revenue: b.revenue }))} layout="vertical" margin={{ left: 8, right: 16 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 13, fill: "#1A1A17" }} tickLine={false} axisLine={false} width={78} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [ars(v), "Ventas"]} cursor={{ fill: "#F0E9DA" }} />
                <Bar isAnimationActive={false} dataKey="revenue" radius={[0, 6, 6, 0]} barSize={22}>
                  {branches.map((b) => <Cell key={b.branch.id} fill={BRANCH_COLORS[b.branch.id]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 divide-y divide-line text-sm">
            {branches.map((b) => (
              <li key={b.branch.id} className="flex items-center justify-between py-2">
                <span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: BRANCH_COLORS[b.branch.id] }} />{b.branch.name}</span>
                <span className="flex items-center gap-3"><span className="tabular">{arsCompact(b.revenue)}</span><Delta value={b.growth} /></span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Platos que más facturan" subtitle="Top 6 del período · detalle completo en Productos" className="lg:col-span-3">
          <ol className="space-y-3">
            {products.map((p, i) => (
              <li key={p.product.id}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate"><span className="tabular mr-2 text-muted">{i + 1}.</span>{p.product.name}</span>
                  <span className="tabular shrink-0 font-medium">{arsCompact(p.revenue)}</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-line/60">
                  <div className="h-2 rounded-full bg-forest" style={{ width: `${(p.revenue / maxProduct) * 100}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted">{num(p.qty)} unidades · margen {pct(p.marginPct, 0)}</p>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <Card title="Para mirar hoy" subtitle="Alertas automáticas a partir de los datos" action={<a href="#/alertas" className="text-sm font-medium text-forest underline-offset-4 hover:underline">Ver todas</a>}>
        <div className="grid gap-3 md:grid-cols-3">
          {topAlerts.map((a) => <AlertItem key={a.id} alert={a} compact />)}
        </div>
      </Card>
    </div>
  );
}
