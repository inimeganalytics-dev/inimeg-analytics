import { useState } from "react";
import { Drawer } from "../components/Drawer";
import { RunDetail } from "../components/RunDetail";
import { PageHeader } from "../components/ui";
import { money } from "../lib/engine";
import { btnGhost, btnPrimary, card, dShort, download, dt } from "../lib/format";
import { inputCls } from "../lib/router";
import { useStore } from "../lib/store";
import { useRunner } from "../lib/useRunner";
import { LivePanel, SimulateMail } from "./Flows";

export function Docs() {
  const { state } = useStore();
  const flow = state.flows.find((f) => f.id === "f2")!;
  const { live, run, busy, clear } = useRunner(320);
  const [book, setBook] = useState("");
  const [q, setQ] = useState("");
  const [show, setShow] = useState<string | null>(null);
  const name = (id: string) => state.clients.find((c) => c.id === id)?.name ?? "";
  const rows = [...state.docs].reverse().filter((d) => (!book || d.book === book) && (!q || `${name(d.clientId)} ${d.number}`.toLowerCase().includes(q.toLowerCase())));
  const total = rows.reduce((s, d) => s + d.total, 0);
  const period = new Date().toISOString().slice(0, 7);
  return (
    <>
      <PageHeader title="Comprobantes" sub="Los clientes mandan sus facturas por email; el flujo “Recepción de comprobantes” las lee, identifica, descarta duplicados y las carga en la planilla de IVA del período." actions={<><SimulateMail /><button className={btnPrimary} disabled={busy || !state.inbox.length || !flow.active} onClick={() => run(flow, { trigger: "manual" })}>▶ Procesar bandeja</button></>} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          <section className={`${card} p-5`}>
            <h2 className="font-bold">Bandeja de comprobantes@ <span className="text-sm font-normal text-muted">· {state.inbox.length} sin procesar</span></h2>
            <ul className="mt-3 divide-y divide-line">{state.inbox.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"><span className="min-w-0"><span className="font-mono text-xs">{d.file}</span><span className="block text-xs text-muted">{d.from} · “{d.subject}” · {dt(d.receivedAt)}</span></span>{!d.readable && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">revisión manual</span>}</li>
            ))}</ul>
            {!state.inbox.length && <p className="mt-2 text-sm text-muted">Bandeja vacía. Usá “Simular correo entrante” para que lleguen comprobantes nuevos.</p>}
          </section>
          <section className={`${card} overflow-hidden`}>
            <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
              <h2 className="mr-auto font-bold">Planilla IVA {period}</h2>
              <input className={`${inputCls} w-48`} placeholder="Cliente o número" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar comprobante" />
              <select aria-label="Libro" className={`${inputCls} w-auto`} value={book} onChange={(e) => setBook(e.target.value)}><option value="">Ambos libros</option><option>Compras</option><option>Ventas</option></select>
              <button className={btnGhost} onClick={() => download(`iva_${period}.csv`, ["cliente;libro;tipo;numero;fecha;total;iva;carpeta", ...rows.map((d) => `${name(d.clientId)};${d.book};${d.type};${d.number};${d.date};${d.total};${d.vat};${d.path}`)].join("\n"))}>⬇ CSV</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="bg-bg text-left text-xs tracking-wide text-muted uppercase"><tr><th className="px-4 py-2">Cliente</th><th className="px-2 py-2">Libro</th><th className="px-2 py-2">Comprobante</th><th className="px-2 py-2">Fecha</th><th className="px-2 py-2 text-right">Total</th><th className="px-4 py-2">IVA</th></tr></thead>
                <tbody className="divide-y divide-line">{rows.slice(0, 60).map((d) => (
                  <tr key={d.id} className={Date.now() - Date.parse(d.addedAt) < 120000 ? "bg-mint/60" : ""}><td className="px-4 py-2">{name(d.clientId)}</td><td className="px-2 py-2">{d.book}</td><td className="px-2 py-2"><span className="block">{d.type}</span><span className="font-mono text-xs text-muted">{d.number}</span></td><td className="tabular px-2 py-2">{dShort(d.date)}</td><td className="tabular px-2 py-2 text-right">{money(d.total)}</td><td className="px-4 py-2 text-muted">{d.vat}</td></tr>
                ))}</tbody>
                <tfoot className="border-t border-line bg-bg font-semibold"><tr><td className="px-4 py-2" colSpan={4}>{rows.length} comprobantes{rows.length > 60 ? " (se muestran 60)" : ""}</td><td className="tabular px-2 py-2 text-right">{money(total)}</td><td /></tr></tfoot>
              </table>
            </div>
          </section>
        </div>
        <aside className="space-y-4 lg:self-start">
          {live ? <LivePanel live={live} flow={flow} onClose={clear} onOpen={setShow} /> : (
            <div className={`${card} p-5 text-sm`}>
              <h2 className="font-bold">Qué hace el flujo</h2>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted">{flow.steps.filter((s) => s.enabled).map((s) => <li key={s.id}>{s.label}</li>)}</ol>
              <p className="mt-3 text-xs text-muted">En producción la extracción usa el código QR fiscal de las facturas electrónicas y OCR para el resto. Acá los datos vienen precargados con cada adjunto.</p>
              <a href="#/flujos/f2" className="mt-3 inline-block font-semibold text-teal hover:underline">Ver o editar el flujo →</a>
            </div>
          )}
        </aside>
      </div>
      <Drawer open={!!show} onClose={() => setShow(null)} title="Detalle de la ejecución">{show && state.runs.find((r) => r.id === show) && <RunDetail run={state.runs.find((r) => r.id === show)!} />}</Drawer>
    </>
  );
}
