import { createContext, useContext, useEffect, useReducer, type ReactNode } from "react";
import { buildTenant, iso, seed, startOfDay, TEMPLATES, type Member, type Payment, type Plan, type SaasPlan, type State, type Tenant } from "../data/seed";
import { extendPaid } from "./logic";

const KEY = "pulso-demo:v1";
export type Action =
  | { type: "checkin"; tid: string; memberId: string; ok: boolean; reason?: string }
  | { type: "pay"; tid: string; memberId: string; months: number; method: Payment["method"] }
  | { type: "member"; tid: string; member: Pick<Member, "name" | "dni" | "phone" | "planId">; method: Payment["method"] }
  | { type: "book"; tid: string; classId: string; date: string; memberId: string }
  | { type: "unbook"; tid: string; bookingId: string }
  | { type: "attend"; tid: string; bookingId: string }
  | { type: "tenant"; tid: string; patch: Partial<Pick<Tenant, "name" | "color" | "saasPlan">> & { plans?: Plan[] } }
  | { type: "createTenant"; id: string; name: string; slug: string; template: number; color: string; city: string; saasPlan: SaasPlan }
  | { type: "reset" };

function tenantReducer(t: Tenant, a: Action): Tenant {
  const now = new Date().toISOString();
  const today = iso(startOfDay());
  switch (a.type) {
    case "checkin":
      return { ...t, checkins: [{ id: `${t.slug}x${t.seq}`, memberId: a.memberId, at: now, ok: a.ok, reason: a.reason }, ...t.checkins], seq: t.seq + 1 };
    case "pay": {
      const m = t.members.find((x) => x.id === a.memberId)!;
      const price = t.plans.find((p) => p.id === m.planId)?.price ?? 0;
      return {
        ...t, seq: t.seq + 1,
        members: t.members.map((x) => (x.id === a.memberId ? { ...x, paidUntil: extendPaid(x.paidUntil, a.months), leftAt: undefined } : x)),
        payments: [...t.payments, { id: `${t.slug}px${t.seq}`, memberId: a.memberId, date: today, amount: price * a.months, method: a.method, months: a.months }],
      };
    }
    case "member": {
      const id = `mx${t.seq}`;
      const num = Math.max(1000, ...t.members.map((m) => m.num)) + 1;
      const price = t.plans.find((p) => p.id === a.member.planId)?.price ?? 0;
      return {
        ...t, seq: t.seq + 1,
        members: [...t.members, { ...a.member, id, num, since: today, paidUntil: extendPaid(today, 1) }],
        payments: [...t.payments, { id: `${t.slug}px${t.seq}`, memberId: id, date: today, amount: price, method: a.method, months: 1 }],
      };
    }
    case "book":
      return { ...t, seq: t.seq + 1, bookings: [...t.bookings, { id: `${t.slug}bx${t.seq}`, classId: a.classId, date: a.date, memberId: a.memberId }] };
    case "unbook":
      return { ...t, bookings: t.bookings.filter((b) => b.id !== a.bookingId) };
    case "attend":
      return { ...t, bookings: t.bookings.map((b) => (b.id === a.bookingId ? { ...b, attended: !b.attended } : b)) };
    case "tenant":
      return { ...t, ...a.patch };
    default:
      return t;
  }
}
function reducer(s: State, a: Action): State {
  if (a.type === "reset") return seed();
  if (a.type === "createTenant") {
    const tpl = TEMPLATES[a.template];
    const base = buildTenant({ ...tpl, members: 0, ageMonths: 0 }, 1, a.template);
    const t: Tenant = { ...base, id: a.id, slug: a.slug, name: a.name, city: a.city, color: a.color, saasPlan: a.saasPlan, createdAt: iso(startOfDay()), members: [], bookings: [], payments: [], checkins: [] };
    return { ...s, tenants: [...s.tenants, t] };
  }
  if ("tid" in a) return { ...s, tenants: s.tenants.map((t) => (t.id === a.tid ? tenantReducer(t, a) : t)) };
  return s;
}
function load(): State {
  try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw) as State; if (s.seededOn === new Date().toDateString()) return s; } } catch { /* sin almacenamiento */ }
  return seed();
}
const Ctx = createContext<{ state: State; dispatch: (a: Action) => void } | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* modo privado o lleno */ } }, [state]);
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components -- hook junto a su provider
export function useStore() { const c = useContext(Ctx); if (!c) throw new Error("StoreProvider faltante"); return c; }
