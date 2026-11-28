import { useEffect, useState } from "react";
import type { OStatus, OType, Order, State } from "../data/seed";

export const dShort = (s: string) => new Date(s.length === 10 ? s + "T12:00:00" : s).toLocaleDateString("es-AR", { day: "numeric", month: "short" });
export const hm = (s: string) => new Date(s).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
export const money = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const STATUS: Record<OStatus, { cls: string; dot: string }> = {
  nueva: { cls: "bg-rose-50 text-rose-800 ring-rose-200", dot: "bg-rose-500" },
  asignada: { cls: "bg-slate-100 text-slate-700 ring-slate-200", dot: "bg-slate-400" },
  "en camino": { cls: "bg-amber-50 text-amber-800 ring-amber-200", dot: "bg-amber-500" },
  "en curso": { cls: "bg-sky-50 text-sky-800 ring-sky-200", dot: "bg-sky-500" },
  finalizada: { cls: "bg-emerald-50 text-emerald-800 ring-emerald-200", dot: "bg-emerald-500" },
  reprogramada: { cls: "bg-violet-50 text-violet-800 ring-violet-200", dot: "bg-violet-500" },
};
export const TYPE_ICON: Record<OType, string> = { Instalación: "🛠️", Mantenimiento: "🧽", Reparación: "🔧", Urgencia: "🚨" };
export const btn = "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrimary = `${btn} bg-sky text-white hover:bg-sky/90`;
export const btnInk = `${btn} bg-ink text-white hover:bg-ink/90`;
export const btnGhost = `${btn} border border-line bg-white hover:bg-bg`;
export const card = "rounded-2xl border border-line bg-white";
export function orderTotals(o: Order, st: State) {
  const parts = o.parts.map((p) => { const part = st.parts.find((x) => x.id === p.partId)!; return { ...p, part, total: part.price * p.qty }; });
  const labor = Math.round((o.type === "Instalación" ? 120000 : o.type === "Urgencia" ? 85000 : o.type === "Reparación" ? 55000 : 42000));
  return { parts, labor, total: labor + parts.reduce((s, p) => s + p.total, 0) };
}
/** Conexión real del navegador combinada con el modo "sin conexión" simulado de la demo. */
export function useOnline(sim: boolean) {
  const [net, setNet] = useState(typeof navigator === "undefined" ? true : navigator.onLine);
  useEffect(() => {
    const on = () => setNet(true), off = () => setNet(false);
    window.addEventListener("online", on); window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  return net && !sim;
}
/** Reduce una foto a 640 px y la convierte a JPEG para guardarla en el dispositivo. */
export function compressImage(file: File, max = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); resolve(c.toDataURL("image/jpeg", 0.62));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("No se pudo leer la imagen")); };
    img.src = url;
  });
}
