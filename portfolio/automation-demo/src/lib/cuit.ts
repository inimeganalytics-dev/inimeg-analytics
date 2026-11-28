// Validación real de CUIT/CUIL (dígito verificador módulo 11).
const W = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
export const cuitDigits = (s: string) => s.replace(/\D/g, "");
export function checkDigit(first10: string): number | null {
  const sum = first10.split("").reduce((acc, d, i) => acc + Number(d) * W[i], 0);
  const v = 11 - (sum % 11);
  if (v === 11) return 0;
  if (v === 10) return null;
  return v;
}
export function validCuit(s: string): boolean {
  const d = cuitDigits(s);
  if (d.length !== 11 || !["20", "23", "24", "27", "30", "33", "34"].includes(d.slice(0, 2))) return false;
  return checkDigit(d.slice(0, 10)) === Number(d[10]);
}
export const formatCuit = (s: string) => { const d = cuitDigits(s); return d.length === 11 ? `${d.slice(0, 2)}-${d.slice(2, 10)}-${d[10]}` : s; };
/** Genera un CUIT con dígito verificador correcto (para datos de ejemplo). */
export function cuitWithDv(prefix: string, base: number, r: () => number): string {
  let n = base;
  for (;;) {
    const first = `${prefix}${String(n).padStart(8, "0")}`;
    const dv = checkDigit(first);
    if (dv !== null) return formatCuit(first + dv);
    n = 99100000 + Math.floor(r() * 899999);
  }
}
