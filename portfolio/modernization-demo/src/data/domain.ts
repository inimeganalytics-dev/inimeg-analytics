// Metalúrgica Ferro (ficticia): catálogo, órdenes, importación de la planilla y planificación por máquina.
import type { Cell } from "../lib/xlsx";

export type WC = { id: string; name: string; hoursPerDay: number; color: string };
export type RouteStep = { wc: string; setup: number; perUnit: number };
export type Product = { id: string; name: string; aliases: string[]; material: string; route: RouteStep[] };
export type Op = { wc: string; hours: number; status: "pendiente" | "en curso" | "hecha" };
export type Order = { id: string; number: number; client: string; productId: string; qty: number; due: string; notes: string; priority: number; source: "sistema" | "planilla"; ops: Op[]; createdAt: string };
export type State = { seededOn: string; orders: Order[]; rule: "entrega" | "manual"; imported: { at: string; file: string; count: number; fixed: number; skipped: number } | null };

export const WCS: WC[] = [
  { id: "laser", name: "Corte láser", hoursPerDay: 16, color: "#EA580C" },
  { id: "plegado", name: "Plegado", hoursPerDay: 8, color: "#0EA5E9" },
  { id: "soldadura", name: "Soldadura", hoursPerDay: 16, color: "#8B5CF6" },
  { id: "pintura", name: "Pintura", hoursPerDay: 8, color: "#10B981" },
  { id: "armado", name: "Armado y control", hoursPerDay: 8, color: "#F59E0B" },
];
export const PRODUCTS: Product[] = [
  { id: "SM-120", name: "Soporte de motor SM-120", aliases: ["soporte motor", "soporte de motor", "sm120", "sm-120"], material: "Chapa 6,35 mm", route: [{ wc: "laser", setup: 0.5, perUnit: 0.06 }, { wc: "plegado", setup: 0.5, perUnit: 0.05 }, { wc: "soldadura", setup: 0.3, perUnit: 0.18 }, { wc: "pintura", setup: 0.5, perUnit: 0.04 }] },
  { id: "BP-300", name: "Bandeja portacables 300 mm", aliases: ["bandeja 300", "bandeja portacables", "portacables 300", "bp300"], material: "Chapa galv. 1,6 mm", route: [{ wc: "laser", setup: 0.4, perUnit: 0.02 }, { wc: "plegado", setup: 0.6, perUnit: 0.03 }, { wc: "armado", setup: 0.2, perUnit: 0.01 }] },
  { id: "GE-600", name: "Gabinete eléctrico 600×400", aliases: ["gabinete", "gabinete 600", "gabinete electrico", "ge600"], material: "Chapa 1,6 mm", route: [{ wc: "laser", setup: 0.5, perUnit: 0.12 }, { wc: "plegado", setup: 0.8, perUnit: 0.15 }, { wc: "soldadura", setup: 0.3, perUnit: 0.25 }, { wc: "pintura", setup: 0.5, perUnit: 0.12 }, { wc: "armado", setup: 0.3, perUnit: 0.3 }] },
  { id: "TS-2", name: "Tolva para silo TS-2", aliases: ["tolva", "tolva silo", "ts2", "ts-2"], material: "Chapa 3,2 mm", route: [{ wc: "laser", setup: 0.6, perUnit: 0.6 }, { wc: "plegado", setup: 0.8, perUnit: 0.9 }, { wc: "soldadura", setup: 0.5, perUnit: 3.2 }, { wc: "pintura", setup: 0.5, perUnit: 0.8 }] },
  { id: "BR-15", name: "Baranda modular 1,5 m", aliases: ["baranda", "baranda 1.5", "baranda modular", "br15"], material: "Caño 40×40", route: [{ wc: "laser", setup: 0.3, perUnit: 0.05 }, { wc: "soldadura", setup: 0.3, perUnit: 0.35 }, { wc: "pintura", setup: 0.5, perUnit: 0.1 }] },
  { id: "CH-AC", name: "Chasis para acoplado", aliases: ["chasis", "chasis acoplado", "bastidor"], material: "Perfil UPN 120", route: [{ wc: "laser", setup: 0.8, perUnit: 1.5 }, { wc: "soldadura", setup: 1, perUnit: 9 }, { wc: "pintura", setup: 1, perUnit: 2.5 }, { wc: "armado", setup: 0.5, perUnit: 2 }] },
  { id: "ET-01", name: "Estructura de tablero ET-01", aliases: ["estructura tablero", "estructura", "et01", "et-01"], material: "Perfil C 80", route: [{ wc: "laser", setup: 0.4, perUnit: 0.2 }, { wc: "plegado", setup: 0.5, perUnit: 0.2 }, { wc: "soldadura", setup: 0.4, perUnit: 0.8 }, { wc: "pintura", setup: 0.5, perUnit: 0.25 }] },
];
export const CLIENTS = ["Agro Pampa SA", "Tableros del Litoral SRL", "Constructora Ribera SA", "Silos Rafaela SA", "Frigorífico San Jorge SA", "Acoplados del Sur SRL", "Electromecánica Funes SRL", "Montajes Paraná SA"];

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const startOfDay = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export function workdays(n: number, from = startOfDay()): Date[] {
  const out: Date[] = []; let d = new Date(from);
  while (out.length < n) { if (d.getDay() !== 0 && d.getDay() !== 6) out.push(new Date(d)); d = addDays(d, 1); }
  return out;
}
export const product = (id: string) => PRODUCTS.find((p) => p.id === id)!;
export const buildOps = (productId: string, qty: number): Op[] => product(productId).route.map((r) => ({ wc: r.wc, hours: Math.round((r.setup + r.perUnit * qty) * 10) / 10, status: "pendiente" }));

export function seed(): State {
  const days = workdays(30);
  const mk = (n: number, client: string, pid: string, qty: number, dueIdx: number, done: number, current: boolean, priority: number): Order => {
    const ops = buildOps(pid, qty).map((o, i) => ({ ...o, status: i < done ? "hecha" : i === done && current ? "en curso" : "pendiente" }) as Op);
    return { id: `p${n}`, number: n, client, productId: pid, qty, due: iso(days[dueIdx]), notes: "", priority, source: "sistema", ops, createdAt: addDays(startOfDay(), -10).toISOString() };
  };
  return {
    seededOn: new Date().toDateString(), rule: "entrega", imported: null,
    orders: [
      mk(2381, "Silos Rafaela SA", "TS-2", 6, 4, 2, true, 1),
      mk(2384, "Tableros del Litoral SRL", "GE-600", 40, 3, 1, true, 2),
      mk(2386, "Agro Pampa SA", "SM-120", 120, 2, 3, true, 3),
      mk(2389, "Constructora Ribera SA", "BR-15", 60, 6, 1, false, 4),
      mk(2390, "Acoplados del Sur SRL", "CH-AC", 2, 8, 1, true, 5),
      mk(2392, "Electromecánica Funes SRL", "BP-300", 200, 5, 0, true, 6),
      mk(2393, "Montajes Paraná SA", "ET-01", 24, 7, 0, false, 7),
      mk(2377, "Frigorífico San Jorge SA", "BR-15", 30, 0, 3, false, 0),
    ],
  };
}

// --- Planilla de ejemplo: así llevaba los pedidos la oficina (con los errores típicos) ---
export function exampleSheet(): Cell[][] {
  const d = workdays(25);
  const dmy = (x: Date) => `${String(x.getDate()).padStart(2, "0")}/${String(x.getMonth() + 1).padStart(2, "0")}/${x.getFullYear()}`;
  const serial = (x: Date) => Math.round((Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) - Date.UTC(1899, 11, 30)) / 864e5);
  return [
    ["PEDIDOS 2026 - NO BORRAR FILAS", null, null, null, null, null, null],
    ["N° Pedido", "Cliente", "Producto", "Cant.", "Entrega", "Material", "Obs"],
    [2401, "AGROPAMPA S.A.", "soporte motor", 80, dmy(d[6]), "chapa 1/4", "mismo plano que el anterior"],
    [2402, "Tableros del Litoral", "Gabinete 600", 25, dmy(d[9]), "", "pintura gris RAL 7035"],
    [2403, "Silos Rafaela", "Tolva silo", 4, serial(d[12]), "chapa 1/8", ""],
    [2404, "Constructora Ribera SA", "baranda 1.5", 120, dmy(d[11]), "caño 40x40", "entregar en obra"],
    [2405, "Electromecanica Funes", "bandeja 300", 350, dmy(d[8]), "galvanizada", ""],
    [2406, "Montajes Paraná", "Estructura tablero", 16, "a confirmar", "", "llamar a Pablo"],
    [2407, "Acoplados del Sur", "chasis acoplado", 1, dmy(d[14]), "UPN 120", "urgente!!"],
    [2404, "Constructora Ribera SA", "baranda 1.5", 120, dmy(d[11]), "caño 40x40", "entregar en obra"],
    [2408, "Frigorifico San Jorge", "baranda modular", 45, dmy(d[10]), "", ""],
    [2409, "Agro Pampa SA", "Soporte de motor", null, dmy(d[13]), "", "cantidad a definir"],
    [2410, "Tableros del Litoral SRL", "bandeja portacables", 150, `${d[15].getDate()}/${d[15].getMonth() + 1}/${String(d[15].getFullYear()).slice(2)}`, "", ""],
    [2411, "Silos Rafaela SA", "tolva TS2", 3, dmy(d[18]), "", ""],
    [2412, "Herrería López", "rejas a medida", 10, dmy(d[9]), "", "ver si lo hacemos"],
    [2413, "Electromecánica Funes SRL", "gabinete electrico", 30, dmy(d[16]), "", ""],
    [2414, "Montajes Parana S.A.", "estructura ET01", 20, `32/${d[16].getMonth() + 1}/${d[16].getFullYear()}`, "", ""],
    [2415, "AGRO PAMPA", "SM120", 60, dmy(d[19]), "", ""],
    [null, null, null, null, null, null, null],
    ["TOTAL", null, null, null, null, null, null],
  ];
}

// --- Importación ---
export type Issue = { level: "info" | "warn" | "error"; text: string };
export type Draft = { row: number; number: number | null; clientRaw: string; client: string; productRaw: string; productId: string; qty: number | null; dueRaw: string; due: string; notes: string; issues: Issue[]; include: boolean };
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\b(s\.?a\.?|s\.?r\.?l\.?|hnos\.?)$/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const squash = (s: string) => norm(s).replace(/\b(sa|srl)\b/g, "").replace(/\s+/g, "");
function lev(a: string, b: string) { const m = a.length, n = b.length; const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
export function matchClient(raw: string): string | null {
  const s = squash(raw); if (!s) return null;
  for (const c of CLIENTS) if (squash(c) === s) return c;
  const best = CLIENTS.map((c) => ({ c, d: lev(squash(c), s) })).sort((a, b) => a.d - b.d)[0];
  return best.d <= 3 ? best.c : null;
}
export function matchProduct(raw: string): { id: string; exact: boolean } | null {
  const s = norm(raw); if (!s) return null;
  for (const p of PRODUCTS) if (norm(p.name) === s || p.aliases.some((a) => norm(a) === s) || norm(p.id) === s) return { id: p.id, exact: true };
  const toks = new Set(s.split(" "));
  const scored = PRODUCTS.map((p) => { const pt = new Set([...norm(p.name).split(" "), ...p.aliases.flatMap((a) => norm(a).split(" "))]); const hit = [...toks].filter((t) => pt.has(t)).length; return { id: p.id, score: hit / toks.size }; }).sort((a, b) => b.score - a.score)[0];
  return scored.score >= 0.5 ? { id: scored.id, exact: false } : null;
}
export function parseDate(v: Cell): string | null {
  if (typeof v === "number" && v > 30000 && v < 80000) { const d = new Date(Date.UTC(1899, 11, 30) + v * 864e5); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`; }
  const s = String(v ?? "").trim();
  let m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})$/);
  if (m) { const [dd, mm] = [Number(m[1]), Number(m[2])]; const yy = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]); const d = new Date(yy, mm - 1, dd); return d.getDate() === dd && d.getMonth() === mm - 1 ? iso(d) : null; }
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}
const HEAD: Record<string, string[]> = { number: ["pedido", "n pedido", "nro", "numero"], client: ["cliente", "razon social"], product: ["producto", "pieza", "articulo", "descripcion"], qty: ["cant", "cantidad", "unidades"], due: ["entrega", "fecha entrega", "fecha"], notes: ["obs", "observaciones", "notas", "comentarios"] };
export function analyze(rows: Cell[][], existing: Order[]): { drafts: Draft[]; headerRow: number; columns: Record<string, string>; ignored: number } {
  const headerRow = rows.findIndex((r) => r.filter((c) => typeof c === "string" && Object.values(HEAD).some((ks) => ks.some((k) => norm(c) === k || norm(c).startsWith(k)))).length >= 3);
  if (headerRow < 0) throw new Error("No encontré la fila de títulos. Se esperan columnas como Pedido, Cliente, Producto, Cantidad y Entrega.");
  const heads = rows[headerRow].map((c) => norm(String(c ?? "")));
  const col: Record<string, number> = {}; const columns: Record<string, string> = {};
  for (const [k, ks] of Object.entries(HEAD)) { const i = heads.findIndex((h) => ks.some((x) => h === x || h.startsWith(x))); if (i >= 0) { col[k] = i; columns[k] = String(rows[headerRow][i]); } }
  const seen = new Set<number>(); const drafts: Draft[] = []; let ignored = 0;
  rows.slice(headerRow + 1).forEach((r, i) => {
    const get = (k: string) => (col[k] === undefined ? null : r[col[k]] ?? null);
    const clientRaw = String(get("client") ?? "").trim(); const productRaw = String(get("product") ?? "").trim();
    if (!clientRaw && !productRaw) { ignored++; return; }
    const issues: Issue[] = [];
    const numRaw = get("number"); const number = numRaw === null || numRaw === "" ? null : Number(numRaw);
    const client = matchClient(clientRaw);
    if (!client) issues.push({ level: "warn", text: "Cliente nuevo: se dará de alta" }); else if (client !== clientRaw) issues.push({ level: "info", text: `Cliente unificado: “${clientRaw}” → ${client}` });
    const p = matchProduct(productRaw);
    if (!p) issues.push({ level: "error", text: `Producto “${productRaw}” no está en el catálogo: la fila queda sin cargar hasta que elijas uno` }); else if (!p.exact) issues.push({ level: "warn", text: `Producto interpretado como ${product(p.id).name}` }); else if (norm(product(p.id).name) !== norm(productRaw)) issues.push({ level: "info", text: `Producto: ${product(p.id).name}` });
    const q = get("qty"); const qty = typeof q === "number" ? q : q && !isNaN(Number(q)) ? Number(q) : null;
    if (!qty || qty <= 0) issues.push({ level: "error", text: "Falta la cantidad" });
    const dueCell = get("due"); const due = parseDate(dueCell);
    if (!due) issues.push({ level: "error", text: `Fecha de entrega inválida: “${dueCell ?? ""}”` }); else if (typeof dueCell === "number") issues.push({ level: "info", text: "Fecha en formato de Excel convertida" });
    let dup = false;
    if (number !== null) {
      if (seen.has(number)) { issues.push({ level: "error", text: `Pedido ${number} repetido en la planilla` }); dup = true; }
      else if (existing.some((o) => o.number === number)) { issues.push({ level: "error", text: `El pedido ${number} ya está en el sistema` }); dup = true; }
      seen.add(number);
    } else issues.push({ level: "warn", text: "Sin número de pedido: se asigna uno" });
    drafts.push({ row: headerRow + i + 2, number, clientRaw, client: client ?? clientRaw, productRaw, productId: p?.id ?? "", qty, dueRaw: String(dueCell ?? ""), due: due ?? "", notes: String(get("notes") ?? ""), issues, include: !dup && !(p === null) });
  });
  return { drafts, headerRow, columns, ignored };
}
export const draftErrors = (d: Draft) => [!d.productId && "producto", (!d.qty || d.qty <= 0) && "cantidad", !d.due && "fecha"].filter(Boolean) as string[];

export function parseCsv(text: string): Cell[][] {
  const lines = text.replace(new RegExp("^" + String.fromCharCode(0xfeff)), "").split(/\r?\n/);
  const head = lines.find((l) => l.trim()) ?? "";
  const sep = [";", "\t", ","].sort((a, b) => head.split(b).length - head.split(a).length)[0];
  return lines.map((l) => { const out: string[] = []; let cur = "", q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === sep && !q) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out.map((c): Cell => { const t = c.trim(); return t === "" ? null : /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : t; }); });
}

// --- Planificación: secuencia por máquina (regla de fecha de entrega o prioridad manual) ---
export type Slot = { orderId: string; opIndex: number; wc: string; start: number; end: number; status: Op["status"] };
export function schedule(orders: Order[], rule: State["rule"], days: Date[]) {
  const active = orders.filter((o) => o.ops.some((op) => op.status !== "hecha"));
  const sorted = [...active].sort((a, b) => (rule === "manual" ? a.priority - b.priority : 0) || a.due.localeCompare(b.due) || a.number - b.number);
  // Hora actual dentro de la jornada (7 a 23 h para láser y soldadura con dos turnos; 7 a 15 el resto): avance del día de hoy
  const isWorkday = iso(days[0]) === iso(startOfDay());
  const nowFrac = isWorkday ? Math.min(1, Math.max(0, (new Date().getHours() + new Date().getMinutes() / 60 - 7) / 8)) : 0;
  const free: Record<string, number> = Object.fromEntries(WCS.map((w) => [w.id, nowFrac]));
  const slots: Slot[] = [];
  const finish: Record<string, number> = {};
  for (const o of sorted) {
    let ready = nowFrac;
    o.ops.forEach((op, i) => {
      if (op.status === "hecha") return;
      const wc = WCS.find((w) => w.id === op.wc)!;
      const start = Math.max(ready, free[op.wc]);
      const end = start + op.hours / wc.hoursPerDay;
      slots.push({ orderId: o.id, opIndex: i, wc: op.wc, start, end, status: op.status });
      free[op.wc] = end; ready = end;
    });
    finish[o.id] = ready;
  }
  const dueIdx = (due: string) => { const i = days.findIndex((d) => iso(d) >= due); return i < 0 ? days.length : i + (iso(days[i]) === due ? 1 : 0); };
  const late = Object.fromEntries(active.map((o) => [o.id, finish[o.id] > dueIdx(o.due) + 1e-6]));
  const load = Object.fromEntries(WCS.map((w) => [w.id, slots.filter((s) => s.wc === w.id && s.start < 10).reduce((acc, s) => acc + Math.min(s.end, 10) - s.start, 0) / 10]));
  return { slots, finish, late, load, order: sorted.map((o) => o.id), dueIdx };
}
export const dayLabel = (d: Date) => d.toLocaleDateString("es-AR", { weekday: "short", day: "numeric" }).replace(".", "");
export const dShort = (s: string) => new Date(s + "T12:00:00").toLocaleDateString("es-AR", { day: "numeric", month: "short" });
export function finishDate(f: number, days: Date[]) { const i = Math.min(days.length - 1, Math.max(0, Math.ceil(f) - 1)); return days[i]; }
