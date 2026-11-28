import { useRef, useState } from "react";
import { Drawer } from "../components/Drawer";
import { RunDetail } from "../components/RunDetail";
import { PageHeader } from "../components/ui";
import type { ReconRow } from "../data/seed";
import { money } from "../lib/engine";
import { btnGhost, btnPrimary, card, dShort, download, dt } from "../lib/format";
import { parseBankCsv, sampleCsv } from "../lib/recon";
import { useStore } from "../lib/store";
import { useRunner } from "../lib/useRunner";
import { LivePanel } from "./Flows";

const ST: Record<ReconRow["status"], string> = {
  conciliado: "bg-emerald-50 text-emerald-800", "fecha distinta": "bg-sky-50 text-sky-800", "gasto bancario": "bg-violet-50 text-violet-800",
  "sin identificar": "bg-red-50 text-red-800", "pendiente en banco": "bg-amber-50 text-amber-800",
};

export function Reconcile() {
  const { state } = useStore();
  const flow = state.flows.find((f) => f.id === "f3")!;
  const { live, run, busy, clear } = useRunner(300);
  const [filter, setFilter] = useState<ReconRow["status"] | "">("");
  const [err, setErr] = useState("");
  const [show, setShow] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const recon = state.recon;

  const process = (name: string, text: string) => {
    setErr("");
    const parsed = parseBankCsv(text);
    if (!parsed.rows.length) { setErr(parsed.errors[0] ?? "No se encontraron movimientos."); return; }
    setFilter("");
    run(flow, { trigger: "manual", bank: { file: name, ...parsed } });
  };
  const onFile = (f?: File) => {
    if (!f) return;
    if (f.size > 2_000_000) { setErr("El archivo supera 2 MB."); return; }
    f.text().then((t) => process(f.name, t));
  };
  const rows = recon?.rows.filter((r) => !filter || r.status === filter) ?? [];
  const counts = recon ? (Object.keys(ST) as ReconRow["status"][]).map((s) => ({ s, n: recon.rows.filter((r) => r.status === s).length })) : [];
  const auto = recon ? recon.rows.filter((r) => r.status === "conciliado" || r.status === "fecha distinta").length : 0;
  const bankRows = recon ? recon.rows.filter((r) => r.status !== "pendiente en banco").length : 0;

  return (
    <>
      <PageHeader title="Conciliación bancaria" sub={<>Cliente: Distribuidora Paraná Norte SA. Subí el extracto del banco en CSV y el flujo lo cruza contra el libro de bancos por importe y fecha. <strong>Este proceso es real</strong>: corre en tu navegador y el archivo no se envía a ningún servidor.</>} actions={<>
        <button className={btnGhost} onClick={() => download("extracto_ejemplo.csv", sampleCsv(state.ledger))}>⬇ Descargar CSV de ejemplo</button>
        <button className={btnGhost} onClick={() => file.current?.click()} disabled={busy}>⬆ Subir mi CSV</button>
        <button className={btnPrimary} onClick={() => process("extracto_ejemplo.csv", sampleCsv(state.ledger))} disabled={busy}>▶ Conciliar con el extracto de ejemplo</button>
      </>} />
      <input ref={file} type="file" accept=".csv,text/csv,text/plain" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} aria-label="Archivo CSV" />
      <div className="mb-4 rounded-lg bg-bg text-xs text-muted">Formato aceptado: columnas <span className="font-mono">fecha</span>, <span className="font-mono">descripción</span> e <span className="font-mono">importe</span> (o <span className="font-mono">débito</span>/<span className="font-mono">crédito</span>), separadas por punto y coma, coma o tabulación. Fechas dd/mm/aaaa o aaaa-mm-dd.</div>
      {err && <p className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-800" role="alert">{err}</p>}
      {live && <div className="mb-4 max-w-xl"><LivePanel live={live} flow={flow} onClose={clear} onOpen={setShow} /></div>}
      {recon ? (
        <>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-bold">{recon.file} <span className="text-sm font-normal text-muted">· procesado {dt(recon.at)}</span></h2><p className="text-sm text-muted"><strong className="text-ink">{bankRows ? Math.round((auto / bankRows) * 100) : 0} %</strong> de los movimientos del banco conciliados automáticamente</p></div>
          <div className="mb-3 flex flex-wrap gap-2">
            <button onClick={() => setFilter("")} aria-pressed={!filter} className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-line ${!filter ? "bg-ink text-white" : "bg-white"}`}>Todos · {recon.rows.length}</button>
            {counts.map(({ s, n }) => <button key={s} onClick={() => setFilter(s)} aria-pressed={filter === s} className={`rounded-full px-3 py-1 text-xs font-semibold ${filter === s ? "bg-ink text-white" : ST[s]}`}>{s.charAt(0).toUpperCase() + s.slice(1)} · {n}</button>)}
          </div>
          <div className={`${card} overflow-x-auto`}>
            <table className="w-full min-w-[760px] text-sm">
              <thead className="border-b border-line bg-bg text-left text-xs tracking-wide text-muted uppercase"><tr><th className="px-4 py-2.5">Fecha</th><th className="px-2 py-2.5">Movimiento</th><th className="px-2 py-2.5 text-right">Importe</th><th className="px-2 py-2.5">Resultado</th><th className="px-4 py-2.5">Detalle</th></tr></thead>
              <tbody className="divide-y divide-line">{rows.map((r, i) => (
                <tr key={i}><td className="tabular px-4 py-2">{dShort(r.date)}</td><td className="px-2 py-2">{r.desc}</td><td className={`tabular px-2 py-2 text-right ${r.amount < 0 ? "text-red-700" : ""}`}>{money(r.amount)}</td><td className="px-2 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ST[r.status]}`}>{r.status}</span></td><td className="px-4 py-2 text-xs text-muted">{r.note}</td></tr>
              ))}</tbody>
            </table>
          </div>
          <div className="mt-3"><button className={btnGhost} onClick={() => download(`conciliacion_${recon.file}`, ["fecha;movimiento;importe;resultado;detalle", ...recon.rows.map((r) => `${r.date};${r.desc};${r.amount.toFixed(2).replace(".", ",")};${r.status};${r.note ?? ""}`)].join("\n"))}>⬇ Exportar resultado</button></div>
        </>
      ) : !live && <div className={`${card} p-10 text-center text-sm text-muted`}>Todavía no se procesó ningún extracto. Probá con el de ejemplo o subí uno propio.</div>}
      <Drawer open={!!show} onClose={() => setShow(null)} title="Detalle de la ejecución">{show && state.runs.find((r) => r.id === show) && <RunDetail run={state.runs.find((r) => r.id === show)!} />}</Drawer>
    </>
  );
}
