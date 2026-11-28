// Datos ficticios de "Pulso", un SaaS para gimnasios, y de tres gimnasios clientes.
export type Plan = { id: string; name: string; price: number; perWeek: number | null };
export type Member = { id: string; num: number; name: string; dni: string; phone: string; planId: string; since: string; paidUntil: string; leftAt?: string };
export type ClassDef = { id: string; name: string; coach: string; weekday: number; time: string; minutes: number; capacity: number };
export type Booking = { id: string; classId: string; date: string; memberId: string; attended?: boolean };
export type Payment = { id: string; memberId: string; date: string; amount: number; method: "Efectivo" | "Transferencia" | "Débito automático" | "Mercado Pago"; months: number };
export type Checkin = { id: string; memberId: string; at: string; ok: boolean; reason?: string };
export type SaasPlan = "Inicial" | "Pro" | "Cadena";
export type Tenant = {
  id: string; slug: string; name: string; kind: string; city: string; color: string; saasPlan: SaasPlan; createdAt: string;
  plans: Plan[]; members: Member[]; classes: ClassDef[]; bookings: Booking[]; payments: Payment[]; checkins: Checkin[]; seq: number;
};
export type Summary = { id: string; name: string; city: string; saasPlan: SaasPlan; members: number; createdAt: string; lastActive: string };
export type State = { seededOn: string; tenants: Tenant[]; others: Summary[] };

export const SAAS_PRICE: Record<SaasPlan, number> = { Inicial: 29, Pro: 59, Cadena: 129 };
export const SAAS_LIMIT: Record<SaasPlan, string> = { Inicial: "hasta 150 socios", Pro: "hasta 600 socios, app del socio", Cadena: "varias sedes, socios ilimitados" };

function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const addMonths = (s: string, n: number) => { const d = new Date(s + "T12:00:00"); d.setMonth(d.getMonth() + n); return iso(d); };
export const startOfDay = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
export const weekday = (d: Date) => ((d.getDay() + 6) % 7) + 1; // 1 = lunes

const FIRST = ["Lucía", "Mateo", "Sofía", "Benjamín", "Valentina", "Joaquín", "Martina", "Tomás", "Catalina", "Santiago", "Emilia", "Thiago", "Isabella", "Lautaro", "Julieta", "Facundo", "Camila", "Agustín", "Florencia", "Nicolás", "Abril", "Franco", "Milagros", "Bruno", "Delfina", "Ramiro", "Pilar", "Ezequiel", "Antonella", "Gonzalo", "Rocío", "Matías", "Candela", "Iván", "Micaela", "Leandro"];
const LAST = ["Gómez", "Fernández", "Rodríguez", "López", "Martínez", "Díaz", "Pérez", "Sosa", "Romero", "Álvarez", "Torres", "Ruiz", "Ramírez", "Flores", "Acosta", "Benítez", "Medina", "Herrera", "Suárez", "Aguirre", "Giménez", "Molina", "Castro", "Ortiz", "Silva", "Núñez", "Luna", "Juárez", "Cabrera", "Ríos"];

type Template = { slug: string; name: string; kind: string; city: string; color: string; saasPlan: SaasPlan; ageMonths: number; members: number; plans: Plan[]; classes: Omit<ClassDef, "id">[] };
const week = (name: string, coach: string, days: number[], times: string[], minutes: number, capacity: number) => days.flatMap((d) => times.map((t) => ({ name, coach, weekday: d, time: t, minutes, capacity })));
export const TEMPLATES: Template[] = [
  {
    slug: "atlas", name: "Atlas Gym", kind: "Musculación y funcional", city: "Rosario", color: "#2563EB", saasPlan: "Pro", ageMonths: 14, members: 140,
    plans: [{ id: "p1", name: "Pase libre", price: 32000, perWeek: null }, { id: "p2", name: "3 veces por semana", price: 26000, perWeek: 3 }, { id: "p3", name: "2 veces por semana", price: 21000, perWeek: 2 }],
    classes: [...week("Funcional", "Nahuel", [1, 3, 5], ["08:00", "19:00"], 50, 18), ...week("Spinning", "Carla", [2, 4], ["07:30", "20:00"], 45, 20), ...week("GAP", "Carla", [1, 3], ["18:00"], 50, 16), ...week("Funcional", "Nahuel", [6], ["10:00"], 60, 22)],
  },
  {
    slug: "fuego", name: "Box Fuego", kind: "Entrenamiento cruzado", city: "Córdoba", color: "#E4572E", saasPlan: "Inicial", ageMonths: 8, members: 70,
    plans: [{ id: "p1", name: "Ilimitado", price: 38000, perWeek: null }, { id: "p2", name: "3 WOD por semana", price: 30000, perWeek: 3 }],
    classes: [...week("WOD", "Mauro", [1, 2, 3, 4, 5], ["07:00", "12:30", "18:30", "20:00"], 60, 14), ...week("Halterofilia", "Mauro", [2, 4], ["19:30"], 60, 10), ...week("Open box", "Sole", [6], ["10:00"], 90, 20)],
  },
  {
    slug: "prana", name: "Estudio Prana", kind: "Yoga y pilates", city: "Mendoza", color: "#7C9A6B", saasPlan: "Pro", ageMonths: 20, members: 55,
    plans: [{ id: "p1", name: "Libre", price: 29000, perWeek: null }, { id: "p2", name: "2 clases por semana", price: 19000, perWeek: 2 }, { id: "p3", name: "1 clase por semana", price: 11000, perWeek: 1 }],
    classes: [...week("Hatha yoga", "Inés", [1, 3, 5], ["09:00", "19:00"], 60, 12), ...week("Pilates mat", "Bruno", [2, 4], ["08:30", "18:00", "19:30"], 55, 10), ...week("Yin yoga", "Inés", [6], ["10:30"], 75, 14)],
  },
];

export function buildTenant(t: Template, seed: number, idx: number): Tenant {
  const r = mulberry32(seed);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const today = startOfDay();
  const created = iso(addDays(today, -Math.round(t.ageMonths * 30.4)));
  const classes: ClassDef[] = t.classes.map((c, i) => ({ ...c, id: `k${i + 1}` }));
  const members: Member[] = [];
  const payments: Payment[] = [];
  const total = Math.round(t.members * 1.25); // incluye bajas
  for (let i = 0; i < total; i++) {
    const sinceDays = Math.floor(r() ** 1.4 * (t.ageMonths * 30.4));
    const since = iso(addDays(today, -sinceDays));
    const plan = r() < 0.5 ? t.plans[0] : pick(t.plans);
    const left = i >= t.members && sinceDays > 40 ? iso(addDays(today, -Math.floor(r() * Math.min(sinceDays - 30, 170)))) : undefined;
    // Pagos mensuales desde el alta (o los últimos 4 meses)
    let d = since;
    const firstShown = iso(addDays(today, -125));
    let paidUntil = since;
    let n = 0;
    while (d <= iso(today) && (!left || d < left)) {
      const late = r() < 0.12;
      if (!left && d > iso(addDays(today, -12)) && r() < 0.32) break; // al día pero sin pagar este mes → vencido
      paidUntil = addMonths(d, 1);
      if (d >= firstShown) payments.push({ id: `${t.slug}pay${payments.length + 1}`, memberId: `m${i + 1}`, date: late ? iso(addDays(new Date(d + "T12:00:00"), 3 + Math.floor(r() * 6))) : d, amount: plan.price, method: pick(["Efectivo", "Transferencia", "Transferencia", "Débito automático", "Mercado Pago", "Mercado Pago"]), months: 1 });
      d = addMonths(d, 1); n++;
      if (n > 40) break;
    }
    members.push({
      id: `m${i + 1}`, num: 1001 + i, name: `${pick(FIRST)} ${pick(LAST)}`, dni: String(30000000 + Math.floor(r() * 16000000)).replace(/\B(?=(\d{3})+(?!\d))/g, "."),
      phone: `+54 9 ${["341", "351", "261"][idx]} ${String(4000000 + Math.floor(r() * 5999999)).replace(/(\d{3})(\d{4})/, "$1-$2")}`, planId: plan.id, since, paidUntil, leftAt: left,
    });
  }
  // Reservas y asistencias: últimos 14 días y próximos 6
  const bookings: Booking[] = [];
  const checkins: Checkin[] = [];
  const active = members.filter((m) => !m.leftAt);
  for (let off = -14; off <= 6; off++) {
    const day = addDays(today, off);
    const ds = iso(day);
    const dayClasses = classes.filter((c) => c.weekday === weekday(day));
    for (const c of dayClasses) {
      const hour = Number(c.time.slice(0, 2));
      const peak = hour >= 18 && hour <= 20 ? 0.95 : hour <= 8 ? 0.7 : 0.55;
      const fill = Math.min(c.capacity, Math.round(c.capacity * peak * (off > 0 ? 0.35 + 0.1 * (6 - off) : 0.7 + r() * 0.35)));
      const pool = [...active].sort(() => r() - 0.5).slice(0, fill);
      for (const m of pool) {
        const past = off < 0 || (off === 0 && hour < new Date().getHours());
        bookings.push({ id: `${t.slug}b${bookings.length + 1}`, classId: c.id, date: ds, memberId: m.id, attended: past ? r() < 0.88 : undefined });
      }
    }
    if (off <= 0) {
      const visits = Math.round(active.length * (weekday(day) === 7 ? 0.05 : weekday(day) === 6 ? 0.2 : 0.42));
      for (let k = 0; k < visits; k++) {
        const m = pick(active);
        const h = pick([7, 8, 9, 10, 12, 13, 17, 18, 18, 19, 19, 20, 20, 21]);
        if (off === 0 && h >= new Date().getHours()) continue;
        const at = new Date(day); at.setHours(h, Math.floor(r() * 59));
        const ok = m.paidUntil >= ds;
        checkins.push({ id: `${t.slug}c${checkins.length + 1}`, memberId: m.id, at: at.toISOString(), ok, reason: ok ? undefined : "Cuota vencida" });
      }
    }
  }
  checkins.sort((a, b) => b.at.localeCompare(a.at));
  return { id: `t${idx + 1}`, slug: t.slug, name: t.name, kind: t.kind, city: t.city, color: t.color, saasPlan: t.saasPlan, createdAt: created, plans: t.plans, members, classes, bookings, payments, checkins, seq: 1 };
}

const OTHERS: [string, string, SaasPlan, number, number][] = [
  ["Gimnasio Olimpo", "Santa Fe", "Pro", 310, 17], ["Kinetic Club", "Neuquén", "Cadena", 820, 11], ["Natación Delfines", "Paraná", "Inicial", 95, 5],
  ["Studio Barre", "Buenos Aires", "Inicial", 60, 3], ["Fit Norte", "Tucumán", "Pro", 240, 9], ["Escalada Vertical", "Bariloche", "Inicial", 80, 2], ["Dojo Kaizen", "La Plata", "Inicial", 45, 12],
];
export function seed(): State {
  const today = startOfDay();
  return {
    seededOn: new Date().toDateString(),
    tenants: TEMPLATES.map((t, i) => buildTenant(t, 7001 + i * 31, i)),
    others: OTHERS.map(([name, city, saasPlan, members, ageMonths], i) => ({ id: `o${i + 1}`, name, city, saasPlan, members, createdAt: iso(addDays(today, -Math.round(ageMonths * 30.4))), lastActive: addDays(today, -(i % 3)).toISOString() })),
  };
}
