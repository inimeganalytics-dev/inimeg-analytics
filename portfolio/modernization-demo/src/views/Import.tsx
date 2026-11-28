import { useMemo, useRef, useState } from "react";
import { analyze, buildOps, draftErrors, dShort, exampleSheet, parseCsv, PRODUCTS, type Draft, type Order } from "../data/domain";
import { go, inputCls } from "../lib/router";
import { useStore } from "../lib/store";
import { btnGhost, btnPrimary, card, saveBlob } from "../lib/ui";
import { readXlsx, writeXlsx, type Cell } from "../lib/xlsx";

type Analysis = ReturnType<typeof analyze> & { file: string; rows: number };
const LVL = { info: "text-sky-800 bg-sky-50", warn: "text-amber-800 bg-amber-50", error: "text-red-800 bg-red-50" };

export function Import() {
  const { state, dispatch } = useStore();
  const [a, setA] = useState<Analysis | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const run = (file: string, rows: Cell[][]) => {
    try { const res = analyze(rows, state.orders); setA({ ...res, file, rows: rows.length }); setDrafts(res.drafts); setErr(""); }
    catch (e) { setErr((e as Error).message); setA(null); }
  };
  const onFile = async (f?: File) => {
    if (!f) return;
    if (f.size > 5_000_000) return setErr("El archivo supera 5 MB.");
    setBusy(true);
    try {
      if (/\.xlsx$/i.test(f.name)) run(f.name, await readXlsx(await f.arrayBuffer()));
      else if (/\.(csv|txt)$/i.test(f.name)) run(f.name, parseCsv(await f.text()));
      else setErr("Formato no soportado. Subí un .xlsx o .csv (los .xls viejos se guardan como .xlsx desde Excel).");
    } catch (e) { setErr(`No se pudo leer el archivo: ${(e as Error).message}`); }
    setBusy(false);
  };
  const useExample = async () => { setBusy(true); const blob = writeXlsx(exampleSheet()); run("PEDIDOS 2026 (ejemplo).xlsx", await readXlsx(await blob.arrayBuffer())); setBusy(false); };
  const upd = (i: number, patch: Partial<Draft>) => setDrafts((ds) => ds.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  const ready = drafts.filter((d) => d.include && !draftErrors(d).length);
  const blocked = drafts.filter((d) => d.include && draftErrors(d).length);
  const stats = useMemo(() => ({ info: drafts.flatMap((d) => d.issues).filter((x) => x.level === "info").length, fixedByUser: drafts.filter((d) => d.issues.some((x) => x.level === "error") && d.include && !draftErrors(d).length).length }), [drafts]);

  const confirm = () => {
    let next = Math.max(...state.orders.map((o) => o.number), 2400) + 1;
    const used = new Set(state.orders.map((o) => o.number));
    const orders: Order[] = ready.map((d, i) => {
      let number = d.number ?? next; while (used.has(number)) number = next++; used.add(number);
      return { id: `i${Date.now().toString(36)}${i}`, number, client: d.client, productId: d.productId, qty: d.qty!, due: d.due, notes: d.notes, priority: 100 + i, source: "planilla", ops: buildOps(d.productId, d.qty!), createdAt: new Date().toISOString() };
    });
    dispatch({ type: "import", orders, meta: { at: new Date().toISOString(), file: a!.file, count: orders.length, fixed: stats.fixedByUser, skipped: drafts.length - orders.length } });
    go("plan");
  };

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Importar la planilla de pedidos</h1>
      <p className="mt-1 max-w-3xl text-sm text-muted">Así se pasa del Excel al sistema sin tipear de nuevo: se lee el archivo, se reconocen las columnas, se unifican clientes y productos escritos de distintas formas y se marcan los datos que hay que corregir antes de cargar. <strong>La lectura es real</strong> y se hace en tu navegador: el archivo no se sube a ningún servidor.</p>
      {state.imported && <p className="mt-3 rounded-md bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">Ya se importó “{state.imported.file}”: {state.imported.count} pedidos. <a href="#/plan" className="font-semibold underline">Ver la planificación</a></p>}
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <button onClick={useExample} disabled={busy} className={`${card} p-5 text-left transition hover:border-ember disabled:opacity-60`}><span className="text-2xl" aria-hidden>📊</span><span className="mt-2 block font-semibold">Usar la planilla de ejemplo</span><span className="text-sm text-muted">“PEDIDOS 2026”, como la llevaba la oficina, con los errores de siempre.</span></button>
        <button onClick={() => input.current?.click()} disabled={busy} className={`${card} p-5 text-left transition hover:border-ember disabled:opacity-60`}><span className="text-2xl" aria-hidden>⬆️</span><span className="mt-2 block font-semibold">Subir mi archivo</span><span className="text-sm text-muted">.xlsx o .csv con columnas Pedido, Cliente, Producto, Cantidad y Entrega.</span></button>
        <button onClick={() => saveBlob("PEDIDOS 2026 (ejemplo).xlsx", writeXlsx(exampleSheet()))} className={`${card} p-5 text-left transition hover:border-ember`}><span className="text-2xl" aria-hidden>⬇️</span><span className="mt-2 block font-semibold">Descargar el ejemplo (.xlsx)</span><span className="text-sm text-muted">Abrilo en Excel, cambiá lo que quieras y subilo.</span></button>
      </div>
      <input ref={input} type="file" accept=".xlsx,.csv,text/csv" className="hidden" aria-label="Planilla" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
      {err && <p className="mt-4 rounded-md bg-red-50 px-4 py-2.5 text-sm text-red-800" role="alert">{err}</p>}
      {a && (
        <section className="mt-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {([["Archivo", a.file], ["Pedidos leídos", String(drafts.length)], ["Listos para cargar", String(ready.length)], ["Con datos a corregir", String(blocked.length)], ["Excluidos", String(drafts.filter((d) => !d.include).length)]] as const).map(([k, v]) => <div key={k} className={`${card} p-3.5`}><p className="text-xs font-semibold tracking-wide text-muted uppercase">{k}</p><p className="mt-1 truncate font-mono text-lg font-semibold" title={v}>{v}</p></div>)}
          </div>
          <p className="mt-3 text-xs text-muted">Títulos encontrados en la fila {a.headerRow + 1}: {Object.entries(a.columns).map(([k, v]) => `${v} → ${({ number: "pedido", client: "cliente", product: "producto", qty: "cantidad", due: "entrega", notes: "observaciones" } as Record<string, string>)[k]}`).join(" · ")}. {a.ignored} filas vacías o de totales ignoradas. {stats.info} correcciones automáticas.</p>
          <div className={`${card} mt-3 overflow-x-auto`}>
            <table className="w-full min-w-[1100px] text-sm">
              <thead className="border-b border-line bg-bg text-left text-xs tracking-wide text-muted uppercase"><tr><th className="px-3 py-2">Cargar</th><th className="px-2 py-2">Fila</th><th className="px-2 py-2">Pedido</th><th className="px-2 py-2">Cliente</th><th className="px-2 py-2">Producto</th><th className="px-2 py-2 text-right">Cant.</th><th className="px-2 py-2">Entrega</th><th className="px-3 py-2">Revisión</th></tr></thead>
              <tbody className="divide-y divide-line">{drafts.map((d, i) => { const errs = draftErrors(d); return (
                <tr key={i} className={!d.include ? "bg-stone-50 text-muted" : errs.length ? "bg-red-50/40" : ""}>
                  <td className="px-3 py-2"><input type="checkbox" checked={d.include} onChange={() => upd(i, { include: !d.include })} className="size-4 accent-[#EA580C]" aria-label={`Cargar fila ${d.row}`} /></td>
                  <td className="tabular px-2 py-2 font-mono text-xs">{d.row}</td>
                  <td className="tabular px-2 py-2 font-mono">{d.number ?? "—"}</td>
                  <td className="px-2 py-2"><span className="font-medium">{d.client}</span>{d.client !== d.clientRaw && <span className="block text-xs text-muted line-through">{d.clientRaw}</span>}</td>
                  <td className="px-2 py-2"><select aria-label={`Producto fila ${d.row}`} className={`${inputCls} py-1 text-xs ${!d.productId ? "border-red-400" : ""}`} value={d.productId} onChange={(e) => upd(i, { productId: e.target.value, include: d.include || (!d.productId && !!e.target.value) })}><option value="">— elegir —</option>{PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select><span className="mt-0.5 block text-xs text-muted">en la planilla: “{d.productRaw}”</span></td>
                  <td className="px-2 py-2 text-right"><input type="number" min={1} aria-label={`Cantidad fila ${d.row}`} className={`${inputCls} w-20 py-1 text-right text-xs ${!d.qty ? "border-red-400" : ""}`} value={d.qty ?? ""} onChange={(e) => upd(i, { qty: e.target.value ? Number(e.target.value) : null })} /></td>
                  <td className="px-2 py-2"><input type="date" aria-label={`Entrega fila ${d.row}`} className={`${inputCls} w-36 py-1 text-xs ${!d.due ? "border-red-400" : ""}`} value={d.due} onChange={(e) => upd(i, { due: e.target.value })} />{d.due && <span className="mt-0.5 block text-xs text-muted">{dShort(d.due)}</span>}</td>
                  <td className="px-3 py-2"><ul className="space-y-1">{d.issues.map((x, k) => <li key={k} className={`rounded px-1.5 py-0.5 text-xs ${LVL[x.level]} ${x.level === "error" && !errs.length && d.include ? "line-through opacity-60" : ""}`}>{x.text}</li>)}{!d.issues.length && <li className="text-xs text-emerald-700">✓ Sin observaciones</li>}</ul></td>
                </tr>); })}</tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button className={btnPrimary} disabled={!ready.length || !!state.imported} onClick={confirm}>{state.imported ? "Planilla ya importada" : `Crear ${ready.length} órdenes de producción`}</button>
            {blocked.length > 0 && <span className="text-sm text-red-700">{blocked.length} filas tienen datos por completar: corregilas o destildalas.</span>}
            <button className={btnGhost} onClick={() => { setA(null); setDrafts([]); }}>Descartar</button>
          </div>
        </section>
      )}
    </>
  );
}
