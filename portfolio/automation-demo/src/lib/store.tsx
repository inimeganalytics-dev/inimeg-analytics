import { createContext, useContext, useEffect, useReducer, type ReactNode } from "react";
import { seed, type Flow, type InboxDoc, type Run, type Settings, type State, type Step } from "../data/seed";
import type { Effects } from "./engine";

const KEY = "rios-demo:v1";
export type Action =
  | { type: "runDone"; run: Run; effects: Effects }
  | { type: "flow"; id: string; patch: Partial<Pick<Flow, "name" | "active" | "manualMinutes" | "description">> }
  | { type: "stepUpdate"; flowId: string; stepId: string; patch: Partial<Pick<Step, "label" | "enabled" | "config">> }
  | { type: "stepAdd"; flowId: string; index: number; kind: Step["kind"]; id: string }
  | { type: "stepRemove"; flowId: string; stepId: string }
  | { type: "stepMove"; flowId: string; stepId: string; dir: -1 | 1 }
  | { type: "task"; id: string }
  | { type: "settings"; patch: Partial<Settings> }
  | { type: "inbox"; docs: InboxDoc[] }
  | { type: "reset" };

const DEFAULTS: Partial<Record<Step["kind"], { label: string; config: Record<string, string> }>> = {
  filtro: { label: "Filtro", config: { condicion: "docs_pendientes" } },
  enviar_email: { label: "Enviar email", config: { asunto: "Novedades de {{cliente}}", plantilla: "Hola {{contacto}}, …" } },
  enviar_whatsapp: { label: "Enviar WhatsApp", config: { plantilla: "Hola {{contacto}}, …" } },
  crear_tarea: { label: "Crear tarea", config: { texto: "Revisar {{cliente}}" } },
  webhook: { label: "Webhook", config: {} },
  guardar_carpeta: { label: "Guardar en carpeta", config: { ruta: "Clientes/{{cliente}}/{{periodo}}/" } },
};

function reducer(s: State, a: Action): State {
  const updFlow = (id: string, f: (fl: Flow) => Flow) => ({ ...s, flows: s.flows.map((fl) => (fl.id === id ? f(fl) : fl)) });
  switch (a.type) {
    case "runDone": {
      const e = a.effects;
      return {
        ...s,
        runs: [a.run, ...s.runs].slice(0, 150),
        tasks: [...e.tasks, ...s.tasks],
        docs: [...s.docs, ...e.docs],
        inbox: s.inbox.filter((d) => !e.clearInbox.includes(d.id)),
        clients: e.newClient ? [...s.clients, e.newClient] : s.clients,
        recon: e.recon ?? s.recon,
      };
    }
    case "flow":
      return updFlow(a.id, (f) => ({ ...f, ...a.patch }));
    case "stepUpdate":
      return updFlow(a.flowId, (f) => ({ ...f, steps: f.steps.map((st) => (st.id === a.stepId ? { ...st, ...a.patch, config: { ...st.config, ...a.patch.config } } : st)) }));
    case "stepAdd": {
      const d = DEFAULTS[a.kind] ?? { label: a.kind, config: {} };
      const step: Step = { id: a.id, kind: a.kind, label: d.label, enabled: true, config: { ...d.config } };
      return updFlow(a.flowId, (f) => ({ ...f, steps: [...f.steps.slice(0, a.index), step, ...f.steps.slice(a.index)] }));
    }
    case "stepRemove":
      return updFlow(a.flowId, (f) => ({ ...f, steps: f.steps.filter((st) => st.id !== a.stepId) }));
    case "stepMove":
      return updFlow(a.flowId, (f) => {
        const i = f.steps.findIndex((st) => st.id === a.stepId); const j = i + a.dir;
        if (i < 0 || j < 0 || j >= f.steps.length) return f;
        const steps = [...f.steps]; [steps[i], steps[j]] = [steps[j], steps[i]];
        return { ...f, steps };
      });
    case "task":
      return { ...s, tasks: s.tasks.map((t) => (t.id === a.id ? { ...t, done: !t.done } : t)) };
    case "settings":
      return { ...s, settings: { ...s.settings, ...a.patch } };
    case "inbox":
      return { ...s, inbox: [...s.inbox, ...a.docs] };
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
