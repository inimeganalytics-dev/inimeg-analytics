import { useCallback, useEffect, useState } from "react";
import { COMPANY } from "./data/seed";
import { StoreProvider, useStore } from "./lib/store";
import { Panel } from "./views/Panel";
import { Stock } from "./views/Stock";
import { Sales } from "./views/Sales";
import { Customers } from "./views/Customers";
import { Purchases } from "./views/Purchases";

const STUDIO_URL = import.meta.env.VITE_STUDIO_URL || "http://localhost:3000";
const NAV = [
  { id: "panel", label: "Panel", icon: "M4 13h6V4H4v9Zm0 7h6v-5H4v5Zm10 0h6v-9h-6v9Zm0-16v5h6V4h-6Z" },
  { id: "ventas", label: "Ventas y facturación", icon: "M6 2h9l5 5v15H6V2Zm8 1.5V8h4.5L14 3.5ZM9 12h8v1.5H9V12Zm0 4h8v1.5H9V16Z" },
  { id: "stock", label: "Stock", icon: "M3 7l9-4 9 4v10l-9 4-9-4V7Zm9-1.8L6.4 7.6 12 10l5.6-2.4L12 5.2ZM5 9.3v6.4l6 2.7v-6.5L5 9.3Zm14 0-6 2.6v6.5l6-2.7V9.3Z" },
  { id: "clientes", label: "Cuentas corrientes", icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8c0-3.3 3.6-6 8-6s8 2.7 8 6v1H4v-1Z" },
  { id: "compras", label: "Compras", icon: "M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM3 3h3l2.7 11h9.6l2.2-8H8.1" },
] as const;
type Route = (typeof NAV)[number]["id"];

function Shell() {
  const { dispatch } = useStore();
  const parse = (): Route => { const h = window.location.hash.replace(/^#\/?/, ""); return (NAV.some((n) => n.id === h) ? h : "panel") as Route; };
  const [route, setRoute] = useState<Route>(parse);
  const [toastMsg, setToast] = useState<{ m: string; kind: "ok" | "error"; k: number } | null>(null);
  useEffect(() => { const on = () => { setRoute(parse()); window.scrollTo({ top: 0 }); }; window.addEventListener("hashchange", on); return () => window.removeEventListener("hashchange", on); }, []);
  useEffect(() => { if (!toastMsg) return; const t = setTimeout(() => setToast(null), 3800); return () => clearTimeout(t); }, [toastMsg]);
  const toast = useCallback((m: string, kind: "ok" | "error" = "ok") => setToast({ m, kind, k: Date.now() }), []);
  const title = NAV.find((n) => n.id === route)!.label;
  return (
    <div className="min-h-screen">
      <div className="no-print bg-amber px-4 py-1.5 text-center text-xs font-medium text-navy">
        Proyecto demostrativo de <a href={STUDIO_URL} className="font-bold underline underline-offset-2">INIMEG ANALYTICS</a> · Empresa, clientes y comprobantes ficticios, sin validez fiscal
      </div>
      <div className="flex flex-col lg:flex-row">
        <aside className="no-print bg-navy text-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0">
          <div className="flex items-center gap-3 px-4 py-4 lg:px-5 lg:py-6">
            <img src="/favicon.svg" alt="" className="size-9" />
            <div><p className="font-bold leading-none tracking-tight">{COMPANY.name}</p><p className="text-xs text-white/60">Gestión comercial</p></div>
          </div>
          <nav aria-label="Secciones" className="overflow-x-auto px-2 pb-2 lg:px-3">
            <ul className="flex gap-1 lg:flex-col">
              {NAV.map((n) => (
                <li key={n.id}><a href={`#/${n.id}`} aria-current={route === n.id ? "page" : undefined} className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap ${route === n.id ? "bg-white/12 text-amber" : "text-white/80 hover:bg-white/8"}`}>
                  <svg viewBox="0 0 24 24" className="size-4.5 fill-current" aria-hidden><path d={n.icon} fillRule="evenodd" /></svg>{n.label}</a></li>
              ))}
            </ul>
          </nav>
          <div className="hidden px-5 pt-6 text-xs text-white/55 lg:block">
            <p>{COMPANY.legal}<br />CUIT {COMPANY.cuit}</p>
            <button onClick={() => { dispatch({ type: "reset" }); toast("Demo reiniciado con los datos de ejemplo"); }} className="mt-4 rounded-md border border-white/20 px-2.5 py-1.5 font-semibold text-white hover:bg-white/10">Reiniciar demo</button>
            <p className="mt-4">Diseño y desarrollo: <a href={STUDIO_URL} className="underline underline-offset-2">INIMEG ANALYTICS</a></p>
          </div>
        </aside>
        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <h1 className="no-print mb-5 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {route === "panel" && <Panel />}
          {route === "ventas" && <Sales toast={toast} />}
          {route === "stock" && <Stock toast={toast} />}
          {route === "clientes" && <Customers toast={toast} />}
          {route === "compras" && <Purchases toast={toast} />}
          <footer className="no-print mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 pb-6 text-xs text-muted lg:hidden">
            <span>Diseño y desarrollo: <a href={STUDIO_URL} className="underline">INIMEG ANALYTICS</a></span>
            <button onClick={() => { dispatch({ type: "reset" }); toast("Demo reiniciado"); }} className="rounded-md border border-line px-2.5 py-1.5 font-semibold text-ink">Reiniciar demo</button>
          </footer>
        </main>
      </div>
      <div aria-live="polite" className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
        {toastMsg && <div key={toastMsg.k} className={`anim-in pointer-events-auto max-w-md rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${toastMsg.kind === "error" ? "bg-bad" : "bg-navy"}`}>{toastMsg.m}</div>}
      </div>
    </div>
  );
}
export default function App() { return <StoreProvider><Shell /></StoreProvider>; }
