import { PROS, TREATMENTS, type Appointment, type State } from "../data/seed";
import { dow, nowMinutes, today, type DayKey } from "./dates";

// ---------- reglas de agenda ----------
export const treatment = (id: string) => TREATMENTS.find((t) => t.id === id)!;
export const pro = (id: string) => PROS.find((p) => p.id === id)!;
export const end = (a: Appointment) => a.start + treatment(a.treatmentId).duration;
export const active = (a: Appointment) => a.status !== "cancelado";

export function conflict(s: State, proId: string, date: DayKey, start: number, duration: number, ignoreId?: string): string | null {
  const p = pro(proId);
  if (!p.days.includes(dow(date))) return `${p.name} no atiende ese día`;
  if (start < p.from || start + duration > p.to) return "Fuera del horario del profesional";
  if (s.blocks.some((b) => b.proId === proId && b.date === date && start < b.end && start + duration > b.start)) return "Horario bloqueado";
  if (s.appointments.some((a) => a.id !== ignoreId && active(a) && a.proId === proId && a.date === date && start < end(a) && start + duration > a.start)) return "Se superpone con otro turno";
  return null;
}

export function freeSlots(s: State, proId: string, date: DayKey, duration: number): number[] {
  const p = pro(proId);
  const out: number[] = [];
  const minStart = date === today() ? nowMinutes() + 60 : 0;
  if (date < today()) return out;
  for (let m = p.from; m + duration <= p.to; m += 30) if (m >= minStart && !conflict(s, proId, date, m, duration)) out.push(m);
  return out;
}
