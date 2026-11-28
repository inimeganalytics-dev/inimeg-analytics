import { useCallback, useEffect, useState } from "react";
import { BRAND } from "./data/seed";
import { StoreProvider, useStore } from "./lib/store";
import { useLoc } from "./lib/router";
import { Detail, Favorites, Home, Listing } from "./views/Public";
import { Metrics, Pipeline, PropsAdmin } from "./views/Crm";

const STUDIO_URL = import.meta.env.VITE_STUDIO_URL || "http://localhost:3000";

function Shell() {
  const { state, dispatch } = useStore();
  const loc = useLoc();
  const [toastMsg, setToast] = useState<{ m: string; kind: "ok" | "error"; k: number } | null>(null);
  useEffect(() => { if (!toastMsg) return; const t = setTimeout(() => setToast(null), 3500); return () => clearTimeout(t); }, [toastMsg]);
  const toast = useCallback((m: string, kind: "ok" | "error" = "ok") => setToast({ m, kind, k: Date.now() }), []);
  const [p0, p1] = loc.path;
  const crm = p0 === "crm";
  const newLeads = state.leads.filter((l) => l.stage === "nuevo").length;
  const op = loc.q.get("op");
  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-ink px-4 py-2 text-center text-xs text-white/85">Proyecto demostrativo de <a href={STUDIO_URL} className="font-semibold text-white underline underline-offset-2">INIMEG ANALYTICS</a> · Inmobiliaria, propiedades y contactos ficticios</div>
      <header className={`border-b border-line ${crm ? "bg-ink text-white" : "bg-bg"}`}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href={crm ? "#/crm" : "#/"} className="flex items-baseline gap-2"><span className="font-display text-2xl">{BRAND.name}</span><span className={`text-xs tracking-widest uppercase ${crm ? "text-white/60" : "text-muted"}`}>{crm ? "CRM del equipo" : "Propiedades"}</span></a>
          {crm ? (
            <nav aria-label="CRM" className="flex flex-wrap items-center gap-1 text-sm font-medium">
              {[["", `Consultas${newLeads ? ` (${newLeads})` : ""}`], ["propiedades", "Propiedades"], ["metricas", "Métricas"]].map(([k, l]) => <a key={k} href={`#/crm${k ? "/" + k : ""}`} aria-current={(p1 ?? "") === k ? "page" : undefined} className={`rounded-lg px-3 py-1.5 ${(p1 ?? "") === k ? "bg-white/15" : "text-white/75 hover:text-white"}`}>{l}</a>)}
              <a href="#/" className="ml-2 rounded-lg border border-white/25 px-3 py-1.5 text-white/90 hover:bg-white/10">Ver sitio público</a>
            </nav>
          ) : (
            <nav aria-label="Principal" className="flex flex-wrap items-center gap-1 text-sm font-medium">
              <a href="#/propiedades?op=venta" className={`rounded-lg px-3 py-1.5 hover:bg-sand ${p0 === "propiedades" && op !== "alquiler" ? "bg-sand" : ""}`}>Comprar</a>
              <a href="#/propiedades?op=alquiler" className={`rounded-lg px-3 py-1.5 hover:bg-sand ${op === "alquiler" ? "bg-sand" : ""}`}>Alquilar</a>
              <a href="#/favoritos" className="rounded-lg px-3 py-1.5 hover:bg-sand">Favoritas{state.favorites.length ? ` (${state.favorites.length})` : ""}</a>
              <a href="#/crm" className="ml-2 rounded-lg bg-ink px-3 py-1.5 text-white hover:bg-ink/85">Acceso equipo</a>
            </nav>
          )}
        </div>
      </header>
      <main className={`flex-1 ${crm ? "mx-auto w-full max-w-7xl px-4 py-6 sm:px-6" : ""}`}>
        {crm && <h1 className="mb-5 font-display text-3xl">{p1 === "propiedades" ? "Propiedades publicadas" : p1 === "metricas" ? "Métricas comerciales" : "Consultas"}</h1>}
        {!p0 && <Home />}
        {p0 === "propiedades" && <Listing loc={loc} />}
        {p0 === "propiedad" && <Detail id={p1} />}
        {p0 === "favoritos" && <Favorites />}
        {crm && !p1 && <Pipeline toast={toast} />}
        {crm && p1 === "propiedades" && <PropsAdmin toast={toast} />}
        {crm && p1 === "metricas" && <Metrics />}
      </main>
      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-muted sm:px-6">
          <span>{BRAND.full} · {BRAND.matricula} · Diseño y desarrollo: <a href={STUDIO_URL} className="underline underline-offset-2">INIMEG ANALYTICS</a></span>
          <button onClick={() => { dispatch({ type: "reset" }); toast("Demo reiniciado con los datos de ejemplo"); }} className="rounded-lg border border-line px-2.5 py-1.5 font-semibold text-ink hover:border-clay">Reiniciar demo</button>
        </div>
      </footer>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">{toastMsg && <div key={toastMsg.k} className={`anim-in pointer-events-auto max-w-md rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${toastMsg.kind === "error" ? "bg-red-700" : "bg-ink"}`}>{toastMsg.m}</div>}</div>
    </div>
  );
}
export default function App() { return <StoreProvider><Shell /></StoreProvider>; }
