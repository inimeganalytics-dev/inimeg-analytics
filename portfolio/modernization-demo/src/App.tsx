import { useLoc } from "./lib/router";
import { StoreProvider, useStore } from "./lib/store";
import { Import } from "./views/Import";
import { Orders, Panel, Plan, Plant } from "./views/Views";

const STUDIO_URL = import.meta.env.VITE_STUDIO_URL || "http://localhost:3000";
const NAV: [string, string][] = [["", "Panel"], ["importar", "Importar planilla"], ["pedidos", "Órdenes"], ["plan", "Planificación"], ["planta", "Planta"]];

function Shell() {
  const { dispatch } = useStore();
  const loc = useLoc();
  const p0 = loc.path[0] ?? "";
  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-black px-4 py-2 text-center text-xs text-white/80">Proyecto demostrativo de <a href={STUDIO_URL} className="font-semibold text-white underline underline-offset-2">INIMEG ANALYTICS</a> · Empresa, clientes y pedidos ficticios</div>
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pt-3 sm:px-6">
          <a href="#/" className="flex items-center gap-2.5"><img src="/favicon.svg" alt="" className="size-8" /><span className="leading-tight"><span className="block font-bold tracking-wide uppercase">Metalúrgica Ferro</span><span className="text-xs text-white/60">Gestión de producción</span></span></a>
        </div>
        <nav aria-label="Principal" className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pt-2 sm:px-6">
          {NAV.map(([k, l]) => <a key={k} href={`#/${k}`} aria-current={p0 === k ? "page" : undefined} className={`shrink-0 border-b-2 px-3 py-2.5 text-sm font-semibold whitespace-nowrap ${p0 === k ? "border-ember text-white" : "border-transparent text-white/65 hover:text-white"}`}>{l}</a>)}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {p0 === "" && <Panel />}
        {p0 === "importar" && <Import />}
        {p0 === "pedidos" && <Orders loc={loc} />}
        {p0 === "plan" && <Plan />}
        {p0 === "planta" && <Plant />}
      </main>
      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-muted sm:px-6">
          <span>Metalúrgica Ferro · demo · Diseño y desarrollo: <a href={STUDIO_URL} className="underline underline-offset-2">INIMEG ANALYTICS</a></span>
          <button onClick={() => { dispatch({ type: "reset" }); window.location.hash = "/"; }} className="rounded-md border border-line px-2.5 py-1.5 font-semibold text-ink hover:border-ink">Reiniciar demo</button>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>;
}
