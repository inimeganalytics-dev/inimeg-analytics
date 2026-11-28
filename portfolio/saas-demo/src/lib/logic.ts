import { addDays, addMonths, iso, startOfDay, weekday, type Member, type Tenant } from "../data/seed";

export type MStatus = "al día" | "vence pronto" | "vencida" | "baja";
export function status(m: Member, today = iso(startOfDay())): MStatus {
  if (m.leftAt) return "baja";
  if (m.paidUntil < today) return "vencida";
  if (m.paidUntil <= iso(addDays(new Date(today + "T12:00:00"), 5))) return "vence pronto";
  return "al día";
}
export const STATUS_CLS: Record<MStatus, string> = {
  "al día": "bg-emerald-50 text-emerald-800 ring-emerald-200",
  "vence pronto": "bg-amber-50 text-amber-800 ring-amber-200",
  vencida: "bg-red-50 text-red-800 ring-red-200",
  baja: "bg-stone-100 text-stone-500 ring-stone-200",
};
export const money = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
export const usd = (n: number) => `USD ${n.toLocaleString("es-AR")}`;
export const dShort = (s: string) => new Date(s.length === 10 ? s + "T12:00:00" : s).toLocaleDateString("es-AR", { day: "numeric", month: "short" });
export const time = (s: string) => new Date(s).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Inicio de la semana (lunes) de una fecha. */
export const weekStart = (d = startOfDay()) => addDays(d, 1 - weekday(d));
export function visitsThisWeek(t: Tenant, memberId: string) {
  const ws = weekStart().toISOString();
  return t.checkins.filter((c) => c.memberId === memberId && c.ok && c.at >= ws).length;
}
export function checkAccess(t: Tenant, m: Member): { ok: boolean; reason: string; warn?: string } {
  const st = status(m);
  if (st === "baja") return { ok: false, reason: "El socio está dado de baja" };
  if (st === "vencida") return { ok: false, reason: `Cuota vencida desde el ${dShort(m.paidUntil)}` };
  const plan = t.plans.find((p) => p.id === m.planId);
  const today = iso(startOfDay());
  if (t.checkins.some((c) => c.memberId === m.id && c.ok && c.at.slice(0, 10) === today && Date.now() - Date.parse(c.at) < 3 * 3600e3)) return { ok: true, reason: "Ya ingresó hace menos de 3 horas", warn: "Reingreso" };
  if (plan?.perWeek && visitsThisWeek(t, m.id) >= plan.perWeek) return { ok: false, reason: `Ya usó las ${plan.perWeek} visitas semanales de su plan` };
  return { ok: true, reason: st === "vence pronto" ? `Habilitado. La cuota vence el ${dShort(m.paidUntil)}` : "Habilitado", warn: st === "vence pronto" ? "Vence pronto" : undefined };
}
export const extendPaid = (paidUntil: string, months: number) => addMonths(paidUntil < iso(startOfDay()) ? iso(startOfDay()) : paidUntil, months);
export function gymMrr(t: Tenant) {
  return t.members.filter((m) => status(m) !== "baja" && status(m) !== "vencida").reduce((s, m) => s + (t.plans.find((p) => p.id === m.planId)?.price ?? 0), 0);
}
