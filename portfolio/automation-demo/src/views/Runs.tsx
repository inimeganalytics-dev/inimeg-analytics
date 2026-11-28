import { Drawer } from "../components/Drawer";
import { RunDetail } from "../components/RunDetail";
import { Badge, PageHeader } from "../components/ui";
import { card, dt, dur } from "../lib/format";
import { go, inputCls, type Loc } from "../lib/router";
import { useStore } from "../lib/store";

export function Runs({ loc }: { loc: Loc }) {
  const { state } = useStore();
  const flow = loc.q.get("flujo") ?? "";
  const status = loc.q.get("estado") ?? "";
  const open = loc.q.get("run");
  const set = (k: string, v: string) => go("ejecuciones", { flujo: flow, estado: status, [k]: v, run: "" });
  const rows = state.runs.filter((r) => (!flow || r.flowId === flow) && (!status || r.status === status));
  const run = open ? state.runs.find((r) => r.id === open) : undefined;
  return (
    <>
      <PageHeader title="Registro de ejecuciones" sub="Cada vez que corre un flujo queda registrado qué hizo cada paso, cuánto tardó y qué casos tuvieron problemas." />
      <div className="mb-4 flex flex-wrap gap-2">
        <select aria-label="Flujo" className={`${inputCls} w-auto`} value={flow} onChange={(e) => set("flujo", e.target.value)}><option value="">Todos los flujos</option>{state.flows.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
        <select aria-label="Estado" className={`${inputCls} w-auto`} value={status} onChange={(e) => set("estado", e.target.value)}><option value="">Todos los estados</option><option value="ok">Completas</option><option value="partial">Con observaciones</option><option value="error">Fallidas</option></select>
        <span className="self-center text-sm text-muted">{rows.length} ejecuciones</span>
      </div>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-line bg-bg text-left text-xs tracking-wide text-muted uppercase"><tr><th className="px-4 py-2.5">Fecha</th><th className="px-2 py-2.5">Flujo</th><th className="px-2 py-2.5">Disparo</th><th className="px-2 py-2.5 text-right">Casos</th><th className="px-2 py-2.5 text-right">Con error</th><th className="px-2 py-2.5 text-right">Duración</th><th className="px-4 py-2.5">Estado</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id} className="cursor-pointer hover:bg-bg" onClick={() => go("ejecuciones", { flujo: flow, estado: status, run: r.id })}>
                <td className="tabular px-4 py-2.5"><a href={`#/ejecuciones?run=${r.id}`} onClick={(e) => e.preventDefault()} className="font-medium">{dt(r.at)}</a></td>
                <td className="px-2 py-2.5">{state.flows.find((f) => f.id === r.flowId)?.name}</td>
                <td className="px-2 py-2.5 text-muted">{r.trigger}</td>
                <td className="tabular px-2 py-2.5 text-right">{r.items}</td>
                <td className={`tabular px-2 py-2.5 text-right ${r.errItems ? "font-semibold text-red-700" : "text-muted"}`}>{r.errItems}</td>
                <td className="tabular px-2 py-2.5 text-right text-muted">{dur(r.ms)}</td>
                <td className="px-4 py-2.5"><Badge status={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="p-6 text-center text-sm text-muted">No hay ejecuciones con esos filtros.</p>}
      </div>
      <Drawer open={!!run} onClose={() => go("ejecuciones", { flujo: flow, estado: status })} title="Detalle de la ejecución">{run && <RunDetail run={run} />}</Drawer>
    </>
  );
}
