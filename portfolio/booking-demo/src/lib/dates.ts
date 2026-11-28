// Fechas locales como "YYYY-MM-DD" y horarios como minutos desde la medianoche.
export type DayKey = string;

export const pad = (n: number) => String(n).padStart(2, "0");
export const toKey = (d: Date): DayKey => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = (k: DayKey) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (k: DayKey, n: number) => { const d = fromKey(k); d.setDate(d.getDate() + n); return toKey(d); };
export const today = () => toKey(new Date());
export const dow = (k: DayKey) => fromKey(k).getDay();
export const hhmm = (min: number) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
export const startOfWeek = (k: DayKey) => { const w = dow(k); return addDays(k, w === 0 ? -6 : 1 - w); };
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const longDate = (k: DayKey) => cap(fromKey(k).toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" }));
export const shortDate = (k: DayKey) => cap(fromKey(k).toLocaleDateString("es-AR", { weekday: "short", day: "numeric", month: "short" }));
export const dayNum = (k: DayKey) => cap(fromKey(k).toLocaleDateString("es-AR", { weekday: "short", day: "numeric" }));
export const nowMinutes = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
