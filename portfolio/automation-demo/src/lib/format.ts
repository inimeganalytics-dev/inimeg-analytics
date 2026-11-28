import type { Flow, Run, StepLog } from "../data/seed";
export const dt = (s: string) => new Date(s).toLocaleString("es-AR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const dShort = (s: string) => new Date(s.length === 10 ? s + "T12:00:00" : s).toLocaleDateString("es-AR", { day: "numeric", month: "short" });
export const dur = (ms: number) => (ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`);
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const RUN_STATUS: Record<Run["status"], { label: string; cls: string }> = {
  ok: { label: "Completa", cls: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  partial: { label: "Con observaciones", cls: "bg-amber-50 text-amber-800 ring-amber-200" },
  error: { label: "Falló", cls: "bg-red-50 text-red-800 ring-red-200" },
};
export const STEP_STATUS: Record<StepLog["status"], { icon: string; cls: string; label: string }> = {
  ok: { icon: "✓", cls: "bg-emerald-600 text-white", label: "OK" },
  warn: { icon: "!", cls: "bg-amber-500 text-white", label: "Con observaciones" },
  error: { icon: "✕", cls: "bg-red-600 text-white", label: "Error" },
  skipped: { icon: "–", cls: "bg-slate-200 text-slate-600", label: "Omitido" },
};
export const btn = "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrimary = `${btn} bg-teal text-white hover:bg-teal-2`;
export const btnGhost = `${btn} border border-line bg-white text-ink hover:bg-bg`;
export const card = "rounded-xl border border-line bg-white";
export function nextRunLabel(f: Flow) {
  if (!f.active) return "Pausado";
  if (f.trigger.kind !== "schedule") return f.trigger.label;
  const d = new Date(); d.setHours(8, 0, 0, 0);
  do d.setDate(d.getDate() + 1); while (d.getDay() !== 1);
  return `Próxima: ${dt(d.toISOString())}`;
}
export function download(name: string, text: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob(["\uFEFF" + text], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
