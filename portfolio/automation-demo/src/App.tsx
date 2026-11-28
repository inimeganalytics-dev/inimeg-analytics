import { useEffect, useState } from "react";
import { StoreProvider, useStore } from "./lib/store";
import { useLoc } from "./lib/router";
import { Panel } from "./views/Panel";
import { FlowEditor, FlowList } from "./views/Flows";
import { Runs } from "./views/Runs";
import { Reconcile } from "./views/Reconcile";
import { Clients } from "./views/Clients";
import { Calendar } from "./views/Calendar";
import { Docs } from "./views/Docs";
import { Integrations } from "./views/Integrations";

const STUDIO_URL = import.meta.env.VITE_STUDIO_URL || "http://localhost:3000";
const NAV: [string, string, string][] = [
  ["", "Panel", "◧"], ["flujos", "Flujos", "⑂"], ["ejecuciones", "Ejecuciones", "☰"], ["comprobantes", "Comprobantes", "📥"],
  ["conciliacion", "Conciliación", "⚖"], ["vencimientos", "Vencimientos", "📅"], ["clientes", "Clientes", "👥"], ["integraciones", "Integraciones", "🔗"],
];

function Shell() {
  const { state, dispatch } = useStore();
  const loc = useLoc();
  const [p0, p1] = loc.path;
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); }, [toast]);
  const badge = (k: string) => (k === "comprobantes" && state.inbox.length ? state.inbox.length : 0);
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[232px_minmax(0,1fr)] lg:bg-[linear-gradient(to_right,#0F1B2D_232px,transparent_232px)]">
      <aside className="bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="bg-black/25 px-4 py-2 text-[11px] leading-snug text-white/80">Proyecto demostrativo de <a href={STUDIO_URL} className="font-semibold text-white underline underline-offset-2">INIMEG ANALYTICS</a> · Estudio, clientes y datos ficticios</div>
        <div className="flex items-center justify-between gap-3 px-4 py-4">
          <a href="#/" className="leading-tight"><span className="block text-lg font-extrabold tracking-tight">Ríos <span className="text-[#2BB3A3]">&</span> Asoc.</span><span className="text-[11px] tracking-wider text-white/55 uppercase">Estudio contable · Automatizaciones</span></a>
        </div>
        <nav aria-label="Principal" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible">
          {NAV.map(([k, l, i]) => { const on = (p0 ?? "") === k; return (
            <a key={k} href={`#/${k}`} aria-current={on ? "page" : undefined} className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap ${on ? "bg-white/12 text-white" : "text-white/70 hover:bg-white/5 hover:text-white"}`}>
              <span className="w-5 text-center" aria-hidden>{i}</span>{l}{badge(k) > 0 && <span className="ml-auto rounded-full bg-[#2BB3A3] px-1.5 text-[11px] text-ink">{badge(k)}</span>}
            </a>); })}
        </nav>
        <div className="hidden border-t border-white/10 p-4 text-[11px] text-white/55 lg:block">
          <p>Diseño y desarrollo: <a href={STUDIO_URL} className="underline underline-offset-2">INIMEG ANALYTICS</a></p>
          <button onClick={() => { dispatch({ type: "reset" }); setToast("Demo reiniciado con los datos de ejemplo"); }} className="mt-2 rounded-lg border border-white/20 px-2.5 py-1.5 font-semibold text-white hover:bg-white/10">Reiniciar demo</button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-col">
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {!p0 && <Panel />}
          {p0 === "flujos" && (p1 ? <FlowEditor id={p1} /> : <FlowList />)}
          {p0 === "ejecuciones" && <Runs loc={loc} />}
          {p0 === "comprobantes" && <Docs />}
          {p0 === "conciliacion" && <Reconcile />}
          {p0 === "vencimientos" && <Calendar />}
          {p0 === "clientes" && <Clients loc={loc} />}
          {p0 === "integraciones" && <Integrations />}
        </main>
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-5 text-xs text-muted sm:px-8 lg:hidden">
          <span>Diseño y desarrollo: <a href={STUDIO_URL} className="underline underline-offset-2">INIMEG ANALYTICS</a></span>
          <button onClick={() => { dispatch({ type: "reset" }); setToast("Demo reiniciado con los datos de ejemplo"); }} className="rounded-lg border border-line px-2.5 py-1.5 font-semibold text-ink">Reiniciar demo</button>
        </footer>
      </div>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">{toast && <div className="anim-in pointer-events-auto rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-lg">{toast}</div>}</div>
    </div>
  );
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
