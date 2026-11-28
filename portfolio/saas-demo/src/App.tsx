import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Drawer } from "./components/Drawer";
import type { Member } from "./data/seed";
import { status } from "./lib/logic";
import { go, useLoc } from "./lib/router";
import { StoreProvider, useStore } from "./lib/store";
import { Console, Home } from "./views/Console";
import { Dashboard, Members, PayForm, Payments, Reception } from "./views/Gym";
import { Classes, MemberApp, Settings } from "./views/Gym2";

const STUDIO_URL = import.meta.env.VITE_STUDIO_URL || "http://localhost:3000";
const NAV: [string, string][] = [["", "Inicio"], ["recepcion", "Recepción"], ["clases", "Clases"], ["socios", "Socios"], ["pagos", "Pagos"], ["app", "App del socio"], ["ajustes", "Ajustes"]];

function Shell() {
  const { state, dispatch } = useStore();
  const loc = useLoc();
  const [p0, p1, p2] = loc.path;
  const [toastMsg, setToast] = useState<string | null>(null);
  const [paying, setPaying] = useState<Member | null>(null);
  useEffect(() => { if (!toastMsg) return; const x = setTimeout(() => setToast(null), 3200); return () => clearTimeout(x); }, [toastMsg]);
  const toast = useCallback((m: string) => setToast(m), []);
  const t = p0 === "g" ? state.tenants.find((x) => x.slug === p1) : undefined;
  const section = p2 ?? "";
  const payMember = paying && t ? t.members.find((m) => m.id === paying.id) ?? null : null;

  return (
    <div className="flex min-h-screen flex-col" style={t ? ({ "--color-brand": t.color } as CSSProperties) : undefined}>
      <div className="bg-ink px-4 py-2 text-center text-xs text-white/80">Proyecto demostrativo de <a href={STUDIO_URL} className="font-semibold text-white underline underline-offset-2">INIMEG ANALYTICS</a> · Pulso y los gimnasios son ficticios</div>
      {t ? (
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pt-3 sm:px-6">
            <a href={`#/g/${t.slug}`} className="flex items-center gap-2.5"><span className="grid size-9 place-items-center rounded-xl font-display text-lg font-bold text-white" style={{ background: t.color }}>{t.name.charAt(0)}</span><span className="leading-tight"><span className="block font-display text-lg font-bold">{t.name}</span><span className="text-xs text-muted">con Pulso · {t.city}</span></span></a>
            <div className="flex items-center gap-2 text-sm">
              <label className="sr-only" htmlFor="sw">Cambiar de gimnasio</label>
              <select id="sw" className="rounded-lg border border-line bg-white px-2 py-1.5 text-sm" value={t.slug} onChange={(e) => go(e.target.value === "__c" ? "consola" : `g/${e.target.value}/${section}`)}>
                {state.tenants.map((x) => <option key={x.id} value={x.slug}>{x.name}</option>)}<option value="__c">Consola de Pulso</option>
              </select>
            </div>
          </div>
          <nav aria-label="Gimnasio" className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pt-2 sm:px-6">
            {NAV.map(([k, l]) => <a key={k} href={`#/g/${t.slug}${k ? "/" + k : ""}`} aria-current={section === k ? "page" : undefined} className={`shrink-0 border-b-2 px-3 py-2.5 text-sm font-semibold whitespace-nowrap ${section === k ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink"}`}>{l}{k === "socios" && t.members.some((m) => status(m) === "vencida") ? <span className="ml-1.5 rounded-full bg-red-100 px-1.5 text-[11px] text-red-700">{t.members.filter((m) => status(m) === "vencida").length}</span> : null}</a>)}
          </nav>
        </header>
      ) : (
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6"><a href="#/" className="flex items-center gap-2 font-display text-xl font-bold"><svg viewBox="0 0 32 32" className="size-7" aria-hidden><rect width="32" height="32" rx="8" fill="#111" /><path d="M4 17h6l3-7 5 13 3-6h7" stroke="#C8F04A" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>Pulso</a>
            <nav className="flex gap-1 text-sm font-semibold"><a href="#/" className={`rounded-lg px-3 py-1.5 ${!p0 ? "bg-bg" : "text-muted"}`}>Gimnasios</a><a href="#/consola" aria-current={p0 === "consola" ? "page" : undefined} className={`rounded-lg px-3 py-1.5 ${p0 === "consola" ? "bg-bg" : "text-muted"}`}>Consola</a></nav>
          </div>
        </header>
      )}
      <main className="flex-1">
        {!p0 && <Home />}
        {p0 === "consola" && <Console />}
        {p0 === "g" && !t && <div className="mx-auto max-w-3xl px-4 py-20 text-center"><h1 className="font-display text-3xl font-bold">Gimnasio no encontrado</h1><a href="#/" className="mt-4 inline-block font-semibold underline">Volver</a></div>}
        {t && (
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
            {section === "" && <Dashboard t={t} toast={toast} />}
            {section === "recepcion" && <Reception t={t} onPay={setPaying} />}
            {section === "clases" && <Classes t={t} />}
            {section === "socios" && <Members t={t} openId={loc.q.get("id") ?? undefined} isNew={loc.q.get("nuevo") === "1"} onOpen={(id) => go(`g/${t.slug}/socios`, { id })} onClose={() => go(`g/${t.slug}/socios`)} onPay={setPaying} />}
            {section === "pagos" && <Payments t={t} />}
            {section === "app" && <MemberApp t={t} />}
            {section === "ajustes" && <Settings t={t} toast={toast} />}
          </div>
        )}
      </main>
      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-muted sm:px-6">
          <span>Pulso · demo · Diseño y desarrollo: <a href={STUDIO_URL} className="underline underline-offset-2">INIMEG ANALYTICS</a></span>
          <button onClick={() => { dispatch({ type: "reset" }); toast("Demo reiniciado con los datos de ejemplo"); go(""); }} className="rounded-lg border border-line px-2.5 py-1.5 font-semibold text-ink hover:border-ink">Reiniciar demo</button>
        </div>
      </footer>
      {t && <Drawer open={!!payMember} onClose={() => setPaying(null)} title="Registrar pago">{payMember && <PayForm t={t} m={payMember} onDone={(msg) => { setPaying(null); toast(msg); }} />}</Drawer>}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">{toastMsg && <div className="anim-in pointer-events-auto rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-lg">{toastMsg}</div>}</div>
    </div>
  );
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
