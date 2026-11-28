// Datos ficticios de "Norte Insumos", distribuidora de insumos para construcción e industria.
export type Wh = "central" | "norte";
export const WAREHOUSES: { id: Wh; name: string }[] = [{ id: "central", name: "Depósito Central (Munro)" }, { id: "norte", name: "Sucursal Norte (Pilar)" }];

export type Product = { id: string; sku: string; ean: string; name: string; category: string; unit: string; cost: number; price: number; min: number; stock: Record<Wh, number>; supplierId: string };
export type Supplier = { id: string; name: string; leadDays: number };
export type Iva = "Responsable Inscripto" | "Monotributo" | "Consumidor Final" | "Exento";
export type Customer = { id: string; name: string; cuit: string; iva: Iva; city: string; creditLimit: number; terms: number; contact: string };
export type DocType = "presupuesto" | "pedido" | "remito" | "factura" | "cobro";
export type Item = { productId: string; qty: number; price: number; discount: number };
export type Doc = {
  id: string; type: DocType; number: string; date: string; customerId: string; items: Item[];
  status: "abierto" | "convertido" | "anulado"; parentId?: string; warehouse?: Wh;
  letter?: "A" | "B"; cae?: string; caeDue?: string; due?: string; amount?: number; method?: string; note?: string;
};
export type Movement = { id: string; date: string; productId: string; warehouse: Wh; qty: number; reason: string; docId?: string };
export type PurchaseOrder = { id: string; number: string; supplierId: string; date: string; items: { productId: string; qty: number; cost: number }[]; status: "enviada" | "recibida"; warehouse: Wh };
export type State = { products: Product[]; customers: Customer[]; docs: Doc[]; movements: Movement[]; purchases: PurchaseOrder[]; seq: number; counters: Record<string, number>; seededOn: string };

export const COMPANY = { name: "Norte Insumos", legal: "Norte Insumos S.R.L. (ficticia)", cuit: "30-71000000-0", address: "Av. Mitre 4500, Munro, Buenos Aires", iibb: "901-000000-0", start: "01/03/2015", pos: "0003" };

export const SUPPLIERS: Supplier[] = [
  { id: "s1", name: "Tornillería del Plata (ficticio)", leadDays: 3 },
  { id: "s2", name: "Pinturas Andes (ficticio)", leadDays: 5 },
  { id: "s3", name: "Eléctrica Federal (ficticio)", leadDays: 4 },
  { id: "s4", name: "Herramientas Sur (ficticio)", leadDays: 7 },
  { id: "s5", name: "Protección Total EPP (ficticio)", leadDays: 6 },
];

const P: [string, string, string, number, number, number, number, string][] = [
  // nombre, categoría, unidad, costo, stock central, stock norte, mínimo, proveedor
  ["Tornillo autoperforante 8x1\" (caja 100)", "Fijaciones", "caja", 5200, 180, 60, 80, "s1"],
  ["Tarugo nylon 8 mm (bolsa 100)", "Fijaciones", "bolsa", 3100, 240, 90, 100, "s1"],
  ["Bulón 1/2\" x 3\" con tuerca (caja 25)", "Fijaciones", "caja", 9800, 42, 8, 30, "s1"],
  ["Clavo punta parís 2\" (kg)", "Fijaciones", "kg", 2900, 320, 110, 120, "s1"],
  ["Varilla roscada 3/8\" x 1 m", "Fijaciones", "unidad", 2400, 25, 4, 40, "s1"],
  ["Látex interior blanco 20 L", "Pinturas", "balde", 48000, 36, 12, 20, "s2"],
  ["Látex exterior blanco 20 L", "Pinturas", "balde", 61000, 22, 6, 15, "s2"],
  ["Esmalte sintético negro 4 L", "Pinturas", "lata", 31000, 18, 7, 10, "s2"],
  ["Fijador sellador 10 L", "Pinturas", "balde", 26000, 9, 2, 12, "s2"],
  ["Rodillo lana 22 cm", "Pinturas", "unidad", 6200, 60, 25, 30, "s2"],
  ["Membrana líquida 20 kg", "Pinturas", "balde", 54000, 14, 3, 10, "s2"],
  ["Cable unipolar 2,5 mm (rollo 100 m)", "Electricidad", "rollo", 52000, 40, 15, 20, "s3"],
  ["Cable unipolar 1,5 mm (rollo 100 m)", "Electricidad", "rollo", 36000, 31, 9, 20, "s3"],
  ["Térmica bipolar 20 A", "Electricidad", "unidad", 14500, 55, 20, 25, "s3"],
  ["Disyuntor diferencial 40 A", "Electricidad", "unidad", 38000, 12, 2, 15, "s3"],
  ["Caño corrugado 3/4\" (rollo 25 m)", "Electricidad", "rollo", 8900, 70, 30, 30, "s3"],
  ["Lámpara LED 12 W (pack 10)", "Electricidad", "pack", 15800, 48, 22, 20, "s3"],
  ["Taladro percutor 750 W", "Herramientas", "unidad", 72000, 9, 3, 5, "s4"],
  ["Amoladora angular 115 mm", "Herramientas", "unidad", 58000, 11, 1, 6, "s4"],
  ["Disco de corte 115 mm (pack 10)", "Herramientas", "pack", 9500, 85, 40, 40, "s4"],
  ["Mecha widia 8 mm", "Herramientas", "unidad", 2100, 150, 60, 60, "s4"],
  ["Nivel de aluminio 60 cm", "Herramientas", "unidad", 11200, 16, 5, 8, "s4"],
  ["Cinta métrica 5 m", "Herramientas", "unidad", 5400, 44, 18, 20, "s4"],
  ["Casco de seguridad blanco", "Seguridad (EPP)", "unidad", 6800, 70, 25, 30, "s5"],
  ["Guantes de vaqueta (par)", "Seguridad (EPP)", "par", 3900, 210, 80, 100, "s5"],
  ["Anteojos de seguridad claros", "Seguridad (EPP)", "unidad", 2600, 130, 40, 60, "s5"],
  ["Botín de seguridad punta acero", "Seguridad (EPP)", "par", 39000, 24, 6, 20, "s5"],
  ["Arnés de seguridad 2 argollas", "Seguridad (EPP)", "unidad", 68000, 4, 1, 6, "s5"],
  ["Sellador poliuretánico 400 g", "Adhesivos y selladores", "unidad", 7400, 95, 30, 40, "s2"],
  ["Silicona acética transparente 280 ml", "Adhesivos y selladores", "unidad", 4200, 140, 55, 60, "s2"],
  ["Adhesivo para cerámicos 30 kg", "Adhesivos y selladores", "bolsa", 9900, 120, 0, 80, "s2"],
  ["Espuma de poliuretano 750 ml", "Adhesivos y selladores", "unidad", 8600, 38, 14, 25, "s2"],
];

export const CUSTOMERS: Customer[] = [
  { id: "c1", name: "Corralón San Andrés (ficticio)", cuit: "30-71111111-1", iva: "Responsable Inscripto", city: "San Andrés", creditLimit: 9_000_000, terms: 30, contact: "Compras · Rubén" },
  { id: "c2", name: "Constructora Delta Norte (ficticia)", cuit: "30-71222222-2", iva: "Responsable Inscripto", city: "Tigre", creditLimit: 15_000_000, terms: 30, contact: "Obra · Ing. Paredes" },
  { id: "c3", name: "Talleres Mecánicos Ruiz (ficticio)", cuit: "20-28333333-3", iva: "Monotributo", city: "Vicente López", creditLimit: 1_500_000, terms: 15, contact: "Héctor Ruiz" },
  { id: "c4", name: "Pinturería Arcoíris (ficticia)", cuit: "30-71444444-4", iva: "Responsable Inscripto", city: "San Isidro", creditLimit: 6_000_000, terms: 30, contact: "Sandra" },
  { id: "c5", name: "Electricidad Benítez (ficticia)", cuit: "20-31555555-5", iva: "Monotributo", city: "Pilar", creditLimit: 2_500_000, terms: 15, contact: "Marcos Benítez" },
  { id: "c6", name: "Metalúrgica Los Polvorines (ficticia)", cuit: "30-71666666-6", iva: "Responsable Inscripto", city: "Malvinas Argentinas", creditLimit: 8_000_000, terms: 45, contact: "Mantenimiento" },
  { id: "c7", name: "Consorcio Torre Libertador (ficticio)", cuit: "30-71777777-7", iva: "Exento", city: "Olivos", creditLimit: 1_000_000, terms: 0, contact: "Administración" },
  { id: "c8", name: "Ferretería El Tornillo Feliz (ficticia)", cuit: "30-71888888-8", iva: "Responsable Inscripto", city: "Escobar", creditLimit: 4_000_000, terms: 30, contact: "Gustavo" },
  { id: "c9", name: "Mario Gutiérrez — albañil", cuit: "20-25999999-9", iva: "Consumidor Final", city: "Munro", creditLimit: 0, terms: 0, contact: "Mario" },
  { id: "c10", name: "Desarrollos Pilar Verde (ficticia)", cuit: "30-71010101-0", iva: "Responsable Inscripto", city: "Pilar", creditLimit: 12_000_000, terms: 30, contact: "Arq. Sosa" },
];

function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return isoDay(d); };
export const letterFor = (iva: Iva): "A" | "B" => (iva === "Responsable Inscripto" ? "A" : "B");
export const fmtNumber = (type: DocType | "oc", n: number, letter?: string) => {
  const prefix = { presupuesto: "PRE", pedido: "PED", remito: "R", factura: `FC ${letter ?? "A"}`, cobro: "RC", oc: "OC" }[type];
  return `${prefix} ${COMPANY.pos}-${String(n).padStart(8, "0")}`;
};
export const fakeCae = (r: () => number) => Array.from({ length: 14 }, (_, i) => (i === 0 ? 7 : Math.floor(r() * 10))).join("");

export function seed(): State {
  const r = rng(5005);
  const products: Product[] = P.map(([name, category, unit, cost, c, n, min, supplierId], i) => ({
    id: `pr${i + 1}`, sku: `NI-${String(1001 + i)}`, ean: `779${String(1000000000 + i * 7919).slice(0, 10)}`, name, category, unit, cost,
    price: Math.round((cost * (1.38 + r() * 0.12)) / 50) * 50, min, stock: { central: c, norte: n }, supplierId,
  }));
  const counters: Record<string, number> = { presupuesto: 1240, pedido: 860, remito: 2210, factura_A: 5120, factura_B: 3305, cobro: 1980, oc: 410 };
  const docs: Doc[] = [];
  const movements: Movement[] = [];
  let seq = 1;
  const next = (k: string) => ++counters[k];
  const pickItems = (n: number): Item[] => {
    const used = new Set<string>();
    return Array.from({ length: n }, () => {
      let p: Product; do p = products[Math.floor(r() * products.length)]; while (used.has(p.id)); used.add(p.id);
      return { productId: p.id, qty: Math.max(1, Math.round((p.min / 6) * (0.4 + r()))), price: p.price, discount: r() < 0.3 ? 5 : 0 };
    });
  };
  // Historia: 60 días de facturas con su cadena presupuesto → pedido → remito → factura, y cobros
  for (let d = 60; d >= 1; d--) {
    const date = daysAgo(d);
    const dow = new Date(date + "T12:00").getDay();
    if (dow === 0) continue;
    const perDay = dow === 6 ? 1 : 2 + Math.floor(r() * 3);
    for (let k = 0; k < perDay; k++) {
      const c = CUSTOMERS[Math.floor(r() * CUSTOMERS.length)];
      const items = pickItems(2 + Math.floor(r() * 4));
      const wh: Wh = c.city === "Pilar" || c.city === "Escobar" ? "norte" : "central";
      const pre: Doc = { id: `d${seq++}`, type: "presupuesto", number: fmtNumber("presupuesto", next("presupuesto")), date, customerId: c.id, items, status: "convertido" };
      const ped: Doc = { ...pre, id: `d${seq++}`, type: "pedido", number: fmtNumber("pedido", next("pedido")), parentId: pre.id };
      const rem: Doc = { ...pre, id: `d${seq++}`, type: "remito", number: fmtNumber("remito", next("remito")), parentId: ped.id, warehouse: wh };
      const letter = letterFor(c.iva);
      const fac: Doc = { ...pre, id: `d${seq++}`, type: "factura", letter, number: fmtNumber("factura", next(`factura_${letter}`), letter), parentId: rem.id, warehouse: wh, status: "abierto", cae: fakeCae(r), caeDue: daysAgo(d - 10), due: daysAgo(d - c.terms) };
      docs.push(pre, ped, rem, fac);
      for (const it of items) movements.push({ id: `m${seq++}`, date, productId: it.productId, warehouse: wh, qty: -it.qty, reason: `Remito ${rem.number}`, docId: rem.id });
      // Cobro: la mayoría paga a término; algunos clientes atrasados (historia para cuentas corrientes)
      const late = c.id === "c3" || c.id === "c6";
      const paidAfter = c.terms + Math.floor(r() * 10) - 3;
      if (!late ? d - paidAfter > 0 : d > 50) {
        docs.push({ id: `d${seq++}`, type: "cobro", number: fmtNumber("cobro", next("cobro")), date: daysAgo(Math.max(1, d - paidAfter)), customerId: c.id, items: [], status: "abierto", amount: docTotal(fac), method: r() < 0.6 ? "Transferencia" : r() < 0.8 ? "Cheque" : "Efectivo", parentId: fac.id });
      }
    }
  }
  // Documentos abiertos para jugar
  const open = (type: "presupuesto" | "pedido", cId: string, n: number, d: number) => docs.push({ id: `d${seq++}`, type, number: fmtNumber(type, next(type)), date: daysAgo(d), customerId: cId, items: pickItems(n), status: "abierto" });
  open("presupuesto", "c2", 5, 2); open("presupuesto", "c10", 4, 1); open("presupuesto", "c4", 3, 0); open("pedido", "c1", 4, 1); open("pedido", "c8", 3, 0);
  // Compras: una OC enviada pendiente de recibir
  const purchases: PurchaseOrder[] = [{ id: `o${seq++}`, number: fmtNumber("oc", next("oc")), supplierId: "s2", date: daysAgo(2), items: [{ productId: "pr9", qty: 24, cost: products[8].cost }, { productId: "pr11", qty: 12, cost: products[10].cost }], status: "enviada", warehouse: "central" }];
  docs.sort((a, b) => a.date.localeCompare(b.date));
  return { products, customers: CUSTOMERS, docs, movements, purchases, seq, counters, seededOn: daysAgo(0) };
}

export const IVA_RATE = 0.21;
export function docNet(d: Pick<Doc, "items">) { return d.items.reduce((s, i) => s + i.qty * i.price * (1 - i.discount / 100), 0); }
export function docTotal(d: Pick<Doc, "items">) { return Math.round(docNet(d) * (1 + IVA_RATE)); }
