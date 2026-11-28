import { lazy, Suspense, useMemo, useState } from "react";
import { BRANCHES, buildDataset } from "./data/seed";
import { dateOf, type Filter } from "./lib/metrics";
import { downloadCsv, useHashRoute, useSettings } from "./lib/settings";
import { Button } from "./components/ui";
import { BRANCH_COLORS } from "./lib/theme";

const Overview = lazy(() => import("./views/Overview").then((m) => ({ default: m.Overview })));
const Branches = lazy(() => import("./views/Branches").then((m) => ({ default: m.Branches })));
const Products = lazy(() => import("./views/Products").then((m) => ({ default: m.Products })));
const Hours = lazy(() => import("./views/Hours").then((m) => ({ default: m.Hours })));
const Alerts = lazy(() => import("./views/Alerts").then((m) => ({ default: m.Alerts })));
const Settings = lazy(() => import("./views/Settings").then((m) => ({ default: m.Settings })));

const ROUTES = ["resumen", "sucursales", "productos", "horarios", "alertas", "ajustes"] as const;
type Route = (typeof ROUTES)[number];
const NAV: { id: Route; label: string; icon: string }[] = [
  { id: "resumen", label: "Resumen", icon: "M4 13h6V4H4v9Zm0 7h6v-5H4v5Zm10 0h6v-9h-6v9Zm0-16v5h6V4h-6Z" },
  { id: "sucursales", label: "Sucursales", icon: "M3 21V9l9-6 9 6v12h-6v-7H9v7H3Z" },
  { id: "productos", label: "Productos", icon: "M7 3v8a3 3 0 0 0 2 2.83V21h2v-7.17A3 3 0 0 0 13 11V3h-2v6h-1V3H9v6H8V3H7Zm10 0c-1.66 0-3 2.24-3 5v6h2v7h2V3h-1Z" },
  { id: "horarios", label: "Horarios", icon: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 10.41V6h-2v7.24l4.4 3.3 1.2-1.6L13 12.41Z" },
  { id: "alertas", label: "Alertas", icon: "M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22Zm7-6V11a7 7 0 0 0-5.5-6.84V3h-3v1.16A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2Z" },
  { id: "ajustes", label: "Ajustes", icon: "M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.6 7.6 0 0 0-1.7-1L15 3h-4l-.4 2.9a7.6 7.6 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.6 7.6 0 0 0 1.7 1L11 21h4l.4-2.9a7.6 7.6 0 0 0 1.7-1l2.5 1 2-3.5-2.2-1.6ZM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z" },
];
const PRESETS = [
  { id: "7", label: "7 días", days: 7 },
  { id: "30", label: "30 días", days: 30 },
  { id: "90", label: "90 días", days: 90 },
  { id: "365", label: "12 meses", days: 365 },
] as const;
const TITLES: Record<Route, string> = { resumen: "Resumen", sucursales: "Sucursales", productos: "Productos y carta", horarios: "Horarios y personal", alertas: "Alertas", ajustes: "Ajustes" };
const STUDIO_URL = import.meta.env.VITE_STUDIO_URL || "http://localhost:3000";

export default function App() {
  const ds = useMemo(() => buildDataset(), []);
  const route = useHashRoute(ROUTES, "resumen");
  const { settings, setSettings, reset } = useSettings();
  const [preset, setPreset] = useState<(typeof PRESETS)[number]["id"]>("30");
  const [selected, setSelected] = useState<number[]>(BRANCHES.map((_, i) => i));

  const days = PRESETS.find((p) => p.id === preset)!.days;
  const filter: Filter = useMemo(() => ({ range: { from: ds.days - days, to: ds.days - 1 }, branches: selected }), [ds, days, selected]);
  const fmt = (d: number) => dateOf(ds, d).toLocaleDateString("es-AR", { day: "numeric", month: "short", year: "numeric" });
  const toggle = (i: number) => setSelected((s) => (s.includes(i) ? (s.length > 1 ? s.filter((x) => x !== i) : s) : [...s, i].sort()));

  const exportDaily = () => {
    const rows: (string | number)[][] = [["Fecha", "Sucursal", "Tickets", "Ventas ARS", "Costo mercadería ARS"]];
    for (let d = filter.range.from; d <= filter.range.to; d++)
      for (const b of filter.branches) rows.push([dateOf(ds, d).toISOString().slice(0, 10), BRANCHES[b].name, ds.tickets[d * 4 + b], Math.round(ds.revenue[d * 4 + b]), Math.round(ds.cost[d * 4 + b])]);
    downloadCsv(`mesa-ventas-${preset}d.csv`, rows);
  };

  const showFilters = route !== "alertas" && route !== "ajustes";

  return (
    <div className="min-h-screen">
      <div className="bg-ink px-4 py-2 text-center text-xs text-cream/85">
        Proyecto demostrativo de <a href={STUDIO_URL} className="font-semibold text-cream underline underline-offset-2">INIMEG ANALYTICS</a> · Empresa y datos ficticios
      </div>
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        <aside className="border-b border-line lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0">
          <div className="flex items-center gap-3 px-4 py-4 lg:px-5 lg:py-6">
            <img src="/favicon.svg" alt="" className="size-9" />
            <div>
              <p className="font-display text-xl leading-none font-semibold">Mesa</p>
              <p className="text-xs text-muted">Cocina de barrio · 4 locales</p>
            </div>
          </div>
          <nav aria-label="Secciones" className="overflow-x-auto px-2 pb-2 lg:px-3">
            <ul className="flex gap-1 lg:flex-col">
              {NAV.map((n) => (
                <li key={n.id}>
                  <a href={`#/${n.id}`} aria-current={route === n.id ? "page" : undefined}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${route === n.id ? "bg-forest text-cream" : "text-ink/80 hover:bg-line/50"}`}>
                    <svg viewBox="0 0 24 24" className="size-4.5 fill-current" aria-hidden><path d={n.icon} fillRule="evenodd" /></svg>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden px-5 pt-6 text-xs text-muted lg:block">
            <p>Datos actualizados al {fmt(ds.days - 1)}.</p>
            <p className="mt-4">Diseño y desarrollo: <a href={STUDIO_URL} className="underline underline-offset-2">INIMEG ANALYTICS</a></p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{TITLES[route]}</h1>
              {showFilters && <p className="mt-1 text-sm text-muted">{fmt(filter.range.from)} al {fmt(filter.range.to)} · comparado con el período anterior equivalente</p>}
            </div>
            {showFilters && <Button onClick={exportDaily}>
              <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden><path d="M12 16 7 11l1.4-1.4 2.6 2.6V4h2v8.2l2.6-2.6L17 11l-5 5Zm-7 4v-2h14v2H5Z" /></svg>
              Exportar ventas
            </Button>}
          </header>

          {showFilters && (
            <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <div role="radiogroup" aria-label="Período" className="inline-flex rounded-lg border border-line bg-paper p-1">
                {PRESETS.map((p) => (
                  <button key={p.id} role="radio" aria-checked={preset === p.id} onClick={() => setPreset(p.id)}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium ${preset === p.id ? "bg-ink text-cream" : "text-ink/75 hover:text-ink"}`}>{p.label}</button>
                ))}
              </div>
              <fieldset className="flex flex-wrap gap-2">
                <legend className="sr-only">Sucursales</legend>
                {BRANCHES.map((b, i) => {
                  const on = selected.includes(i);
                  return (
                    <button key={b.id} aria-pressed={on} onClick={() => toggle(i)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors ${on ? "border-ink/20 bg-paper font-medium" : "border-dashed border-line text-muted"}`}>
                      <span className="size-2.5 rounded-full" style={{ background: on ? BRANCH_COLORS[b.id] : "#CFC6B2" }} />{b.name}
                    </button>
                  );
                })}
              </fieldset>
            </div>
          )}

          <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-line/40" />}>
            {route === "resumen" && <Overview ds={ds} filter={filter} targetFoodCost={settings.targetFoodCost} />}
            {route === "sucursales" && <Branches ds={ds} filter={filter} goals={settings.monthlyGoal} />}
            {route === "productos" && <Products ds={ds} filter={filter} />}
            {route === "horarios" && <Hours ds={ds} filter={filter} />}
            {route === "alertas" && <Alerts ds={ds} targetFoodCost={settings.targetFoodCost} />}
            {route === "ajustes" && <Settings settings={settings} setSettings={setSettings} reset={reset} />}
          </Suspense>

          <footer className="mt-10 border-t border-line pt-5 pb-8 text-xs text-muted lg:hidden">
            Datos actualizados al {fmt(ds.days - 1)} · Diseño y desarrollo: <a href={STUDIO_URL} className="underline underline-offset-2">INIMEG ANALYTICS</a>
          </footer>
        </main>
      </div>
    </div>
  );
}
