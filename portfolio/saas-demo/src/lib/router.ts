import { useEffect, useState } from "react";
export type Loc = { path: string[]; q: URLSearchParams };
const parse = (): Loc => { const [p, qs] = window.location.hash.replace(/^#\/?/, "").split("?"); return { path: p ? p.split("/") : [], q: new URLSearchParams(qs) }; };
export function useLoc() {
  const [loc, setLoc] = useState<Loc>(parse);
  useEffect(() => { const on = () => { setLoc(parse()); window.scrollTo({ top: 0 }); }; window.addEventListener("hashchange", on); return () => window.removeEventListener("hashchange", on); }, []);
  return loc;
}
export const go = (path: string, q?: Record<string, string>) => { const qs = q ? new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString() : ""; window.location.hash = `/${path}${qs ? "?" + qs : ""}`; };
export const inputCls = "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-brand";
