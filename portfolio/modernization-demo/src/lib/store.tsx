import { createContext, useContext, useEffect, useReducer, type ReactNode } from "react";
import { seed, type Op, type Order, type State } from "../data/domain";

const KEY = "ferro-demo:v1";
export type Action =
  | { type: "import"; orders: Order[]; meta: NonNullable<State["imported"]> }
  | { type: "op"; orderId: string; opIndex: number; status: Op["status"] }
  | { type: "rule"; rule: State["rule"] }
  | { type: "move"; id: string; dir: -1 | 1; order: string[] }
  | { type: "reset" };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "import":
      return { ...s, orders: [...s.orders, ...a.orders], imported: a.meta };
    case "op":
      return { ...s, orders: s.orders.map((o) => (o.id === a.orderId ? { ...o, ops: o.ops.map((op, i) => (i === a.opIndex ? { ...op, status: a.status } : op)) } : o)) };
    case "rule":
      return { ...s, rule: a.rule };
    case "move": {
      // Reordena según la secuencia que se ve en pantalla y guarda la prioridad manual.
      const seq = [...a.order]; const i = seq.indexOf(a.id); const j = i + a.dir;
      if (i < 0 || j < 0 || j >= seq.length) return s;
      [seq[i], seq[j]] = [seq[j], seq[i]];
      return { ...s, rule: "manual", orders: s.orders.map((o) => (seq.includes(o.id) ? { ...o, priority: seq.indexOf(o.id) } : o)) };
    }
    case "reset":
      return seed();
  }
}
function load(): State {
  try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw) as State; if (s.seededOn === new Date().toDateString()) return s; } } catch { /* sin almacenamiento */ }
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
