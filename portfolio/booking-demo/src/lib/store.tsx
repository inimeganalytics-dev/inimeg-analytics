import { createContext, useContext, useEffect, useReducer, type ReactNode } from "react";
import { seed, type Appointment, type Block, type Patient, type State, type Status, type WaitItem } from "../data/seed";
import { today, type DayKey } from "./dates";

const KEY = "alba-demo:v2";

type Action =
  | { type: "book"; appt: Omit<Appointment, "id" | "createdAt">; patient?: Omit<Patient, "id"> }
  | { type: "status"; id: string; status: Status }
  | { type: "move"; id: string; date: DayKey; start: number; proId: string }
  | { type: "remind"; ids: string[] }
  | { type: "block"; block: Omit<Block, "id"> }
  | { type: "unblock"; id: string }
  | { type: "notes"; patientId: string; notes: string }
  | { type: "wait-add"; item: Omit<WaitItem, "id"> }
  | { type: "wait-remove"; id: string }
  | { type: "reset" };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "book": {
      let patients = s.patients, seq = s.seq, patientId = a.appt.patientId;
      if (a.patient) {
        const existing = s.patients.find((p) => p.email.toLowerCase() === a.patient!.email.toLowerCase() || p.phone.replace(/\D/g, "") === a.patient!.phone.replace(/\D/g, ""));
        if (existing) patientId = existing.id;
        else { patientId = `p${seq++}`; patients = [...patients, { ...a.patient, id: patientId }]; }
      }
      const appt: Appointment = { ...a.appt, patientId, id: `t${seq++}`, createdAt: today() };
      return { ...s, patients, seq, appointments: [...s.appointments, appt] };
    }
    case "status":
      return { ...s, appointments: s.appointments.map((x) => (x.id === a.id ? { ...x, status: a.status } : x)) };
    case "move":
      return { ...s, appointments: s.appointments.map((x) => (x.id === a.id ? { ...x, date: a.date, start: a.start, proId: a.proId, reminded: false } : x)) };
    case "remind":
      return { ...s, appointments: s.appointments.map((x) => (a.ids.includes(x.id) ? { ...x, reminded: true } : x)) };
    case "block": {
      const block = { ...a.block, id: `b${s.seq}` };
      return { ...s, seq: s.seq + 1, blocks: [...s.blocks, block] };
    }
    case "unblock":
      return { ...s, blocks: s.blocks.filter((b) => b.id !== a.id) };
    case "notes":
      return { ...s, patients: s.patients.map((p) => (p.id === a.patientId ? { ...p, notes: a.notes } : p)) };
    case "wait-add":
      return { ...s, seq: s.seq + 1, waitlist: [...s.waitlist, { ...a.item, id: `w${s.seq}` }] };
    case "wait-remove":
      return { ...s, waitlist: s.waitlist.filter((w) => w.id !== a.id) };
    case "reset":
      return seed();
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      // Los datos de ejemplo son relativos a hoy: si son de otro día, se regeneran.
      if (s.seededOn === today()) return s;
    }
  } catch { /* sin almacenamiento */ }
  return seed();
}

const Ctx = createContext<{ state: State; dispatch: (a: Action) => void } | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* modo privado */ } }, [state]);
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components -- hook junto a su provider
export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("StoreProvider faltante");
  return c;
}

