import { useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis, ReferenceLine } from "recharts";
import { CATEGORIES, type Category, type Dataset } from "../data/seed";
import { ars, arsCompact, byCategory, byProduct, num, pct, type Filter, type ProductRow } from "../lib/metrics";
import { Button, Card, Delta } from "../components/ui";
import { tooltipStyle } from "../lib/theme";
import { downloadCsv } from "../lib/settings";

const CAT_COLORS = ["#E2553B", "#1E3A2F", "#D9A441", "#4E6E8E", "#9C6B98", "#8A7F69"];
const Q_STYLE: Record<ProductRow["quadrant"], string> = {
  Estrella: "bg-good/10 text-good",
  "Caballo de batalla": "bg-slate/10 text-slate",
  Enigma: "bg-mustard/20 text-[#8A6417]",
  Perro: "bg-bad/10 text-bad",
  "Bebida/Café": "bg-line/60 text-muted",
};
type SortKey = "revenue" | "qty" | "marginPct" | "growth";

export function Products({ ds, filter }: { ds: Dataset; filter: Filter }) {
  const rows = useMemo(() => byProduct(ds, filter), [ds, filter]);
  const cats = byCategory(rows);
  const [cat, setCat] = useState<Category | "Todas">("Todas");
  const [sort, setSort] = useState<SortKey>("revenue");
  const visible = rows.filter((r) => cat === "Todas" || r.product.category === cat).sort((a, b) => b[sort] - a[sort]);
  const totalRev = cats.reduce((s, c) => s + c.revenue, 0) || 1;
  const food = rows.filter((r) => r.product.category !== "Bebidas" && r.product.category !== "Café");
  const avgQty = food.reduce((s, r) => s + r.qty, 0) / food.length;
  const avgMargin = food.reduce((s, r) => s + r.margin, 0) / food.reduce((s, r) => s + r.qty, 0);

  const exportCsv = () => downloadCsv("mesa-productos.csv", [
    ["Producto", "Categoría", "Unidades", "Ventas ARS", "Costo ARS", "Margen %", "Variación unidades %", "Clasificación"],
    ...visible.map((r) => [r.product.name, r.product.category, Math.round(r.qty), Math.round(r.revenue), Math.round(r.cost), (r.marginPct * 100).toFixed(1), (r.growth * 100).toFixed(1), r.quadrant]),
  ]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-5">
        <Card title="Mix de ventas por categoría" className="lg:col-span-2">
          <div className="flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
            <div className="h-48 w-48 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie isAnimationActive={false} data={cats} dataKey="revenue" nameKey="category" innerRadius={52} outerRadius={88} paddingAngle={2} stroke="none">
                    {cats.map((c, i) => <Cell key={c.category} fill={CAT_COLORS[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => ars(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="w-full space-y-1.5 text-sm">
              {cats.map((c, i) => (
                <li key={c.category} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2"><span className="size-2.5 rounded-sm" style={{ background: CAT_COLORS[i] }} />{c.category}</span>
                  <span className="tabular whitespace-nowrap text-muted">{pct(c.revenue / totalRev, 0)} · {arsCompact(c.revenue)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card title="Ingeniería de menú" subtitle="Popularidad contra margen por unidad (platos de cocina)" className="lg:col-span-3">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ left: 0, right: 12, top: 8, bottom: 4 }}>
                <XAxis type="number" dataKey="qty" name="Unidades" tick={{ fontSize: 12, fill: "#6E6A5E" }} tickFormatter={(v) => num(v)} tickLine={false} axisLine={{ stroke: "#E4DCCB" }} label={{ value: "Unidades vendidas →", position: "insideBottomRight", offset: -2, fontSize: 12, fill: "#6E6A5E" }} />
                <YAxis type="number" dataKey="unitMargin" name="Margen" tick={{ fontSize: 12, fill: "#6E6A5E" }} tickFormatter={arsCompact} tickLine={false} axisLine={{ stroke: "#E4DCCB" }} width={60} />
                <ZAxis range={[60, 60]} />
                <ReferenceLine x={avgQty} stroke="#B9AE97" strokeDasharray="4 4" />
                <ReferenceLine y={avgMargin} stroke="#B9AE97" strokeDasharray="4 4" />
                <Tooltip contentStyle={tooltipStyle} cursor={{ strokeDasharray: "3 3" }} content={({ payload }) => {
                  const p = payload?.[0]?.payload as (ProductRow & { unitMargin: number }) | undefined;
                  if (!p) return null;
                  return <div style={tooltipStyle} className="p-2.5"><b>{p.product.name}</b><br />{num(p.qty)} u. · margen {ars(p.unitMargin)} por plato<br /><span className="text-muted">{p.quadrant}</span></div>;
                }} />
                <Scatter isAnimationActive={false} data={food.map((r) => ({ ...r, unitMargin: r.margin / (r.qty || 1) }))}>
                  {food.map((r) => <Cell key={r.product.id} fill={r.quadrant === "Estrella" ? "#2F8F5B" : r.quadrant === "Caballo de batalla" ? "#4E6E8E" : r.quadrant === "Enigma" ? "#D9A441" : "#C8402B"} />)}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted sm:grid-cols-4">
            <div><dt className="font-semibold text-good">Estrella</dt><dd>Se vende mucho y deja buen margen. Cuidarla.</dd></div>
            <div><dt className="font-semibold text-slate">Caballo de batalla</dt><dd>Popular, poco margen. Revisar costo o precio.</dd></div>
            <div><dt className="font-semibold text-[#8A6417]">Enigma</dt><dd>Buen margen, poca venta. Destacarla en carta.</dd></div>
            <div><dt className="font-semibold text-bad">Perro</dt><dd>Ni vende ni deja margen. Candidata a salir.</dd></div>
          </dl>
        </Card>
      </div>

      <Card title="Detalle por producto" action={
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="cat">Categoría</label>
          <select id="cat" value={cat} onChange={(e) => setCat(e.target.value as Category | "Todas")} className="rounded-lg border border-line bg-paper px-2.5 py-2 text-sm">
            <option>Todas</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <Button onClick={exportCsv}>Exportar CSV</Button>
        </div>
      }>
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs tracking-wide text-muted uppercase">
                <th className="py-2 font-medium">Producto</th>
                <SortTh k="qty" sort={sort} setSort={setSort}>Unidades</SortTh>
                <SortTh k="revenue" sort={sort} setSort={setSort}>Ventas</SortTh>
                <SortTh k="marginPct" sort={sort} setSort={setSort}>Margen</SortTh>
                <SortTh k="growth" sort={sort} setSort={setSort}>Var. unidades</SortTh>
                <th className="py-2 pl-4 font-medium">Clasificación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((r) => (
                <tr key={r.product.id}>
                  <td className="py-2.5"><div className="font-medium">{r.product.name}</div><div className="text-xs text-muted">{r.product.category}</div></td>
                  <td className="tabular py-2.5 text-right">{num(r.qty)}</td>
                  <td className="tabular py-2.5 text-right">{arsCompact(r.revenue)}</td>
                  <td className="tabular py-2.5 text-right">{pct(r.marginPct, 0)}</td>
                  <td className="py-2.5 text-right"><Delta value={r.growth} /></td>
                  <td className="py-2.5 pl-4"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${Q_STYLE[r.quadrant]}`}>{r.quadrant}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function SortTh({ k, sort, setSort, children }: { k: SortKey; sort: SortKey; setSort: (k: SortKey) => void; children: string }) {
  return (
    <th className="py-2 text-right font-medium" aria-sort={sort === k ? "descending" : "none"}>
      <button type="button" onClick={() => setSort(k)} className={`uppercase tracking-wide ${sort === k ? "text-ink" : ""}`}>{children}{sort === k ? " ↓" : ""}</button>
    </th>
  );
}
