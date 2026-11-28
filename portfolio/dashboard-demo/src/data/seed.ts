// Generador determinístico de datos ficticios para "Mesa — Cocina de barrio".
// Todo se calcula en el navegador: no hay servidor ni base de datos.

export type Branch = { id: string; name: string; barrio: string; seats: number; weight: number; opened: string };
export type Category = "Entradas" | "Principales" | "Pastas" | "Postres" | "Bebidas" | "Café";
export type Product = { id: number; name: string; category: Category; price: number; cost: number; pop: number };

export const BRANCHES: Branch[] = [
  { id: "pal", name: "Palermo", barrio: "Palermo Soho", seats: 86, weight: 1.25, opened: "2019" },
  { id: "bel", name: "Belgrano", barrio: "Barrio Chino", seats: 64, weight: 1.0, opened: "2021" },
  { id: "nun", name: "Núñez", barrio: "Av. Cabildo", seats: 52, weight: 0.82, opened: "2022" },
  { id: "cab", name: "Caballito", barrio: "Parque Centenario", seats: 58, weight: 0.9, opened: "2024" },
];

// Precios en ARS (base al inicio del período; se ajustan mensualmente).
export const PRODUCTS: Product[] = [
  { id: 0, name: "Empanadas de carne cortada a cuchillo (2)", category: "Entradas", price: 6200, cost: 2050, pop: 1.5 },
  { id: 1, name: "Provoleta con chimichurri", category: "Entradas", price: 8900, cost: 3400, pop: 1.0 },
  { id: 2, name: "Croquetas de jamón crudo", category: "Entradas", price: 7800, cost: 2300, pop: 0.7 },
  { id: 3, name: "Burrata con tomates asados", category: "Entradas", price: 11500, cost: 5900, pop: 0.6 },
  { id: 4, name: "Ensalada de hojas y peras", category: "Entradas", price: 7400, cost: 2100, pop: 0.45 },
  { id: 5, name: "Milanesa napolitana con papas", category: "Principales", price: 16800, cost: 6300, pop: 1.9 },
  { id: 6, name: "Bife de chorizo con puré rústico", category: "Principales", price: 24500, cost: 12800, pop: 1.3 },
  { id: 7, name: "Pollo al limón con vegetales", category: "Principales", price: 15200, cost: 5100, pop: 0.9 },
  { id: 8, name: "Pesca del día a la plancha", category: "Principales", price: 21800, cost: 11900, pop: 0.55 },
  { id: 9, name: "Hamburguesa Mesa con cheddar", category: "Principales", price: 14600, cost: 4800, pop: 1.4 },
  { id: 10, name: "Bondiola braseada 12 horas", category: "Principales", price: 18900, cost: 6200, pop: 0.75 },
  { id: 11, name: "Risotto de hongos", category: "Principales", price: 17400, cost: 7600, pop: 0.5 },
  { id: 12, name: "Sorrentinos de calabaza", category: "Pastas", price: 14900, cost: 4300, pop: 1.0 },
  { id: 13, name: "Ñoquis de papa con bolognesa", category: "Pastas", price: 13200, cost: 3600, pop: 1.1 },
  { id: 14, name: "Tallarines al pesto", category: "Pastas", price: 12400, cost: 3100, pop: 0.65 },
  { id: 15, name: "Lasaña de la casa", category: "Pastas", price: 15800, cost: 6900, pop: 0.55 },
  { id: 16, name: "Flan casero con dulce de leche", category: "Postres", price: 6400, cost: 1300, pop: 1.0 },
  { id: 17, name: "Tiramisú", category: "Postres", price: 7900, cost: 2600, pop: 0.7 },
  { id: 18, name: "Volcán de chocolate", category: "Postres", price: 8600, cost: 3900, pop: 0.6 },
  { id: 19, name: "Panqueque de dulce de leche", category: "Postres", price: 6900, cost: 1500, pop: 0.5 },
  { id: 20, name: "Agua mineral 500 ml", category: "Bebidas", price: 3200, cost: 900, pop: 1.6 },
  { id: 21, name: "Gaseosa línea Cola 500 ml", category: "Bebidas", price: 3800, cost: 1300, pop: 1.3 },
  { id: 22, name: "Limonada de menta y jengibre", category: "Bebidas", price: 5200, cost: 1100, pop: 1.0 },
  { id: 23, name: "Cerveza tirada IPA", category: "Bebidas", price: 6100, cost: 1900, pop: 1.1 },
  { id: 24, name: "Copa de vino Malbec", category: "Bebidas", price: 6900, cost: 2600, pop: 0.9 },
  { id: 25, name: "Botella de vino de la casa", category: "Bebidas", price: 21500, cost: 9800, pop: 0.3 },
  { id: 26, name: "Café espresso", category: "Café", price: 2900, cost: 600, pop: 1.0 },
  { id: 27, name: "Cortado en jarrito", category: "Café", price: 3300, cost: 750, pop: 0.8 },
  { id: 28, name: "Medialunas (2)", category: "Café", price: 3600, cost: 1050, pop: 0.6 },
];

export const CATEGORIES: Category[] = ["Entradas", "Principales", "Pastas", "Postres", "Bebidas", "Café"];
export const HOURS = Array.from({ length: 14 }, (_, i) => i + 11); // 11 a 24 h
export const DAYS = 740;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Dataset = {
  start: Date; // primer día (00:00 local)
  days: number;
  // [day][branch]
  tickets: Float64Array;
  revenue: Float64Array;
  cost: Float64Array;
  // [day][branch][hour]
  hourly: Float64Array;
  // [day][branch][product]
  qty: Uint16Array;
  // precio vigente por día (índice de ajuste)
  priceIndex: Float64Array;
};

// Perfil horario de tickets (11 a 24 h): almuerzo y cena.
const HOUR_PROFILE = [0.025, 0.09, 0.13, 0.1, 0.045, 0.02, 0.015, 0.02, 0.04, 0.085, 0.15, 0.145, 0.09, 0.045];
// Domingo..sábado
const DOW = [1.05, 0.72, 0.78, 0.86, 0.95, 1.28, 1.42];

export function buildDataset(today = new Date()): Dataset {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const start = new Date(end);
  start.setDate(end.getDate() - DAYS); // termina ayer
  const B = BRANCHES.length, P = PRODUCTS.length, H = HOURS.length;
  const rnd = mulberry32(20261128);
  const tickets = new Float64Array(DAYS * B);
  const revenue = new Float64Array(DAYS * B);
  const cost = new Float64Array(DAYS * B);
  const hourly = new Float64Array(DAYS * B * H);
  const qty = new Uint16Array(DAYS * B * P);
  const priceIndex = new Float64Array(DAYS);
  const popSum = PRODUCTS.reduce((s, p) => s + p.pop, 0);

  for (let d = 0; d < DAYS; d++) {
    const date = new Date(start);
    date.setDate(start.getDate() + d);
    const dow = date.getDay();
    const month = date.getMonth();
    // ajuste de precios ~2,2% mensual, escalonado por mes
    const monthsFromStart = Math.floor(d / 30.4);
    const pIdx = Math.pow(1.022, monthsFromStart);
    priceIndex[d] = pIdx;
    // estacionalidad: verano porteño baja algo en enero, sube en diciembre
    const season = month === 0 ? 0.82 : month === 1 ? 0.88 : month === 11 ? 1.12 : month === 6 ? 1.06 : 1;
    const trend = 1 + d / DAYS * 0.14;
    for (let b = 0; b < B; b++) {
      const br = BRANCHES[b];
      let factor = DOW[dow] * season * trend * br.weight;
      // Caballito abrió hace poco: curva de crecimiento
      if (br.id === "cab") factor *= 0.6 + 0.4 * Math.min(1, d / 220);
      // Historia para alertas: Palermo pierde los martes en las últimas 5 semanas (obra en la vereda)
      if (br.id === "pal" && dow === 2 && d > DAYS - 36) factor *= 0.78;
      // Núñez crece con el delivery propio en los últimos 2 meses
      if (br.id === "nun" && d > DAYS - 60) factor *= 1.12;
      const noise = 0.88 + rnd() * 0.24;
      const t = Math.round(118 * factor * noise);
      tickets[d * B + b] = t;
      for (let h = 0; h < H; h++) {
        hourly[(d * B + b) * H + h] = t * HOUR_PROFILE[h] * (0.85 + rnd() * 0.3);
      }
      const items = t * (2.55 + rnd() * 0.3);
      let rev = 0, cst = 0;
      for (let p = 0; p < P; p++) {
        const prod = PRODUCTS[p];
        let share = prod.pop / popSum;
        // Bondiola: el plato que sube; Risotto: el que cae (para el análisis de menú)
        if (prod.id === 10) share *= 1 + d / DAYS * 0.9;
        if (prod.id === 11) share *= 1.3 - d / DAYS * 0.7;
        // Café y medialunas solo pesan en Palermo y Belgrano por la mañana
        if (prod.category === "Café" && (br.id === "nun" || br.id === "cab")) share *= 0.55;
        const q = Math.max(0, Math.round(items * share * (0.75 + rnd() * 0.5)));
        qty[(d * B + b) * P + p] = q;
        rev += q * prod.price * pIdx;
        // el costo de la carne sube más que los precios en los últimos 45 días
        const costShock = (prod.id === 6 || prod.id === 5) && d > DAYS - 45 ? 1.18 : 1;
        cst += q * prod.cost * pIdx * costShock;
      }
      revenue[d * B + b] = rev;
      cost[d * B + b] = cst;
    }
  }
  return { start, days: DAYS, tickets, revenue, cost, hourly, qty, priceIndex };
}
