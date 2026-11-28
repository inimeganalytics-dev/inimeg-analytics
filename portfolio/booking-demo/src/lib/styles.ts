import type { Status } from "../data/seed";

export const STATUS_STYLE: Record<Status, string> = {
  pendiente: "bg-amber-100 text-amber-800",
  confirmado: "bg-sky-100 text-sky-800",
  "asistió": "bg-emerald-100 text-emerald-800",
  ausente: "bg-rose-100 text-rose-800",
  cancelado: "bg-slate-200 text-slate-600 line-through",
};

export const inputCls = "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-teal";
