import { createContext, useContext, useEffect, useReducer, type ReactNode } from "react";
import { CHECKLISTS, seed, type OStatus, type OType, type Order, type State } from "../data/seed";

const KEY = "friosur-demo:v1";
type TechAction =
  | { type: "status"; id: string; status: OStatus; note?: string }
  | { type: "check"; id: string; item: string }
  | { type: "diagnosis"; id: string; text: string }
  | { type: "part"; id: string; partId: string; delta: number }
  | { type: "photo"; id: string; data: string }
  | { type: "unphoto"; id: string; index: number }
  | { type: "finish"; id: string; signature: string; signedBy: string };
export type Action =
  | (TechAction & { offline: boolean })
  | { type: "assign"; id: string; techId: string; date: string; time: string }
  | { type: "create"; clientId: string; equipmentId: string; otype: OType; problem: string; date: string }
  | { type: "sync" }
  | { type: "offlineSim"; on: boolean }
  | { type: "reset" };

const LABEL: Partial<Record<OStatus, string>> = { "en camino": "El técnico salió hacia el domicilio", "en curso": "Trabajo iniciado", reprogramada: "Reprogramada" };
function reducer(s: State, a: Action): State {
  const now = new Date().toISOString();
  const upd = (id: string, f: (o: Order) => Order) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? f(o) : o)) });
  const tech = (id: string, f: (o: Order) => Order, offline: boolean) => { const n = upd(id, f); return offline && !n.pending.includes(id) ? { ...n, pending: [...n.pending, id] } : n; };
  switch (a.type) {
    case "status":
      return tech(a.id, (o) => ({ ...o, status: a.status, startedAt: a.status === "en curso" ? now : o.startedAt, log: [...o.log, { at: now, text: `${LABEL[a.status] ?? a.status}${a.note ? `: ${a.note}` : ""}` }] }), a.offline);
    case "check":
      return tech(a.id, (o) => ({ ...o, checklist: { ...o.checklist, [a.item]: !o.checklist[a.item] } }), a.offline);
    case "diagnosis":
      return tech(a.id, (o) => ({ ...o, diagnosis: a.text }), a.offline);
    case "part":
      return tech(a.id, (o) => {
        const cur = o.parts.find((p) => p.partId === a.partId)?.qty ?? 0;
        const qty = Math.max(0, cur + a.delta);
        return { ...o, parts: qty ? (cur ? o.parts.map((p) => (p.partId === a.partId ? { ...p, qty } : p)) : [...o.parts, { partId: a.partId, qty }]) : o.parts.filter((p) => p.partId !== a.partId) };
      }, a.offline);
    case "photo":
      return tech(a.id, (o) => ({ ...o, photos: [...o.photos, a.data].slice(0, 4) }), a.offline);
    case "unphoto":
      return tech(a.id, (o) => ({ ...o, photos: o.photos.filter((_, i) => i !== a.index) }), a.offline);
    case "finish":
      return tech(a.id, (o) => ({ ...o, status: "finalizada", signature: a.signature, signedBy: a.signedBy, finishedAt: now, log: [...o.log, { at: now, text: `Finalizada. Firmó ${a.signedBy}` }] }), a.offline);
    case "assign": {
      const name = s.techs.find((t) => t.id === a.techId)?.name;
      return upd(a.id, (o) => ({ ...o, techId: a.techId, date: a.date, time: a.time, status: o.status === "nueva" || o.status === "reprogramada" ? "asignada" : o.status, log: [...o.log, { at: now, text: `Asignada a ${name} para el ${a.date.split("-").reverse().slice(0, 2).join("/")} a las ${a.time}` }] }));
    }
    case "create": {
      const o: Order = { id: `o${s.seq}`, number: s.seq, clientId: a.clientId, equipmentId: a.equipmentId, type: a.otype, problem: a.problem, status: "nueva", date: a.date, minutes: a.otype === "Instalación" ? 150 : 90, createdAt: now, checklist: Object.fromEntries(CHECKLISTS[a.otype].map((x) => [x, false])), diagnosis: "", parts: [], photos: [], log: [{ at: now, text: "Orden creada por la oficina" }] };
      return { ...s, seq: s.seq + 1, orders: [...s.orders, o] };
    }
    case "sync":
      return { ...s, pending: [], lastSync: now };
    case "offlineSim":
      return { ...s, offlineSim: a.on };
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
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* lleno o modo privado */ } }, [state]);
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components -- hook junto a su provider
export function useStore() { const c = useContext(Ctx); if (!c) throw new Error("StoreProvider faltante"); return c; }
