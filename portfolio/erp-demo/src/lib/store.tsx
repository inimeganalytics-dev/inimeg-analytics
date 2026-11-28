import { createContext, useContext, useEffect, useReducer, type ReactNode } from "react";
import { fakeCae, fmtNumber, letterFor, seed, type Doc, type Item, type Movement, type PurchaseOrder, type State, type Wh } from "../data/seed";
import { today } from "./logic";

const KEY = "norte-demo:v1";
const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

export type Action =
  | { type: "create"; customerId: string; items: Item[]; note?: string; newId: string }
  | { type: "advance"; id: string; warehouse?: Wh; newId: string }
  | { type: "annul"; id: string }
  | { type: "collect"; customerId: string; amount: number; method: string }
  | { type: "adjust"; productId: string; warehouse: Wh; qty: number; reason: string }
  | { type: "transfer"; productId: string; from: Wh; to: Wh; qty: number }
  | { type: "po"; supplierId: string; items: PurchaseOrder["items"]; warehouse: Wh }
  | { type: "receive"; id: string }
  | { type: "reset" };

function reducer(s: State, a: Action): State {
  const t = today();
  const counters = { ...s.counters };
  const next = (k: string) => (counters[k] = (counters[k] ?? 0) + 1);
  let seq = s.seq;
  const id = (p: string) => `${p}${seq++}`;
  const stockMove = (products: State["products"], moves: Movement[], productId: string, wh: Wh, qty: number, reason: string, docId?: string) => {
    moves.push({ id: id("m"), date: t, productId, warehouse: wh, qty, reason, docId });
    return products.map((p) => (p.id === productId ? { ...p, stock: { ...p.stock, [wh]: p.stock[wh] + qty } } : p));
  };
  switch (a.type) {
    case "create": {
      const doc: Doc = { id: a.newId, type: "presupuesto", number: fmtNumber("presupuesto", next("presupuesto")), date: t, customerId: a.customerId, items: a.items, status: "abierto", note: a.note };
      return { ...s, seq, counters, docs: [...s.docs, doc] };
    }
    case "advance": {
      const src = s.docs.find((d) => d.id === a.id);
      if (!src || src.status !== "abierto") return s;
      const customer = s.customers.find((c) => c.id === src.customerId)!;
      let products = s.products;
      const movements = [...s.movements];
      let doc: Doc;
      if (src.type === "presupuesto") doc = { ...src, id: a.newId, type: "pedido", number: fmtNumber("pedido", next("pedido")), date: t, parentId: src.id };
      else if (src.type === "pedido") {
        const wh = a.warehouse ?? "central";
        doc = { ...src, id: a.newId, type: "remito", number: fmtNumber("remito", next("remito")), date: t, parentId: src.id, warehouse: wh };
        for (const it of src.items) products = stockMove(products, movements, it.productId, wh, -it.qty, `Remito ${doc.number}`, doc.id);
      } else if (src.type === "remito") {
        const letter = letterFor(customer.iva);
        const r = Math.random;
        doc = { ...src, id: a.newId, type: "factura", letter, number: fmtNumber("factura", next(`factura_${letter}`), letter), date: t, parentId: src.id, cae: fakeCae(r), caeDue: addDays(t, 10), due: addDays(t, customer.terms) };
      } else return s;
      // la factura queda "abierta" hasta cobrarse; el resto pasa a "convertido"
      const docs = s.docs.map((d) => (d.id === src.id ? { ...d, status: "convertido" as const } : d));
      return { ...s, seq, counters, products, movements, docs: [...docs, { ...doc, status: "abierto" }] };
    }
    case "annul":
      return { ...s, docs: s.docs.map((d) => (d.id === a.id && (d.type === "presupuesto" || d.type === "pedido") ? { ...d, status: "anulado" } : d)) };
    case "collect": {
      const doc: Doc = { id: id("d"), type: "cobro", number: fmtNumber("cobro", next("cobro")), date: t, customerId: a.customerId, items: [], status: "abierto", amount: a.amount, method: a.method };
      return { ...s, seq, counters, docs: [...s.docs, doc] };
    }
    case "adjust": {
      const movements = [...s.movements];
      const products = stockMove(s.products, movements, a.productId, a.warehouse, a.qty, `Ajuste: ${a.reason}`);
      return { ...s, seq, products, movements };
    }
    case "transfer": {
      const movements = [...s.movements];
      let products = stockMove(s.products, movements, a.productId, a.from, -a.qty, "Transferencia entre depósitos");
      products = stockMove(products, movements, a.productId, a.to, a.qty, "Transferencia entre depósitos");
      return { ...s, seq, products, movements };
    }
    case "po": {
      const po: PurchaseOrder = { id: id("o"), number: fmtNumber("oc", next("oc")), supplierId: a.supplierId, date: t, items: a.items, status: "enviada", warehouse: a.warehouse };
      return { ...s, seq, counters, purchases: [...s.purchases, po] };
    }
    case "receive": {
      const po = s.purchases.find((p) => p.id === a.id);
      if (!po || po.status === "recibida") return s;
      const movements = [...s.movements];
      let products = s.products;
      for (const it of po.items) {
        products = stockMove(products, movements, it.productId, po.warehouse, it.qty, `Recepción ${po.number}`);
        products = products.map((p) => (p.id === it.productId ? { ...p, cost: it.cost } : p));
      }
      return { ...s, seq, products, movements, purchases: s.purchases.map((p) => (p.id === po.id ? { ...p, status: "recibida" } : p)) };
    }
    case "reset":
      return seed();
  }
}

function load(): State {
  try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw) as State; if (s.seededOn === today()) return s; } } catch { /* sin almacenamiento */ }
  return seed();
}
const Ctx = createContext<{ state: State; dispatch: (a: Action) => void } | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* modo privado */ } }, [state]);
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components -- hook junto a su provider
export function useStore() { const c = useContext(Ctx); if (!c) throw new Error("StoreProvider faltante"); return c; }
