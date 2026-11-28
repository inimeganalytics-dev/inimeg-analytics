import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BRANCHES, type Dataset } from "../data/seed";
import { ars, arsCompact, byBranch, dateOf, num, pct, signedPct, totals, weekdayByBranch, type Filter } from "../lib/metrics";
import { Card, Delta, Sparkline } from "../components/ui";
import { BRANCH_COLORS, tooltipStyle } from "../lib/theme";

export function Branches({ ds, filter, goals }: { ds: Dataset; filter: Filter; goals: Record<string, number> }) {
  const rows = byBranch(ds, filter);
  const weekday = weekdayByBranch(ds, filter);
  // Avance del mes en curso (último día con datos)
  const last = ds.days - 1;
  const lastDate = dateOf(ds, last);
  const monthStart = last - (lastDate.getDate() - 1);
  const daysInMonth = new Date(lastDate.getFullYear(), lastDate.getMonth() + 1, 0).getDate();
  const elapsed = lastDate.getDate();
  const monthName = lastDate.toLocaleDateString("es-AR", { month: "long" });

  return (
    <div className="space-y-4">
      <Card title="Comparativa de sucursales" subtitle="Período seleccionado contra el anterior">
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs tracking-wide text-muted uppercase">
                <th className="py-2 font-medium">Sucursal</th>
                <th className="py-2 text-right font-medium">Ventas</th>
                <th className="py-2 text-right font-medium">Var.</th>
                <th className="py-2 text-right font-medium">Tickets</th>
                <th className="py-2 text-right font-medium">Ticket prom.</th>
                <th className="py-2 text-right font-medium">Ventas por silla / día</th>
                <th className="py-2 text-right font-medium">Costo merc.</th>
                <th className="py-2 pl-4 font-medium">Tendencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => {
                const days = filter.range.to - filter.range.from + 1;
                return (
                  <tr key={r.branch.id}>
                    <td className="py-3">
                      <div className="flex items-center gap-2 font-medium"><span className="size-2.5 rounded-full" style={{ background: BRANCH_COLORS[r.branch.id] }} />{r.branch.name}</div>
                      <div className="pl-4.5 text-xs text-muted">{r.branch.barrio} · {r.branch.seats} cubiertos · desde {r.branch.opened}</div>
                    </td>
                    <td className="tabular py-3 text-right font-medium">{arsCompact(r.revenue)}</td>
                    <td className="py-3 text-right"><Delta value={r.growth} /></td>
                    <td className="tabular py-3 text-right">{num(r.tickets)}</td>
                    <td className="tabular py-3 text-right">{ars(r.avgTicket)}</td>
                    <td className="tabular py-3 text-right">{ars(r.revenue / r.branch.seats / days)}</td>
                    <td className="tabular py-3 text-right">{pct(r.foodCost)}</td>
                    <td className="py-3 pl-4"><Sparkline values={smooth(r.spark)} color={BRANCH_COLORS[r.branch.id]} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card title="Venta promedio por día de semana" subtitle="Ayuda a planificar personal y compras" className="lg:col-span-3">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekday} margin={{ left: 0, right: 8 }}>
                <CartesianGrid stroke="#E4DCCB" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#6E6A5E" }} tickLine={false} axisLine={false} />
                <YAxis tickFormatter={arsCompact} tick={{ fontSize: 12, fill: "#6E6A5E" }} tickLine={false} axisLine={false} width={60} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number, k) => [ars(v), BRANCHES.find((b) => b.id === k)?.name ?? k]} cursor={{ fill: "#F0E9DA" }} />
                <Legend formatter={(k) => BRANCHES.find((b) => b.id === k)?.name ?? k} wrapperStyle={{ fontSize: 13 }} />
                {filter.branches.map((b) => <Bar isAnimationActive={false} key={b} dataKey={BRANCHES[b].id} fill={BRANCH_COLORS[BRANCHES[b].id]} radius={[4, 4, 0, 0]} />)}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title={`Objetivo de ${monthName}`} subtitle={`Día ${elapsed} de ${daysInMonth} · objetivos editables en Ajustes`} className="lg:col-span-2">
          <ul className="space-y-4">
            {BRANCHES.map((br, b) => {
              const sold = totals(ds, { range: { from: monthStart, to: last }, branches: [b] }).revenue;
              const goal = goals[br.id] || 1;
              const projected = (sold / elapsed) * daysInMonth;
              const ok = projected >= goal;
              return (
                <li key={br.id}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium">{br.name}</span>
                    <span className="tabular text-muted">{arsCompact(sold)} / {arsCompact(goal)}</span>
                  </div>
                  <div className="relative mt-1.5 h-2.5 rounded-full bg-line/60">
                    <div className="h-2.5 rounded-full" style={{ width: `${Math.min(100, (sold / goal) * 100)}%`, background: BRANCH_COLORS[br.id] }} />
                    <div className="absolute top-[-3px] h-4 w-px bg-ink/50" style={{ left: `${(elapsed / daysInMonth) * 100}%` }} title="Avance esperado a hoy" />
                  </div>
                  <p className={`mt-1 text-xs ${ok ? "text-good" : "text-bad"}`}>Proyección a fin de mes: {arsCompact(projected)} ({signedPct(projected / goal - 1)} vs. objetivo)</p>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function smooth(v: number[]) {
  if (v.length <= 14) return v;
  const w = 7, out: number[] = [];
  for (let i = w - 1; i < v.length; i++) out.push(v.slice(i - w + 1, i + 1).reduce((s, x) => s + x, 0) / w);
  return out;
}
