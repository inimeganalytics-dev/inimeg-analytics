import { useEffect } from "react";
import { useOnline } from "./lib/format";
import { go, useLoc } from "./lib/router";
import { StoreProvider, useStore } from "./lib/store";
import { Board, OfficeDrawers, Orders } from "./views/Office";
import { Report } from "./views/Report";
import { TechApp } from "./views/Tech";

const STUDIO_URL = import.meta.env.VITE_STUDIO_URL || "http://localhost:3000";

function Shell() {
  const { state, dispatch } = useStore();
  const loc = useLoc();
  const [p0, p1, p2] = loc.path;
  const online = useOnline(state.offlineSim);
  // Al volver la conexión, se envían solos los cambios guardados en el teléfono.
  useEffect(() => {
    if (!online || !state.pending.length) return;
    const x = setTimeout(() => dispatch({ type: "sync" }), 2500);
    return () => clearTimeout(x);
  }, [online, state.pending.length, dispatch]);
  if (p0 === "informe" && p1) return <Report id={p1} />;
  const area = p0 === "tecnico" ? "tecnico" : "oficina";
  const techId = p1 ?? "t1";
  const openOrder = (id: string) => go(loc.path.join("/") || "oficina", { orden: id });
  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-[#061A33] px-4 py-2 text-center text-xs text-white/80">Proyecto demostrativo de <a href={STUDIO_URL} className="font-semibold text-white underline underline-offset-2">INIMEG ANALYTICS</a> · Empresa, clientes y datos ficticios</div>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="#/" className="flex items-center gap-2.5"><img src="/favicon.svg" alt="" className="size-8" /><span className="leading-tight"><span className="block text-lg font-extrabold">Frío Sur</span><span className="text-xs text-muted">Servicio técnico · climatización</span></span></a>
          <nav aria-label="Áreas" className="flex rounded-xl bg-bg p-1 text-sm font-semibold">
            <a href="#/oficina" aria-current={area === "oficina" && p1 !== "ordenes" ? "page" : undefined} className={`rounded-lg px-3 py-1.5 ${area === "oficina" && p1 !== "ordenes" ? "bg-white shadow-sm" : "text-muted"}`}>Despacho</a>
            <a href="#/oficina/ordenes" aria-current={p1 === "ordenes" ? "page" : undefined} className={`rounded-lg px-3 py-1.5 ${p1 === "ordenes" ? "bg-white shadow-sm" : "text-muted"}`}>Órdenes</a>
            <a href="#/tecnico" aria-current={area === "tecnico" ? "page" : undefined} className={`rounded-lg px-3 py-1.5 ${area === "tecnico" ? "bg-white shadow-sm" : "text-muted"}`}>App del técnico</a>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {area === "oficina" && (p1 === "ordenes" ? <Orders loc={loc} onOpen={openOrder} /> : <Board onOpen={openOrder} />)}
        {area === "oficina" && <OfficeDrawers loc={loc} />}
        {area === "tecnico" && (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div className="order-2 space-y-4 lg:order-1">
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">App del técnico</h1>
              <p className="max-w-xl text-sm text-muted">Es una app web instalable (PWA): en el teléfono se agrega a la pantalla de inicio y abre aunque no haya señal. Las órdenes, el checklist, las fotos y la firma se guardan en el dispositivo y se envían a la oficina cuando vuelve la conexión.</p>
              <div className="rounded-2xl border border-line bg-white p-5 text-sm">
                <label className="block font-semibold" htmlFor="tech">Ver como</label>
                <select id="tech" className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2.5" value={techId} onChange={(e) => go(`tecnico/${e.target.value}`)}>{state.techs.map((t) => <option key={t.id} value={t.id}>{t.name} · zona {t.zone}</option>)}</select>
                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-bg p-3">
                  <span><span className="block font-semibold">Simular sin conexión</span><span className="text-xs text-muted">Como entrar a un sótano o a una zona sin señal</span></span>
                  <button role="switch" aria-checked={state.offlineSim} aria-label="Simular sin conexión" onClick={() => dispatch({ type: "offlineSim", on: !state.offlineSim })} className={`relative h-6 w-11 shrink-0 rounded-full transition ${state.offlineSim ? "bg-amber-500" : "bg-slate-300"}`}><span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition ${state.offlineSim ? "left-[22px]" : "left-0.5"}`} /></button>
                </div>
                <ol className="mt-4 list-decimal space-y-1 pl-5 text-muted">
                  <li>Abrí una orden asignada y tocá “Iniciar trabajo”.</li>
                  <li>Activá “sin conexión”, completá checklist, materiales, una foto y la firma.</li>
                  <li>Mirá el despacho: la orden figura con cambios pendientes (⏳).</li>
                  <li>Volvé a conectar: se sincroniza sola y queda el informe PDF.</li>
                </ol>
              </div>
            </div>
            <div className="order-1 mx-auto w-full max-w-[400px] lg:order-2">
              <div className="overflow-hidden rounded-[40px] border-[10px] border-ink bg-ink shadow-2xl"><div className="h-[760px] overflow-hidden rounded-[30px]"><TechApp techId={techId} orderId={p2} /></div></div>
            </div>
          </div>
        )}
      </main>
      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-muted sm:px-6">
          <span>Frío Sur · demo · Diseño y desarrollo: <a href={STUDIO_URL} className="underline underline-offset-2">INIMEG ANALYTICS</a></span>
          <button onClick={() => { dispatch({ type: "reset" }); go("oficina"); }} className="rounded-lg border border-line px-2.5 py-1.5 font-semibold text-ink hover:border-ink">Reiniciar demo</button>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
