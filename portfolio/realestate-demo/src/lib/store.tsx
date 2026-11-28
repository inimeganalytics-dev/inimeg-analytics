import { createContext, useContext, useEffect, useReducer, type ReactNode } from "react";
import { seed, type Activity, type Lead, type PStatus, type Stage, type State } from "../data/seed";

const KEY = "lumen-demo:v1";
export type Action =
  | { type: "lead"; lead: Omit<Lead, "id" | "createdAt" | "activity" | "stage" | "agentId"> & { agentId: string } }
  | { type: "stage"; id: string; stage: Stage }
  | { type: "activity"; id: string; activity: Omit<Activity, "at"> }
  | { type: "assign"; id: string; agentId: string }
  | { type: "visit"; id: string; at: string }
  | { type: "property"; id: string; patch: { price?: number; status?: PStatus; featured?: boolean } }
  | { type: "fav"; id: string }
  | { type: "reset" };
const STAGE_LABEL: Record<Stage, string> = { nuevo: "Nuevo", contactado: "Contactado", visita: "Visita", oferta: "Oferta", cerrado: "Cerrado", perdido: "Perdido" };

function reducer(s: State, a: Action): State {
  const now = new Date().toISOString();
  const upd = (id: string, f: (l: Lead) => Lead) => ({ ...s, leads: s.leads.map((l) => (l.id === id ? f(l) : l)) });
  switch (a.type) {
    case "lead":
      return { ...s, seq: s.seq + 1, leads: [{ ...a.lead, id: `l${s.seq}`, createdAt: now, stage: "nuevo", activity: [{ at: now, kind: "consulta", text: `Consulta desde ${a.lead.source === "web" ? "el sitio web" : a.lead.source}: “${a.lead.message}”` }] }, ...s.leads] };
    case "stage":
      return upd(a.id, (l) => (l.stage === a.stage ? l : { ...l, stage: a.stage, activity: [...l.activity, { at: now, kind: "etapa", text: `Pasó a ${STAGE_LABEL[a.stage]}` }] }));
    case "activity":
      return upd(a.id, (l) => ({ ...l, stage: l.stage === "nuevo" && (a.activity.kind === "llamada" || a.activity.kind === "whatsapp") ? "contactado" : l.stage, activity: [...l.activity, { ...a.activity, at: now }] }));
    case "assign":
      return upd(a.id, (l) => ({ ...l, agentId: a.agentId }));
    case "visit":
      return upd(a.id, (l) => ({ ...l, visitAt: a.at, stage: l.stage === "nuevo" || l.stage === "contactado" ? "visita" : l.stage, activity: [...l.activity, { at: now, kind: "visita", text: `Visita agendada para el ${new Date(a.at).toLocaleString("es-AR", { weekday: "long", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}` }] }));
    case "property":
      return { ...s, properties: s.properties.map((p) => (p.id === a.id ? { ...p, ...a.patch } : p)) };
    case "fav":
      return { ...s, favorites: s.favorites.includes(a.id) ? s.favorites.filter((f) => f !== a.id) : [...s.favorites, a.id] };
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
