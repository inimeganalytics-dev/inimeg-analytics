// Datos ficticios de "Frío Sur", servicio técnico de climatización y refrigeración.
export type Tech = { id: string; name: string; initials: string; color: string; zone: string };
export type Equipment = { id: string; kind: string; brand: string; capacity: string; installed: string; location: string };
export type Client = { id: string; name: string; address: string; zone: string; phone: string; kind: "Hogar" | "Comercio" | "Empresa"; equipment: Equipment[] };
export type OType = "Instalación" | "Mantenimiento" | "Reparación" | "Urgencia";
export type OStatus = "nueva" | "asignada" | "en camino" | "en curso" | "finalizada" | "reprogramada";
export type PartUse = { partId: string; qty: number };
export type Order = {
  id: string; number: number; clientId: string; equipmentId: string; type: OType; problem: string; status: OStatus;
  techId?: string; date: string; time?: string; minutes: number; createdAt: string;
  checklist: Record<string, boolean>; diagnosis: string; parts: PartUse[]; photos: string[];
  signature?: string; signedBy?: string; startedAt?: string; finishedAt?: string; log: { at: string; text: string }[];
};
export type Part = { id: string; name: string; unit: string; price: number };
export type State = { seededOn: string; seq: number; techs: Tech[]; clients: Client[]; orders: Order[]; parts: Part[]; pending: string[]; lastSync: string; offlineSim: boolean };

function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const startOfDay = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

export const TECHS: Tech[] = [
  { id: "t1", name: "Ramiro Paz", initials: "RP", color: "#0284C7", zone: "Centro" },
  { id: "t2", name: "Daniela Coria", initials: "DC", color: "#7C3AED", zone: "Norte" },
  { id: "t3", name: "Hugo Villar", initials: "HV", color: "#059669", zone: "Sur" },
  { id: "t4", name: "Ezequiel Mora", initials: "EM", color: "#D97706", zone: "Oeste" },
];
export const PARTS: Part[] = [
  { id: "gas410", name: "Gas refrigerante R410A", unit: "kg", price: 38000 },
  { id: "gas32", name: "Gas refrigerante R32", unit: "kg", price: 34000 },
  { id: "cap35", name: "Capacitor 35 µF", unit: "u", price: 14500 },
  { id: "filtro", name: "Filtro de aire", unit: "u", price: 9800 },
  { id: "cano", name: "Caño de cobre 1/4 + 3/8", unit: "m", price: 21000 },
  { id: "aislante", name: "Aislante térmico", unit: "m", price: 3200 },
  { id: "control", name: "Control remoto universal", unit: "u", price: 18500 },
  { id: "placa", name: "Placa electrónica (reparación)", unit: "u", price: 96000 },
  { id: "bomba", name: "Bomba de condensado", unit: "u", price: 52000 },
  { id: "mensula", name: "Ménsulas para unidad exterior", unit: "par", price: 27000 },
];
export const CHECKLISTS: Record<OType, string[]> = {
  Instalación: ["Ubicación acordada con el cliente", "Ménsulas y unidad exterior fijadas", "Prueba de estanqueidad con nitrógeno", "Vacío realizado", "Prueba de funcionamiento frío/calor", "Explicación de uso al cliente"],
  Mantenimiento: ["Limpieza de filtros", "Limpieza de serpentina interior", "Limpieza de unidad exterior", "Control de presiones", "Control de drenaje", "Medición de temperatura de salida"],
  Reparación: ["Diagnóstico de la falla", "Control eléctrico", "Control de presiones", "Reemplazo de componentes", "Prueba de funcionamiento"],
  Urgencia: ["Diagnóstico de la falla", "Control eléctrico", "Control de presiones", "Solución aplicada", "Prueba de funcionamiento"],
};
const PROBLEMS: Record<OType, string[]> = {
  Instalación: ["Instalación de split nuevo en dormitorio", "Instalación de split en living", "Instalación de equipo en oficina", "Reubicación de unidad exterior"],
  Mantenimiento: ["Mantenimiento preventivo anual", "Limpieza antes del verano", "Mantenimiento trimestral contrato", "Control de cámara frigorífica"],
  Reparación: ["No enfría, sólo ventila", "Gotea agua dentro de la casa", "Hace ruido la unidad exterior", "Corta a los pocos minutos", "No enciende, luz parpadeando"],
  Urgencia: ["Cámara frigorífica sin frío, mercadería en riesgo", "Sala de servidores sin refrigeración", "Heladera comercial no enfría"],
};
const STREETS = ["Av. San Martín", "Belgrano", "Mitre", "Sarmiento", "Rivadavia", "Av. Colón", "Laprida", "Moreno", "Italia", "España", "Corrientes", "Urquiza", "Av. Pellegrini", "Tucumán"];
const ZONES = ["Centro", "Norte", "Sur", "Oeste"];
const PEOPLE = ["Marta Ibáñez", "Jorge Salinas", "Paula Correa", "Ricardo Funes", "Alejandra Paredes", "Sergio Vega", "Lorena Arias", "Claudio Bustos", "Mónica Rey", "Fernando Ledesma", "Gisela Toledo", "Oscar Quiroga", "Natalia Peralta", "Walter Domínguez"];
const BUSINESSES = ["Carnicería El Gaucho", "Heladería Polar", "Farmacia Del Parque", "Supermercado La Esquina", "Panadería San José", "Oficinas Delta Seguros", "Restaurante Fogón", "Hotel Costanera", "Laboratorio Bioanálisis Sur", "Colegio Nuevo Horizonte", "Data center Litoral Hosting", "Verdulería Los Hermanos", "Bar La Cueva", "Consultorios Salud Integral", "Fiambrería Don Pepe", "Gimnasio Fuerza"];

export function seed(): State {
  const r = mulberry32(4242);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const today = startOfDay();
  const clients: Client[] = [...PEOPLE.map((n) => ({ n, k: "Hogar" as const })), ...BUSINESSES.map((n, i) => ({ n, k: i % 3 === 0 ? ("Empresa" as const) : ("Comercio" as const) }))].map(({ n, k }, i) => {
    const eqN = k === "Hogar" ? 1 + Math.floor(r() * 2) : 1 + Math.floor(r() * 3);
    const cold = /Carnicería|Heladería|Supermercado|Fiambrería|Verdulería|Restaurante/.test(n);
    const dc = /Data center|Laboratorio/.test(n);
    return {
      id: `c${i + 1}`, name: n, kind: k, zone: ZONES[i % 4], address: `${pick(STREETS)} ${100 + Math.floor(r() * 3800)}`,
      phone: `+54 9 341 ${String(4000000 + Math.floor(r() * 5999999)).replace(/(\d{3})(\d{4})/, "$1-$2")}`,
      equipment: Array.from({ length: eqN }, (_, j) => {
        const kind = cold && j === 0 ? "Cámara frigorífica" : dc && j === 0 ? "Equipo de precisión" : k === "Empresa" && j === 1 ? "Central por conductos" : "Split frío/calor";
        return { id: `c${i + 1}e${j + 1}`, kind, brand: pick(["Surrey", "BGH", "LG", "Samsung", "Midea", "Carrier"]), capacity: kind === "Split frío/calor" ? pick(["2.250 fg", "3.000 fg", "4.500 fg", "6.000 fg"]) : kind === "Cámara frigorífica" ? "12 m³" : "5 TR", installed: String(2015 + Math.floor(r() * 10)), location: kind === "Split frío/calor" ? pick(["Living", "Dormitorio", "Oficina", "Salón", "Recepción"]) : pick(["Depósito", "Sala técnica", "Planta baja"]) };
      }),
    };
  });
  const orders: Order[] = [];
  let num = 4100;
  const mk = (date: Date, techId: string | undefined, time: string | undefined, status: OStatus, typeHint?: OType) => {
    const c = pick(clients);
    const eq = pick(c.equipment);
    const type: OType = typeHint ?? (eq.kind === "Cámara frigorífica" && r() < 0.4 ? "Urgencia" : pick(["Mantenimiento", "Mantenimiento", "Reparación", "Reparación", "Instalación"] as OType[]));
    const done = status === "finalizada";
    const list = CHECKLISTS[type];
    const created = addDays(date, -1 - Math.floor(r() * 4));
    const o: Order = {
      id: `o${num}`, number: num++, clientId: c.id, equipmentId: eq.id, type, problem: pick(PROBLEMS[type]), status, techId, date: iso(date), time, minutes: type === "Instalación" ? 150 : type === "Mantenimiento" ? 60 : 90,
      createdAt: created.toISOString(), checklist: Object.fromEntries(list.map((x) => [x, done])), diagnosis: "", parts: [], photos: [], log: [{ at: created.toISOString(), text: "Orden creada por la oficina" }],
    };
    if (techId) o.log.push({ at: created.toISOString(), text: `Asignada a ${TECHS.find((t) => t.id === techId)!.name}` });
    if (done) {
      const st = new Date(date); const [h, m] = (time ?? "09:00").split(":").map(Number); st.setHours(h, m + 10);
      o.startedAt = st.toISOString(); o.finishedAt = new Date(st.getTime() + o.minutes * 6e4 * (0.8 + r() * 0.5)).toISOString();
      o.diagnosis = type === "Mantenimiento" ? "Equipo funcionando correctamente. Se realizó limpieza completa y control de presiones dentro de rango." : type === "Instalación" ? "Instalación completada. Prueba de funcionamiento OK en frío y calor." : pick(["Capacitor de arranque defectuoso, se reemplazó.", "Pérdida de gas en abocardado, se rehízo unión y se recargó.", "Drenaje obstruido, se destapó y se colocó bomba de condensado.", "Placa con relé quemado, se reparó."]);
      o.parts = type === "Instalación" ? [{ partId: "cano", qty: 3 + Math.floor(r() * 3) }, { partId: "aislante", qty: 4 }, { partId: "mensula", qty: 1 }] : type === "Mantenimiento" ? (r() < 0.5 ? [{ partId: "filtro", qty: 1 }] : []) : [{ partId: pick(["cap35", "gas410", "gas32", "bomba", "placa"]), qty: 1 }];
      o.signedBy = c.kind === "Hogar" ? c.name : pick(["Encargado", "Responsable de mantenimiento", "Gerente"]) + " de " + c.name.split(" ")[0];
      o.signature = scribble(r);
      o.log.push({ at: o.startedAt, text: "Trabajo iniciado" }, { at: o.finishedAt, text: `Finalizada. Firmó ${o.signedBy}` });
    }
    orders.push(o);
    return o;
  };
  // Historial: últimos 20 días
  for (let d = 20; d >= 1; d--) {
    const day = addDays(today, -d);
    if (day.getDay() === 0) continue;
    for (const t of TECHS) {
      const n = day.getDay() === 6 ? 2 : 3 + Math.floor(r() * 2);
      const times = ["08:30", "10:30", "13:00", "15:00", "17:00"];
      for (let k = 0; k < n; k++) mk(day, t.id, times[k], r() < 0.06 ? "reprogramada" : "finalizada");
    }
  }
  // Hoy: agenda de cada técnico
  const now = new Date().getHours();
  for (const t of TECHS) {
    const times = ["08:30", "10:30", "13:00", "15:30", "17:30"];
    times.slice(0, t.id === "t4" ? 4 : 5).forEach((tm, k) => {
      const h = Number(tm.slice(0, 2));
      const st: OStatus = h + 2 <= now ? "finalizada" : h <= now ? "en curso" : k === times.findIndex((x) => Number(x.slice(0, 2)) > now) ? "en camino" : "asignada";
      mk(today, t.id, tm, t.id === "t1" ? (k === 0 && now >= 10 ? "finalizada" : "asignada") : st, t.id === "t2" && k === 1 ? "Instalación" : pick(["Mantenimiento", "Reparación", "Reparación"] as OType[]));
    });
  }
  // Sin asignar (incluye una urgencia) y próximos días
  mk(today, undefined, undefined, "nueva", "Urgencia");
  mk(today, undefined, undefined, "nueva");
  mk(addDays(today, 1), undefined, undefined, "nueva");
  for (let d = 1; d <= 4; d++) for (const t of TECHS) mk(addDays(today, d), t.id, pick(["08:30", "10:30", "13:00"]), "asignada");
  return { seededOn: new Date().toDateString(), seq: num, techs: TECHS, clients, orders, parts: PARTS, pending: [], lastSync: new Date().toISOString(), offlineSim: false };
}

/** Firma de ejemplo: un trazo SVG aleatorio. */
function scribble(r: () => number) {
  let x = 20, y = 60; let d = `M${x} ${y}`;
  for (let i = 0; i < 9; i++) { const nx = x + 18 + r() * 22; const ny = 30 + r() * 50; d += ` Q${(x + nx) / 2} ${ny - 30 + r() * 60} ${nx} ${ny}`; x = nx; y = ny; }
  return `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 100"><path d="${d}" fill="none" stroke="#0B2545" stroke-width="2.4" stroke-linecap="round"/></svg>`)}`;
}
