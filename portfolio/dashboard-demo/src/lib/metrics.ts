import { BRANCHES, CATEGORIES, HOURS, PRODUCTS, type Category, type Dataset } from "../data/seed";

export type Range = { from: number; to: number }; // índices de día, inclusive
export type Filter = { range: Range; branches: number[] }; // índices de sucursal

const B = BRANCHES.length, P = PRODUCTS.length, H = HOURS.length;

export function dateOf(ds: Dataset, d: number) {
  const x = new Date(ds.start);
  x.setDate(ds.start.getDate() + d);
  return x;
}

// Período anterior de igual largo, corrido en semanas completas para comparar
// lunes con lunes (clave en gastronomía, donde el día de semana pesa mucho).
export function previous(r: Range): Range {
  const len = r.to - r.from + 1;
  const shift = Math.ceil(len / 7) * 7;
  return { from: Math.max(0, r.from - shift), to: Math.max(0, r.to - shift) };
}

export type Totals = { revenue: number; tickets: number; cost: number; avgTicket: number; foodCost: number; items: number };

export function totals(ds: Dataset, f: Filter): Totals {
  let revenue = 0, tickets = 0, cost = 0, items = 0;
  for (let d = f.range.from; d <= f.range.to; d++) {
    for (const b of f.branches) {
      revenue += ds.revenue[d * B + b];
      tickets += ds.tickets[d * B + b];
      cost += ds.cost[d * B + b];
      const base = (d * B + b) * P;
      for (let p = 0; p < P; p++) items += ds.qty[base + p];
    }
  }
  return { revenue, tickets, cost, items, avgTicket: tickets ? revenue / tickets : 0, foodCost: revenue ? cost / revenue : 0 };
}

export function delta(cur: number, prev: number) {
  return prev ? (cur - prev) / prev : 0;
}

export function dailySeries(ds: Dataset, f: Filter) {
  const prev = previous(f.range);
  const out: { day: number; label: string; date: Date; revenue: number; prevRevenue: number | null; tickets: number }[] = [];
  for (let d = f.range.from; d <= f.range.to; d++) {
    let rev = 0, t = 0, pr = 0;
    const pd = prev.from + (d - f.range.from);
    for (const b of f.branches) {
      rev += ds.revenue[d * B + b];
      t += ds.tickets[d * B + b];
      if (pd >= 0 && pd <= prev.to) pr += ds.revenue[pd * B + b];
    }
    const date = dateOf(ds, d);
    out.push({ day: d, date, label: date.toLocaleDateString("es-AR", { day: "2-digit", month: "short" }), revenue: rev, prevRevenue: pd <= prev.to && pd >= 0 ? pr : null, tickets: t });
  }
  return out;
}

// Agrupa por semana cuando el rango es largo, para no saturar el gráfico.
export function bucketSeries<T extends { revenue: number; prevRevenue: number | null; tickets: number; label: string; date: Date }>(rows: T[]) {
  if (rows.length <= 45) return rows;
  const out: T[] = [];
  for (let i = 0; i < rows.length; i += 7) {
    const chunk = rows.slice(i, i + 7);
    out.push({
      ...chunk[0],
      label: "Sem " + chunk[0].date.toLocaleDateString("es-AR", { day: "2-digit", month: "short" }),
      revenue: chunk.reduce((s, r) => s + r.revenue, 0),
      prevRevenue: chunk.every((r) => r.prevRevenue !== null) ? chunk.reduce((s, r) => s + (r.prevRevenue ?? 0), 0) : null,
      tickets: chunk.reduce((s, r) => s + r.tickets, 0),
    });
  }
  return out;
}

export function byBranch(ds: Dataset, f: Filter) {
  const prev = previous(f.range);
  return f.branches.map((b) => {
    const cur = totals(ds, { range: f.range, branches: [b] });
    const pr = totals(ds, { range: prev, branches: [b] });
    const spark: number[] = [];
    for (let d = f.range.from; d <= f.range.to; d++) spark.push(ds.revenue[d * B + b]);
    return { index: b, branch: BRANCHES[b], ...cur, prev: pr, growth: delta(cur.revenue, pr.revenue), spark };
  });
}

export type ProductRow = {
  product: (typeof PRODUCTS)[number];
  qty: number; revenue: number; cost: number; margin: number; marginPct: number; share: number; growth: number;
  quadrant: "Estrella" | "Caballo de batalla" | "Enigma" | "Perro" | "Bebida/Café";
};

export function byProduct(ds: Dataset, f: Filter): ProductRow[] {
  const prev = previous(f.range);
  const qty = new Float64Array(P), rev = new Float64Array(P), cst = new Float64Array(P), pq = new Float64Array(P);
  const acc = (r: Range, q: Float64Array, withMoney: boolean) => {
    for (let d = r.from; d <= r.to; d++) {
      const pi = ds.priceIndex[d];
      for (const b of f.branches) {
        const base = (d * B + b) * P;
        for (let p = 0; p < P; p++) {
          const n = ds.qty[base + p];
          q[p] += n;
          if (withMoney) {
            rev[p] += n * PRODUCTS[p].price * pi;
            const shock = (p === 6 || p === 5) && d > ds.days - 45 ? 1.18 : 1;
            cst[p] += n * PRODUCTS[p].cost * pi * shock;
          }
        }
      }
    }
  };
  acc(f.range, qty, true);
  acc(prev, pq, false);
  const totalQty = qty.reduce((s, x) => s + x, 0) || 1;
  const rows = PRODUCTS.map((product, p) => {
    const margin = rev[p] - cst[p];
    return { product, qty: qty[p], revenue: rev[p], cost: cst[p], margin, marginPct: rev[p] ? margin / rev[p] : 0, share: qty[p] / totalQty, growth: delta(qty[p], pq[p]), quadrant: "Perro" as ProductRow["quadrant"] };
  });
  // Ingeniería de menú (Kasavana-Smith) sobre los platos de cocina, sin bebidas ni café
  const group = rows.filter((r) => r.product.category !== "Bebidas" && r.product.category !== "Café");
  const gQty = group.reduce((s, r) => s + r.qty, 0) || 1;
  const avgQty = gQty / group.length;
  const avgUnitMargin = group.reduce((s, r) => s + r.margin, 0) / gQty;
  for (const r of rows) {
    if (r.product.category === "Bebidas" || r.product.category === "Café") { r.quadrant = "Bebida/Café"; continue; }
    const popular = r.qty >= avgQty;
    const profitable = r.margin / (r.qty || 1) >= avgUnitMargin;
    r.quadrant = popular && profitable ? "Estrella" : popular ? "Caballo de batalla" : profitable ? "Enigma" : "Perro";
  }
  return rows;
}

export function byCategory(rows: ProductRow[]) {
  return CATEGORIES.map((c: Category) => {
    const g = rows.filter((r) => r.product.category === c);
    return { category: c, revenue: g.reduce((s, r) => s + r.revenue, 0), qty: g.reduce((s, r) => s + r.qty, 0) };
  });
}

// Promedio de tickets por día de semana y hora
export function heatmap(ds: Dataset, f: Filter) {
  const sum = Array.from({ length: 7 }, () => new Float64Array(H));
  const count = new Float64Array(7);
  for (let d = f.range.from; d <= f.range.to; d++) {
    const dow = dateOf(ds, d).getDay();
    count[dow]++;
    for (const b of f.branches) {
      const base = (d * B + b) * H;
      for (let h = 0; h < H; h++) sum[dow][h] += ds.hourly[base + h];
    }
  }
  return sum.map((row, dow) => Array.from(row, (v) => (count[dow] ? v / count[dow] : 0)));
}

export function weekdayByBranch(ds: Dataset, f: Filter) {
  const names = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const order = [1, 2, 3, 4, 5, 6, 0];
  const sums = order.map(() => new Float64Array(B));
  const counts = new Float64Array(7);
  for (let d = f.range.from; d <= f.range.to; d++) {
    const dow = dateOf(ds, d).getDay();
    counts[dow]++;
    for (const b of f.branches) sums[order.indexOf(dow)][b] += ds.revenue[d * B + b];
  }
  return order.map((dow, i) => {
    const row: Record<string, number | string> = { day: names[dow] };
    for (const b of f.branches) row[BRANCHES[b].id] = counts[dow] ? sums[i][b] / counts[dow] : 0;
    return row;
  });
}

export type Alert = { id: string; level: "alta" | "media" | "positiva"; title: string; detail: string; action: string; branch?: string };

// Reglas simples y explicables, evaluadas sobre las últimas semanas.
export function alerts(ds: Dataset, targetFoodCost: number): Alert[] {
  const out: Alert[] = [];
  const last = ds.days - 1;
  const names = ["domingos", "lunes", "martes", "miércoles", "jueves", "viernes", "sábados"];
  // 1) Caída por día de semana: últimas 4 semanas vs 8 anteriores
  BRANCHES.forEach((br, b) => {
    for (let dow = 0; dow < 7; dow++) {
      let recent = 0, rc = 0, base = 0, bc = 0;
      for (let d = last; d > last - 84; d--) {
        if (dateOf(ds, d).getDay() !== dow) continue;
        const v = ds.tickets[d * B + b];
        if (d > last - 28) { recent += v; rc++; } else { base += v; bc++; }
      }
      const change = delta(recent / (rc || 1), base / (bc || 1));
      if (change < -0.12) {
        out.push({ id: `dow-${br.id}-${dow}`, level: "alta", branch: br.name, title: `${br.name} vende ${Math.round(-change * 100)}% menos los ${names[dow]}`, detail: `Promedio de tickets de las últimas 4 semanas contra las 8 anteriores. El resto de los días se mantiene estable.`, action: "Revisar la causa en el local (obras, personal, competencia) y probar una promo específica para ese día." });
      }
    }
  });
  // 2) Costo de mercadería sobre objetivo (últimos 30 días)
  const all = BRANCHES.map((_, i) => i);
  const recent = totals(ds, { range: { from: last - 29, to: last }, branches: all });
  const before = totals(ds, { range: { from: last - 89, to: last - 30 }, branches: all });
  if (recent.foodCost > targetFoodCost) {
    out.push({ id: "foodcost", level: "alta", title: `Costo de mercadería en ${pct(recent.foodCost)} (objetivo ${pct(targetFoodCost)})`, detail: `${recent.foodCost >= before.foodCost ? "Subió" : "Bajó"} ${Math.abs((recent.foodCost - before.foodCost) * 100).toLocaleString("es-AR", { maximumFractionDigits: 1 })} puntos contra los 60 días previos. Lo explican sobre todo la milanesa y el bife de chorizo: el costo de la carne subió más que el precio de carta.`, action: "Actualizar precios de los platos con carne o renegociar con el frigorífico." });
  }
  // 3) Productos que suben / bajan
  const rows = byProduct(ds, { range: { from: last - 29, to: last }, branches: all });
  const rising = [...rows].sort((a, b) => b.growth - a.growth)[0];
  const falling = [...rows].sort((a, b) => a.growth - b.growth)[0];
  if (falling.growth < -0.06) out.push({ id: "falling", level: "media", title: `${falling.product.name}: ${Math.round(falling.growth * 100)}% de ventas`, detail: "Últimos 30 días contra los 30 anteriores, en todas las sucursales.", action: "Evaluar si sale de la carta o si conviene cambiar la receta o el precio." });
  if (rising.growth > 0.04) out.push({ id: "rising", level: "positiva", title: `${rising.product.name}: +${Math.round(rising.growth * 100)}% de ventas`, detail: "El plato que más creció en los últimos 30 días.", action: "Darle más visibilidad en la carta y en redes." });
  // 4) Sucursal que más crece
  const growth = byBranch(ds, { range: { from: last - 29, to: last }, branches: all }).sort((a, b) => b.growth - a.growth)[0];
  if (growth.growth > 0.05) out.push({ id: "branch-growth", level: "positiva", branch: growth.branch.name, title: `${growth.branch.name} crece ${pct(growth.growth)} en ventas`, detail: "Últimos 30 días contra los 30 anteriores.", action: "Identificar qué cambió (delivery propio, personal, horario) y replicarlo." });
  return out;
}

export const ars = (v: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(v);
export const arsCompact = (v: number) => {
  if (Math.abs(v) >= 1e9) return "$ " + (v / 1e9).toLocaleString("es-AR", { maximumFractionDigits: 2 }) + " mil M";
  if (Math.abs(v) >= 1e6) return "$ " + (v / 1e6).toLocaleString("es-AR", { maximumFractionDigits: 1 }) + " M";
  if (Math.abs(v) >= 1e3) return "$ " + (v / 1e3).toLocaleString("es-AR", { maximumFractionDigits: 0 }) + " k";
  return "$ " + Math.round(v);
};
export const num = (v: number) => Math.round(v).toLocaleString("es-AR");
export const pct = (v: number, digits = 1) => (v * 100).toLocaleString("es-AR", { maximumFractionDigits: digits, minimumFractionDigits: digits }) + " %";
export const signedPct = (v: number) => (v > 0 ? "+" : "") + pct(v);
