import { useMemo, useState } from "react";
import { SUPPLIERS, WAREHOUSES, type Product, type Wh } from "../data/seed";
import { dmy, low, money, totalStock, whLow } from "../lib/logic";
import { useStore } from "../lib/store";
import { inputCls } from "../lib/styles";
import { Btn, Card, Drawer } from "../components/ui";

export function Stock({ toast }: { toast: (m: string, k?: "ok" | "error") => void }) {
  const { state } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Todas");
  const [onlyLow, setOnlyLow] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const cats = useMemo(() => ["Todas", ...new Set(state.products.map((p) => p.category))], [state.products]);
  const list = state.products.filter((p) => (cat === "Todas" || p.category === cat) && (!onlyLow || low(p)) && (!q || `${p.name} ${p.sku} ${p.ean}`.toLowerCase().includes(q.toLowerCase())));
  const open = state.products.find((p) => p.id === openId) ?? null;
  return (
    <>
      <Card pad={false} title={`Productos (${list.length})`} action={
        <div className="flex flex-wrap items-center gap-2">
          <input className={`${inputCls} w-56`} placeholder="Buscar nombre, SKU o código" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar producto" />
          <select className={`${inputCls} w-auto`} value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Categoría">{cats.map((c) => <option key={c}>{c}</option>)}</select>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyLow} onChange={(e) => setOnlyLow(e.target.checked)} className="accent-[#14213D]" />Solo bajo mínimo</label>
        </div>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="border-y border-line bg-soft text-left text-xs tracking-wide text-muted uppercase">
              <tr><th className="px-4 py-2 font-semibold sm:px-5">Producto</th><th className="px-2 py-2 font-semibold">Categoría</th>{WAREHOUSES.map((w) => <th key={w.id} className="px-2 py-2 text-right font-semibold">{w.id === "central" ? "Central" : "Norte"}</th>)}<th className="px-2 py-2 text-right font-semibold">Total / mín.</th><th className="px-2 py-2 text-right font-semibold">Costo</th><th className="px-4 py-2 text-right font-semibold sm:px-5">Precio lista</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((p) => (
                <tr key={p.id} className="cursor-pointer hover:bg-soft" onClick={() => setOpenId(p.id)}>
                  <td className="px-4 py-2.5 sm:px-5"><button className="text-left font-medium hover:underline" onClick={() => setOpenId(p.id)}>{p.name}</button><div className="font-mono text-xs text-muted">{p.sku} · {p.ean}</div></td>
                  <td className="px-2 py-2.5 text-muted">{p.category}</td>
                  {WAREHOUSES.map((w) => <td key={w.id} className={`tabular px-2 py-2.5 text-right font-mono ${whLow(p, w.id) ? "text-warn" : ""}`}>{p.stock[w.id]}</td>)}
                  <td className="px-2 py-2.5 text-right"><span className={`tabular rounded px-1.5 py-0.5 font-mono font-semibold ${low(p) ? "bg-red-50 text-bad" : ""}`}>{totalStock(p)} / {p.min}</span></td>
                  <td className="tabular px-2 py-2.5 text-right font-mono">{money(p.cost)}</td>
                  <td className="tabular px-4 py-2.5 text-right font-mono sm:px-5">{money(p.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Drawer open={!!open} onClose={() => setOpenId(null)} title={open?.name ?? ""}>{open && <ProductDetail p={open} toast={toast} />}</Drawer>
    </>
  );
}

function ProductDetail({ p, toast }: { p: Product; toast: (m: string, k?: "ok" | "error") => void }) {
  const { state, dispatch } = useStore();
  const [adj, setAdj] = useState({ wh: "central" as Wh, qty: 0, reason: "Conteo físico" });
  const [tr, setTr] = useState({ from: "central" as Wh, qty: 0 });
  const moves = state.movements.filter((m) => m.productId === p.id).slice(-12).reverse();
  const to: Wh = tr.from === "central" ? "norte" : "central";
  return (
    <div className="space-y-5 text-sm">
      <div className="grid grid-cols-3 gap-2 text-center">
        {WAREHOUSES.map((w) => <div key={w.id} className="rounded-lg bg-soft p-3"><p className="font-mono text-xl font-semibold">{p.stock[w.id]}</p><p className="text-xs text-muted">{w.name}</p></div>)}
        <div className={`rounded-lg p-3 ${low(p) ? "bg-red-50" : "bg-soft"}`}><p className={`font-mono text-xl font-semibold ${low(p) ? "text-bad" : ""}`}>{p.min}</p><p className="text-xs text-muted">Mínimo</p></div>
      </div>
      <p className="text-muted">Proveedor: {SUPPLIERS.find((s) => s.id === p.supplierId)?.name} · Margen sobre costo: {(((p.price / p.cost) - 1) * 100).toFixed(0)} %</p>
      <fieldset className="rounded-lg border border-line p-3">
        <legend className="px-1 font-semibold">Transferir entre depósitos</legend>
        <div className="flex flex-wrap items-end gap-2">
          <select className={`${inputCls} w-auto`} value={tr.from} onChange={(e) => setTr({ ...tr, from: e.target.value as Wh })} aria-label="Desde">{WAREHOUSES.map((w) => <option key={w.id} value={w.id}>Desde {w.id === "central" ? "Central" : "Norte"}</option>)}</select>
          <input type="number" min={1} className={`${inputCls} w-24`} value={tr.qty || ""} onChange={(e) => setTr({ ...tr, qty: Number(e.target.value) })} placeholder="Cant." aria-label="Cantidad a transferir" />
          <Btn onClick={() => { if (tr.qty <= 0 || tr.qty > p.stock[tr.from]) return toast("Cantidad inválida o sin stock suficiente", "error"); dispatch({ type: "transfer", productId: p.id, from: tr.from, to, qty: tr.qty }); toast(`${tr.qty} ${p.unit} transferidos a ${to === "central" ? "Central" : "Norte"}`); setTr({ ...tr, qty: 0 }); }}>Transferir a {to === "central" ? "Central" : "Norte"}</Btn>
        </div>
      </fieldset>
      <fieldset className="rounded-lg border border-line p-3">
        <legend className="px-1 font-semibold">Ajuste de stock</legend>
        <div className="flex flex-wrap items-end gap-2">
          <select className={`${inputCls} w-auto`} value={adj.wh} onChange={(e) => setAdj({ ...adj, wh: e.target.value as Wh })} aria-label="Depósito">{WAREHOUSES.map((w) => <option key={w.id} value={w.id}>{w.id === "central" ? "Central" : "Norte"}</option>)}</select>
          <input type="number" className={`${inputCls} w-24`} value={adj.qty || ""} onChange={(e) => setAdj({ ...adj, qty: Number(e.target.value) })} placeholder="+/−" aria-label="Cantidad a ajustar" />
          <select className={`${inputCls} w-auto`} value={adj.reason} onChange={(e) => setAdj({ ...adj, reason: e.target.value })} aria-label="Motivo">{["Conteo físico", "Rotura", "Devolución de cliente", "Muestra"].map((r) => <option key={r}>{r}</option>)}</select>
          <Btn onClick={() => { if (!adj.qty || p.stock[adj.wh] + adj.qty < 0) return toast("Ajuste inválido", "error"); dispatch({ type: "adjust", productId: p.id, warehouse: adj.wh, qty: adj.qty, reason: adj.reason }); toast("Ajuste registrado"); setAdj({ ...adj, qty: 0 }); }}>Registrar</Btn>
        </div>
      </fieldset>
      <div>
        <h3 className="font-semibold">Últimos movimientos</h3>
        <ul className="mt-2 divide-y divide-line">
          {moves.map((m) => <li key={m.id} className="flex justify-between gap-3 py-1.5"><span>{dmy(m.date)} · {m.reason} <span className="text-muted">({m.warehouse === "central" ? "Central" : "Norte"})</span></span><span className={`tabular font-mono font-semibold ${m.qty < 0 ? "text-bad" : "text-good"}`}>{m.qty > 0 ? "+" : ""}{m.qty}</span></li>)}
          {!moves.length && <li className="py-2 text-muted">Sin movimientos registrados.</li>}
        </ul>
      </div>
    </div>
  );
}
