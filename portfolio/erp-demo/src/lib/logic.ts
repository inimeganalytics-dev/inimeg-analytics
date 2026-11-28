import { docTotal, type Customer, type Doc, type Product, type State, type Wh } from "../data/seed";

export const money = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
export const moneyC = (n: number) => (Math.abs(n) >= 1e6 ? "$ " + (n / 1e6).toLocaleString("es-AR", { maximumFractionDigits: 1 }) + " M" : money(n));
export const dmy = (iso: string) => { const [y, m, d] = iso.split("-"); return `${d}/${m}/${y}`; };
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export const totalStock = (p: Product) => p.stock.central + p.stock.norte;
export const low = (p: Product) => totalStock(p) < p.min;
export const whLow = (p: Product, wh: Wh) => p.stock[wh] < p.min * (wh === "central" ? 0.6 : 0.4);

export type Account = { customer: Customer; invoiced: number; paid: number; balance: number; overdue: number; unpaid: { doc: Doc; pending: number; overdue: boolean }[]; oldestOverdueDays: number };

export function account(s: State, c: Customer): Account {
  const invoices = s.docs.filter((d) => d.type === "factura" && d.customerId === c.id && d.status !== "anulado").sort((a, b) => a.date.localeCompare(b.date));
  const paid = s.docs.filter((d) => d.type === "cobro" && d.customerId === c.id).reduce((x, d) => x + (d.amount ?? 0), 0);
  let pool = paid;
  const unpaid: Account["unpaid"] = [];
  const t = today();
  for (const inv of invoices) {
    const total = docTotal(inv);
    const applied = Math.min(pool, total);
    pool -= applied;
    if (total - applied > 0.5) unpaid.push({ doc: inv, pending: total - applied, overdue: (inv.due ?? inv.date) < t });
  }
  const invoiced = invoices.reduce((x, d) => x + docTotal(d), 0);
  const overdue = unpaid.filter((u) => u.overdue).reduce((x, u) => x + u.pending, 0);
  const oldest = unpaid.find((u) => u.overdue);
  const oldestOverdueDays = oldest ? Math.round((Date.parse(t) - Date.parse(oldest.doc.due ?? oldest.doc.date)) / 864e5) : 0;
  return { customer: c, invoiced, paid, balance: invoiced - paid, overdue, unpaid, oldestOverdueDays };
}

export function stockCheck(s: State, d: Doc, wh: Wh) {
  return d.items.map((i) => { const p = s.products.find((x) => x.id === i.productId)!; return { p, qty: i.qty, available: p.stock[wh], ok: p.stock[wh] >= i.qty }; });
}

export const NEXT: Record<string, { label: string; to: Doc["type"] } | undefined> = {
  presupuesto: { label: "Convertir en pedido", to: "pedido" },
  pedido: { label: "Generar remito y descontar stock", to: "remito" },
  remito: { label: "Emitir factura electrónica", to: "factura" },
};
