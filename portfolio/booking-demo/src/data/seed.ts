import { addDays, dow, today, type DayKey } from "../lib/dates";

export type Treatment = { id: string; name: string; duration: number; price: number; online: boolean };
export type Professional = { id: string; name: string; title: string; color: string; days: number[]; from: number; to: number; treatments: string[] };
export type Patient = { id: string; name: string; phone: string; email: string; insurance: string; since: DayKey; notes: string };
export type Status = "pendiente" | "confirmado" | "asistió" | "ausente" | "cancelado";
export type Source = "web" | "whatsapp" | "teléfono" | "recepción";
export type Appointment = { id: string; patientId: string; proId: string; treatmentId: string; date: DayKey; start: number; status: Status; source: Source; reminded: boolean; notes: string; createdAt: string };
export type Block = { id: string; proId: string; date: DayKey; start: number; end: number; reason: string };
export type WaitItem = { id: string; patientId: string; treatmentId: string; proId: string | null; pref: "mañana" | "tarde" | "cualquiera"; since: DayKey };
export type State = { appointments: Appointment[]; patients: Patient[]; blocks: Block[]; waitlist: WaitItem[]; seq: number; seededOn: DayKey };

export const CLINIC = { name: "Alba", tagline: "Odontología integral", address: "Av. Cabildo 2140, piso 3 · Belgrano", phone: "11 4000-0000" };

export const TREATMENTS: Treatment[] = [
  { id: "consulta", name: "Consulta y diagnóstico", duration: 30, price: 25000, online: true },
  { id: "limpieza", name: "Limpieza y fluoración", duration: 30, price: 32000, online: true },
  { id: "caries", name: "Arreglo de caries", duration: 60, price: 48000, online: false },
  { id: "orto", name: "Control de ortodoncia", duration: 30, price: 28000, online: true },
  { id: "blanq", name: "Blanqueamiento", duration: 60, price: 120000, online: true },
  { id: "endo", name: "Tratamiento de conducto", duration: 90, price: 180000, online: false },
  { id: "kids", name: "Odontopediatría", duration: 30, price: 26000, online: true },
  { id: "urgencia", name: "Urgencia", duration: 30, price: 35000, online: true },
];

export const PROS: Professional[] = [
  { id: "vr", name: "Dra. Valeria Romano", title: "Odontología general", color: "#3D7BD9", days: [1, 2, 3, 4, 5], from: 9 * 60, to: 15 * 60, treatments: ["consulta", "limpieza", "caries", "blanq", "urgencia"] },
  { id: "ma", name: "Dr. Martín Aguirre", title: "Ortodoncia", color: "#2FA37C", days: [1, 3, 5, 6], from: 13 * 60, to: 20 * 60, treatments: ["consulta", "orto"] },
  { id: "lp", name: "Dra. Lucía Paz", title: "Endodoncia", color: "#C46BD6", days: [2, 4], from: 10 * 60, to: 18 * 60, treatments: ["consulta", "caries", "endo", "urgencia"] },
  { id: "jf", name: "Dr. Joaquín Ferrer", title: "Odontopediatría", color: "#E58A2B", days: [1, 2, 4, 6], from: 9 * 60, to: 14 * 60, treatments: ["consulta", "kids", "limpieza"] },
];

export const INSURANCES = ["Particular", "Salud Plena", "MediRed", "Cobertura Norte", "OS Docentes (ficticia)"];

const FIRST = ["Sofía", "Mateo", "Valentina", "Benjamín", "Martina", "Santiago", "Catalina", "Tomás", "Julieta", "Lautaro", "Camila", "Joaquín", "Emma", "Bautista", "Lucía", "Felipe", "Mía", "Agustín", "Olivia", "Thiago", "Paula", "Nicolás", "Florencia", "Ignacio", "Renata", "Franco", "Delfina", "Gonzalo", "Abril", "Facundo", "Ana", "Diego", "Carla", "Ramiro", "Bianca", "Esteban", "Milagros", "Hernán", "Pilar", "Germán"];
const LAST = ["Fernández", "López", "Martínez", "Gómez", "Díaz", "Pérez", "Romero", "Sosa", "Álvarez", "Torres", "Ruiz", "Ramírez", "Flores", "Acosta", "Benítez", "Medina", "Herrera", "Suárez", "Aguirre", "Giménez", "Molina", "Castro", "Ortiz", "Silva", "Núñez", "Rojas", "Luna", "Juárez", "Cabrera", "Ríos"];

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function seed(): State {
  const r = rng(424242);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const t0 = today();
  const patients: Patient[] = Array.from({ length: 64 }, (_, i) => {
    const first = FIRST[i % FIRST.length], last = pick(LAST);
    const slug = `${first}.${last}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    return { id: `p${i + 1}`, name: `${first} ${last}`, phone: `11 5${Math.floor(100 + r() * 899)}-${Math.floor(1000 + r() * 8999)}`, email: `${slug}@correo.demo`, insurance: pick(INSURANCES), since: addDays(t0, -Math.floor(i % 6 === 0 ? r() * 28 : 30 + r() * 900)), notes: i % 7 === 0 ? "Alergia a la penicilina." : i % 11 === 0 ? "Prefiere turnos por la tarde." : "" };
  });
  const appointments: Appointment[] = [];
  const blocks: Block[] = [];
  let seq = 1;
  const busy = new Map<string, boolean>();
  for (let d = -56; d <= 21; d++) {
    const date = addDays(t0, d);
    const w = dow(date);
    for (const pro of PROS) {
      if (!pro.days.includes(w)) continue;
      // ocupación: más alta en el pasado reciente y la semana próxima
      const occ = d < 0 ? 0.72 : d <= 7 ? 0.62 - d * 0.02 : 0.35 - (d - 7) * 0.015;
      for (let m = pro.from; m < pro.to; ) {
        const trId = pick(pro.treatments);
        const tr = TREATMENTS.find((t) => t.id === trId)!;
        if (m + tr.duration > pro.to || r() > occ) { m += 30; continue; }
        const key = `${pro.id}-${date}-${m}`;
        if (busy.get(key)) { m += 30; continue; }
        for (let k = m; k < m + tr.duration; k += 30) busy.set(`${pro.id}-${date}-${k}`, true);
        let status: Status;
        // Recordatorios activados hace 4 semanas: el ausentismo baja de ~14 % a ~4 %
        if (d < 0) status = r() < (d < -28 ? 0.14 : 0.04) ? "ausente" : r() < 0.06 ? "cancelado" : "asistió";
        else if (d === 0) status = m + tr.duration < new Date().getHours() * 60 ? (r() < 0.1 ? "ausente" : "asistió") : r() < 0.75 ? "confirmado" : "pendiente";
        else status = d <= 2 ? (r() < 0.55 ? "confirmado" : "pendiente") : "pendiente";
        const src: Source = r() < 0.42 ? "web" : r() < 0.6 ? "whatsapp" : r() < 0.85 ? "teléfono" : "recepción";
        appointments.push({ id: `t${seq++}`, patientId: pick(patients).id, proId: pro.id, treatmentId: tr.id, date, start: m, status, source: src, reminded: d < 0 || (d <= 1 && status === "confirmado"), notes: "", createdAt: addDays(date, -Math.floor(2 + r() * 20)) });
        m += tr.duration;
      }
    }
  }
  // La antigüedad del paciente no puede ser posterior a su primer turno
  for (const a of appointments) { const p = patients.find((x) => x.id === a.patientId)!; if (a.createdAt < p.since) p.since = a.createdAt; }
  // Bloqueo de ejemplo: congreso de la Dra. Paz
  const nextThu = (() => { let k = addDays(t0, 7); while (dow(k) !== 4) k = addDays(k, 1); return k; })();
  blocks.push({ id: `b${seq++}`, proId: "lp", date: nextThu, start: 10 * 60, end: 18 * 60, reason: "Congreso de endodoncia" });
  for (let i = appointments.length - 1; i >= 0; i--) if (appointments[i].proId === "lp" && appointments[i].date === nextThu) appointments.splice(i, 1);
  const waitlist: WaitItem[] = [
    { id: `w${seq++}`, patientId: "p5", treatmentId: "blanq", proId: "vr", pref: "mañana", since: addDays(t0, -6) },
    { id: `w${seq++}`, patientId: "p12", treatmentId: "orto", proId: "ma", pref: "tarde", since: addDays(t0, -3) },
    { id: `w${seq++}`, patientId: "p23", treatmentId: "endo", proId: "lp", pref: "cualquiera", since: addDays(t0, -9) },
    { id: `w${seq++}`, patientId: "p31", treatmentId: "kids", proId: null, pref: "mañana", since: addDays(t0, -1) },
  ];
  return { appointments, patients, blocks, waitlist, seq, seededOn: t0 };
}
