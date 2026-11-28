import { useCallback, useEffect, useState } from "react";
import { CLINIC } from "./data/seed";
import { StoreProvider, useStore } from "./lib/store";
import { Booking } from "./views/Booking";
import { Agenda } from "./views/Agenda";
import { Panel } from "./views/Panel";
import { Patients } from "./views/Patients";
import { Reminders } from "./views/Reminders";
import { Waitlist } from "./views/Waitlist";

const STUDIO_URL = import.meta.env.VITE_STUDIO_URL || "http://localhost:3000";
const ADMIN = [
  { id: "panel", label: "Panel" },
  { id: "agenda", label: "Agenda" },
  { id: "pacientes", label: "Pacientes" },
  { id: "recordatorios", label: "Recordatorios" },
  { id: "espera", label: "Lista de espera" },
] as const;
type Route = "reservar" | (typeof ADMIN)[number]["id"];

function parse(): { route: Route; params: URLSearchParams } {
  const [path, qs] = window.location.hash.replace(/^#\/?/, "").split("?");
  const ok = ["reservar", ...ADMIN.map((a) => a.id)];
  return { route: (ok.includes(path) ? path : "reservar") as Route, params: new URLSearchParams(qs) };
}

function Shell() {
  const { dispatch } = useStore();
  const [loc, setLoc] = useState(parse);
  const [toastMsg, setToast] = useState<{ m: string; kind: "ok" | "error"; k: number } | null>(null);
  useEffect(() => { const on = () => { setLoc(parse()); window.scrollTo({ top: 0 }); }; window.addEventListener("hashchange", on); return () => window.removeEventListener("hashchange", on); }, []);
  useEffect(() => { if (!toastMsg) return; const t = setTimeout(() => setToast(null), 3800); return () => clearTimeout(t); }, [toastMsg]);
  const toast = useCallback((m: string, kind: "ok" | "error" = "ok") => setToast({ m, kind, k: Date.now() }), []);
  const isPublic = loc.route === "reservar";

  return (
    <div className="min-h-screen">
      <div className="bg-ink px-4 py-2 text-center text-xs text-white/85">
        Proyecto demostrativo de <a href={STUDIO_URL} className="font-semibold text-white underline underline-offset-2">INIMEG ANALYTICS</a> · Clínica, profesionales y pacientes ficticios
      </div>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="#/reservar" className="flex items-center gap-2.5">
            <img src="/favicon.svg" alt="" className="size-9" />
            <span><span className="block text-lg leading-none font-extrabold tracking-tight">{CLINIC.name}</span><span className="block text-xs text-muted">{CLINIC.tagline}</span></span>
          </a>
          <div className="inline-flex rounded-xl border border-line bg-bg p-1 text-sm font-semibold" role="tablist" aria-label="Modo">
            <a href="#/reservar" role="tab" aria-selected={isPublic} className={`rounded-lg px-3 py-1.5 ${isPublic ? "bg-white shadow-sm" : "text-muted"}`}>Vista paciente</a>
            <a href="#/panel" role="tab" aria-selected={!isPublic} className={`rounded-lg px-3 py-1.5 ${!isPublic ? "bg-white shadow-sm" : "text-muted"}`}>Vista clínica</a>
          </div>
        </div>
        {!isPublic && (
          <nav aria-label="Secciones de la clínica" className="mx-auto max-w-7xl overflow-x-auto px-2 sm:px-4">
            <ul className="flex gap-1">
              {ADMIN.map((a) => (
                <li key={a.id}><a href={`#/${a.id}`} aria-current={loc.route === a.id ? "page" : undefined} className={`block border-b-2 px-3 py-2.5 text-sm font-semibold whitespace-nowrap ${loc.route === a.id ? "border-teal text-teal" : "border-transparent text-muted hover:text-ink"}`}>{a.label}</a></li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {loc.route === "reservar" && <Booking />}
        {loc.route === "panel" && <Panel />}
        {loc.route === "agenda" && <Agenda toast={toast} />}
        {loc.route === "pacientes" && <Patients initialId={loc.params.get("id") ?? undefined} />}
        {loc.route === "recordatorios" && <Reminders toast={toast} />}
        {loc.route === "espera" && <Waitlist toast={toast} />}
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-muted sm:px-6">
          <span>{CLINIC.name} {CLINIC.tagline} · {CLINIC.address} · Diseño y desarrollo: <a href={STUDIO_URL} className="underline underline-offset-2">INIMEG ANALYTICS</a></span>
          <button onClick={() => { dispatch({ type: "reset" }); toast("Demo reiniciado con los datos de ejemplo"); }} className="rounded-lg border border-line px-2.5 py-1.5 font-semibold text-ink hover:border-teal">Reiniciar demo</button>
        </div>
      </footer>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
        {toastMsg && <div key={toastMsg.k} className={`anim-in pointer-events-auto max-w-md rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${toastMsg.kind === "error" ? "bg-bad" : "bg-ink"}`}>{toastMsg.m}</div>}
      </div>
    </div>
  );
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
