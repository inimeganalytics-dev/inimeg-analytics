// Lectura de extractos bancarios CSV y conciliación contra el libro de bancos. Corre de verdad en el navegador.
import type { Ledger, ReconRow } from "../data/seed";

export type BankRow = { date: string; desc: string; amount: number };
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

function splitLine(line: string, sep: string): string[] {
  const out: string[] = []; let cur = ""; let q = false;
  for (const ch of line) {
    if (ch === '"') q = !q;
    else if (ch === sep && !q) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}
export function parseAmount(s: string): number {
  let t = s.replace(/[$\s]/g, "");
  const neg = /^\(.*\)$/.test(t) || t.startsWith("-");
  t = t.replace(/[()-]/g, "");
  if (/,\d{1,2}$/.test(t)) t = t.replace(/\./g, "").replace(",", ".");
  else t = t.replace(/,/g, "");
  const n = Number(t);
  return Number.isFinite(n) ? (neg ? -n : n) : NaN;
}
export function parseDate(s: string): string | null {
  let m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (m) { const y = m[3].length === 2 ? `20${m[3]}` : m[3]; return `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; }
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

export function parseBankCsv(text: string): { rows: BankRow[]; errors: string[] } {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { rows: [], errors: ["El archivo no tiene movimientos."] };
  const head = lines[0];
  const sep = [";", "\t", ","].sort((a, b) => head.split(b).length - head.split(a).length)[0];
  const cols = splitLine(head, sep).map(norm);
  const find = (...keys: string[]) => cols.findIndex((c) => keys.some((k) => c.includes(k)));
  const iDate = find("fecha"), iDesc = find("desc", "concepto", "detalle", "referencia"), iAmt = find("importe", "monto"), iDeb = find("debito"), iCred = find("credito");
  if (iDate < 0 || (iAmt < 0 && (iDeb < 0 || iCred < 0))) return { rows: [], errors: ["No encontré las columnas. Se esperan: fecha, descripción e importe (o débito y crédito)."] };
  const rows: BankRow[] = []; const errors: string[] = [];
  lines.slice(1).forEach((l, i) => {
    const c = splitLine(l, sep);
    const date = parseDate(c[iDate] ?? "");
    const amount = iAmt >= 0 ? parseAmount(c[iAmt] ?? "") : (parseAmount(c[iCred] || "0") || 0) - (parseAmount(c[iDeb] || "0") || 0);
    if (!date || !Number.isFinite(amount)) { errors.push(`Fila ${i + 2}: no se pudo leer (“${l.slice(0, 60)}”)`); return; }
    rows.push({ date, desc: iDesc >= 0 ? c[iDesc] : "", amount });
  });
  return { rows, errors };
}

const BANK_FEES = ["comision", "impuesto ley 25.413", "imp. deb", "imp. cred", "iva ", "percepcion", "mantenimiento", "sellos"];
const days = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / 864e5;

export function reconcile(rows: BankRow[], ledger: Ledger[], tolerance: number): ReconRow[] {
  const used = new Set<string>();
  const out: ReconRow[] = rows.map((b) => {
    const candidates = ledger.filter((l) => !used.has(l.id) && Math.abs(l.amount - b.amount) < 0.005 && days(l.date, b.date) <= tolerance).sort((x, y) => days(x.date, b.date) - days(y.date, b.date));
    const m = candidates[0];
    if (m) { used.add(m.id); return { ...b, status: m.date === b.date ? "conciliado" : "fecha distinta", ledgerId: m.id, note: m.desc }; }
    if (b.amount < 0 && BANK_FEES.some((k) => norm(b.desc).includes(k))) return { ...b, status: "gasto bancario", note: "Sugerido: registrar como gasto bancario" };
    return { ...b, status: "sin identificar" };
  });
  const times = rows.map((r) => Date.parse(r.date));
  const lo = Math.min(...times) - tolerance * 864e5, hi = Math.max(...times);
  for (const l of ledger) if (!used.has(l.id) && Date.parse(l.date) >= lo && Date.parse(l.date) <= hi) out.push({ date: l.date, desc: l.desc, amount: l.amount, status: "pendiente en banco", ledgerId: l.id, note: "Registrado en el libro, no figura en el extracto" });
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

const fmtAmt = (n: number) => n.toFixed(2).replace(".", ",");
const dmy = (s: string) => s.split("-").reverse().join("/");
export function sampleCsv(ledger: Ledger[]): string {
  const lines = ["Fecha;Descripción;Importe"];
  ledger.forEach((l, i) => {
    if (i === 9 || i === 21) return; // cheques/transferencias que todavía no impactaron
    const d = new Date(l.date + "T12:00:00");
    if (i % 7 === 3) d.setDate(d.getDate() + 1 + (i % 2));
    const date = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
    const desc = l.amount > 0 ? `TRANSF RECIBIDA ${l.desc.toUpperCase().slice(0, 28)}` : `DEB ${l.desc.toUpperCase().slice(0, 30)}`;
    lines.push(`${date};${desc};${fmtAmt(l.amount)}`);
  });
  const last = ledger[ledger.length - 1].date;
  lines.push(`${dmy(last)};Comisión mantenimiento cuenta;${fmtAmt(-18500)}`);
  lines.push(`${dmy(last)};IVA comisión;${fmtAmt(-3885)}`);
  const imp = ledger.slice(0, 26).reduce((s, l) => s + Math.abs(l.amount), 0) * 0.006;
  lines.push(`${dmy(last)};Impuesto Ley 25.413 débitos y créditos;${fmtAmt(-Math.round(imp))}`);
  lines.push(`${dmy(ledger[12].date)};TRANSF RECIBIDA CUIT 30-99... SIN REFERENCIA;${fmtAmt(45000)}`);
  return lines.join("\n");
}
