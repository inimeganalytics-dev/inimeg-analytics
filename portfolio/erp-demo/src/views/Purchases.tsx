import { useState } from "react";
import { SUPPLIERS, WAREHOUSES, type Wh } from "../data/seed";
import { dmy, low, money, totalStock } from "../lib/logic";
import { useStore } from "../lib/store";
import { inputCls } from "../lib/styles";
import { Btn, Card } from "../components/ui";

export function Purchases({ toast }: { toast: (m: string, k?: "ok" | "error") => void }) {
  const { state, dispatch } = useStore();
  const [wh, setWh] = useState<Wh>("central");
  // Sugerencia: llevar cada producto bajo mínimo a 2× el mínimo, agrupado por proveedor
  const pendingQty = (pid: string) => state.purchases.filter((p) => p.status === "enviada").flatMap((p) => p.items).filter((i) => i.productId === pid).reduce((s, i) => s + i.qty, 0);
  const groups = SUPPLIERS.map((s) => ({
    s,
    items: state.products.filter((p) => p.supplierId === s.id && low(p)).map((p) => ({ p, qty: Math.max(0, p.min * 2 - totalStock(p) - pendingQty(p.id)), onOrder: pendingQty(p.id) })).filter((x) => x.qty > 0 || x.onOrder > 0),
  })).filter((g) => g.items.length);
  return (
    <div className="space-y-4">
      <Card title="Sugerencia de compra" subtitle="Productos bajo el mínimo, llevados a 2 veces el mínimo y descontando lo que ya está pedido"
        action={<select className={`${inputCls} w-auto`} value={wh} onChange={(e) => setWh(e.target.value as Wh)} aria-label="Depósito de recepción">{WAREHOUSES.map((w) => <option key={w.id} value={w.id}>Recibir en {w.name}</option>)}</select>}>
        <div className="grid gap-3 lg:grid-cols-2">
          {groups.map(({ s, items }) => {
            const toOrder = items.filter((x) => x.qty > 0);
            const total = toOrder.reduce((t, x) => t + x.qty * x.p.cost, 0);
            return (
              <div key={s.id} className="rounded-lg border border-line p-3">
                <div className="flex items-center justify-between gap-2"><p className="font-semibold">{s.name}</p><span className="text-xs text-muted">Entrega en {s.leadDays} días</span></div>
                <ul className="mt-2 divide-y divide-line text-sm">
                  {items.map(({ p, qty, onOrder }) => <li key={p.id} className="flex justify-between gap-2 py-1.5"><span className="truncate">{p.name}</span><span className="tabular shrink-0 font-mono">{qty > 0 ? `${qty} ${p.unit}` : <span className="text-muted">pedido ({onOrder})</span>}</span></li>)}
                </ul>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-mono text-sm">{money(total)}</span>
                  <Btn variant="solid" disabled={!toOrder.length} onClick={() => { dispatch({ type: "po", supplierId: s.id, warehouse: wh, items: toOrder.map((x) => ({ productId: x.p.id, qty: x.qty, cost: x.p.cost })) }); toast(`Orden de compra enviada a ${s.name}`); }}>Generar orden</Btn>
                </div>
              </div>
            );
          })}
          {!groups.length && <p className="text-sm text-muted">No hay productos para reponer.</p>}
        </div>
      </Card>
      <Card pad={false} title="Órdenes de compra">
        <table className="w-full text-sm">
          <thead className="border-y border-line bg-soft text-left text-xs text-muted uppercase"><tr><th className="px-4 py-2 sm:px-5">Orden</th><th className="px-2 py-2">Proveedor</th><th className="px-2 py-2">Fecha</th><th className="px-2 py-2 text-right">Total</th><th className="px-4 py-2 text-right sm:px-5">Estado</th></tr></thead>
          <tbody className="divide-y divide-line">
            {[...state.purchases].reverse().map((po) => (
              <tr key={po.id}>
                <td className="px-4 py-2 font-mono text-xs sm:px-5">{po.number}<span className="block font-sans text-muted">{po.items.length} productos → {po.warehouse === "central" ? "Central" : "Norte"}</span></td>
                <td className="px-2 py-2">{SUPPLIERS.find((s) => s.id === po.supplierId)?.name}</td>
                <td className="px-2 py-2 font-mono text-xs">{dmy(po.date)}</td>
                <td className="tabular px-2 py-2 text-right font-mono">{money(po.items.reduce((t, i) => t + i.qty * i.cost, 0))}</td>
                <td className="px-4 py-2 text-right sm:px-5">{po.status === "recibida" ? <span className="font-semibold text-good">Recibida</span> : <Btn onClick={() => { dispatch({ type: "receive", id: po.id }); toast(`Mercadería de ${po.number} ingresada al stock`); }}>Recibir mercadería</Btn>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
