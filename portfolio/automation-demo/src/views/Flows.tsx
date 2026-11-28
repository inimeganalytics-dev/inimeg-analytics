import { useState } from "react";
import { Drawer } from "../components/Drawer";
import { RunDetail } from "../components/RunDetail";
import { Badge, PageHeader, StepDot, Toggle } from "../components/ui";
import type { Flow, InboxDoc, Step } from "../data/seed";
import { FILTERS, STEP_INFO, VARS, render } from "../lib/engine";
import { btnGhost, btnPrimary, card, dt, dur, nextRunLabel } from "../lib/format";
import { go, inputCls } from "../lib/router";
import { useStore } from "../lib/store";
import { useRunner, type Live } from "../lib/useRunner";

const TRIGGER_ICON: Record<Flow["trigger"]["kind"], string> = { schedule: "⏰", email: "📨", upload: "⬆️", form: "📝" };

export function FlowList() {
  const { state, dispatch } = useStore();
  return (
    <>
      <PageHeader title="Flujos" sub="Cada flujo es una secuencia de pasos que reemplaza una tarea repetitiva del estudio. Entrá a uno para ver los pasos, editarlos o ejecutarlo." />
      <div className="grid gap-4 md:grid-cols-2">
        {state.flows.map((f) => {
          const runs = state.runs.filter((r) => r.flowId === f.id);
          const last = runs[0];
          const items = runs.reduce((s, r) => s + r.okItems, 0);
          return (
            <article key={f.id} className={`${card} flex flex-col p-5 transition hover:border-teal/50`}>
              <div className="flex items-start justify-between gap-3">
                <a href={`#/flujos/${f.id}`} className="group"><h2 className="text-lg font-bold group-hover:text-teal">{f.name}</h2><p className="mt-0.5 text-xs text-muted"><span aria-hidden>{TRIGGER_ICON[f.trigger.kind]}</span> {f.trigger.label}</p></a>
                <Toggle on={f.active} onChange={(v) => dispatch({ type: "flow", id: f.id, patch: { active: v } })} label={`Activar ${f.name}`} />
              </div>
              <p className="mt-3 flex-1 text-sm text-muted">{f.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-1.5" aria-label="Pasos">
                {f.steps.map((s) => <span key={s.id} title={s.label} className={`grid size-7 place-items-center rounded-md border text-sm ${s.enabled ? "border-line bg-bg" : "border-dashed border-line opacity-40"}`}>{STEP_INFO[s.kind].icon}</span>)}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
                <span>{last ? <>Última: {dt(last.at)} <Badge status={last.status} /></> : "Sin ejecuciones"}</span>
                <span className="tabular">{items} casos en 30 días · ≈ {Math.round((items * f.manualMinutes) / 60)} h ahorradas</span>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

function summary(s: Step, webhookUrl: string) {
  switch (s.kind) {
    case "buscar_vencimientos": return `Próximos ${s.config.dias} días`;
    case "filtro": return `Si: ${FILTERS[s.config.condicion]?.label ?? "—"}`;
    case "enviar_email": return `Asunto: ${s.config.asunto}`;
    case "enviar_whatsapp": case "crear_tarea": return (s.config.plantilla ?? s.config.texto ?? "").slice(0, 70) + "…";
    case "guardar_carpeta": return s.config.ruta;
    case "conciliar": return `Tolerancia de fecha: ${s.config.tolerancia} días`;
    case "webhook": return webhookUrl ? `POST ${webhookUrl.replace(/^https:\/\//, "").slice(0, 40)}` : "Sin URL configurada";
    default: return STEP_INFO[s.kind].help;
  }
}

export function FlowEditor({ id }: { id: string }) {
  const { state, dispatch } = useStore();
  const flow = state.flows.find((f) => f.id === id);
  const [sel, setSel] = useState<string | null>(null);
  const [adding, setAdding] = useState<number | null>(null);
  const [showRun, setShowRun] = useState<string | null>(null);
  const { live, run, busy, clear } = useRunner();
  if (!flow) return <p>Flujo no encontrado. <a className="text-teal" href="#/flujos">Volver</a></p>;
  const step = flow.steps.find((s) => s.id === sel);
  const liveHere = live?.flowId === flow.id ? live : null;
  const runs = state.runs.filter((r) => r.flowId === flow.id).slice(0, 6);

  const execute = () => {
    setSel(null);
    if (flow.id === "f3") return go("conciliacion");
    if (flow.id === "f4") return go("clientes", { nuevo: "1" });
    run(flow, { trigger: "manual" });
  };
  const addStep = (index: number, kind: Step["kind"]) => {
    const newId = `${flow.id}x${Date.now().toString(36)}`;
    dispatch({ type: "stepAdd", flowId: flow.id, index, kind, id: newId });
    setAdding(null); setSel(newId);
  };

  return (
    <>
      <a href="#/flujos" className="text-sm text-muted hover:text-ink">← Flujos</a>
      <PageHeader title={flow.name} sub={flow.description} actions={<>
        {flow.id === "f2" && <SimulateMail />}
        <button className={btnPrimary} onClick={execute} disabled={busy || !flow.active}>{busy ? "Ejecutando…" : flow.id === "f3" ? "Subir extracto" : flow.id === "f4" ? "Probar con el formulario" : "▶ Ejecutar ahora"}</button>
      </>} />
      {!flow.active && <p className="mb-4 rounded-lg bg-amber-50 px-4 py-2.5 text-sm text-amber-900">El flujo está pausado. Activalo desde la lista de flujos para ejecutarlo.</p>}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className={`${card} p-4 sm:p-6`} style={{ backgroundImage: "radial-gradient(#dfe5ee 1px, transparent 1px)", backgroundSize: "18px 18px" }}>
          <div className="mx-auto max-w-md">
            <div className="rounded-xl border-2 border-teal bg-white p-3.5 shadow-sm">
              <p className="text-[11px] font-bold tracking-wider text-teal uppercase">Disparador</p>
              <p className="mt-0.5 font-semibold"><span aria-hidden>{TRIGGER_ICON[flow.trigger.kind]}</span> {flow.trigger.label}</p>
            </div>
            {flow.steps.map((s, i) => {
              const log = liveHere?.logs[i];
              const running = !!liveHere && !liveHere.done && liveHere.current === i;
              return (
                <div key={s.id}>
                  <Connector onAdd={() => setAdding(adding === i ? null : i)} open={adding === i} onPick={(k) => addStep(i, k)} />
                  <button onClick={() => setSel(s.id === sel ? null : s.id)} aria-pressed={sel === s.id} className={`flex w-full items-start gap-3 rounded-xl border bg-white p-3.5 text-left shadow-sm transition ${sel === s.id ? "border-teal ring-2 ring-teal/20" : "border-line hover:border-slate-300"} ${s.enabled ? "" : "opacity-55"}`}>
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mint text-lg" aria-hidden>{STEP_INFO[s.kind].icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-bold tracking-wider text-muted uppercase">{STEP_INFO[s.kind].group}{!s.enabled && " · desactivado"}</span>
                      <span className="block font-semibold">{s.label}</span>
                      <span className="mt-0.5 block truncate text-xs text-muted">{summary(s, state.settings.webhookUrl)}</span>
                    </span>
                    {liveHere && <span className="flex flex-col items-end gap-1"><StepDot status={log?.status} running={running} />{log && log.status !== "skipped" && <span className="tabular text-[10px] text-muted">{dur(log.ms)}</span>}</span>}
                  </button>
                </div>
              );
            })}
            <Connector onAdd={() => setAdding(adding === flow.steps.length ? null : flow.steps.length)} open={adding === flow.steps.length} onPick={(k) => addStep(flow.steps.length, k)} end />
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          {liveHere ? <LivePanel live={liveHere} flow={flow} onClose={clear} onOpen={(rid) => setShowRun(rid)} />
            : step ? <StepPanel flow={flow} step={step} onClose={() => setSel(null)} />
            : <div className={`${card} p-5`}>
                <h2 className="font-bold">Cómo funciona</h2>
                <p className="mt-2 text-sm text-muted">Tocá un paso para editar su configuración, o el botón + entre pasos para agregar uno nuevo. Los cambios se guardan solos.</p>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div><dt className="text-xs text-muted">Responsable</dt><dd className="font-semibold">{state.staff.find((s) => s.id === flow.ownerId)?.name}</dd></div>
                  <div><dt className="text-xs text-muted">Estado</dt><dd className="font-semibold">{nextRunLabel(flow)}</dd></div>
                  <div className="col-span-2"><dt className="text-xs text-muted"><label htmlFor="mm">Minutos que lleva a mano cada caso (para estimar el ahorro)</label></dt><dd><input id="mm" type="number" min={0} className={`${inputCls} mt-1 w-28`} value={flow.manualMinutes} onChange={(e) => dispatch({ type: "flow", id: flow.id, patch: { manualMinutes: Math.max(0, Number(e.target.value)) } })} /></dd></div>
                </dl>
              </div>}
          <div className={`${card} p-5`}>
            <div className="flex items-center justify-between"><h2 className="font-bold">Últimas ejecuciones</h2><a href={`#/ejecuciones?flujo=${flow.id}`} className="text-xs font-semibold text-teal hover:underline">Ver todas</a></div>
            <ul className="mt-3 divide-y divide-line">{runs.map((r) => <li key={r.id}><button onClick={() => setShowRun(r.id)} className="flex w-full items-center justify-between gap-2 py-2 text-left text-sm hover:text-teal"><span>{dt(r.at)} <span className="text-xs text-muted">· {r.items} casos</span></span><Badge status={r.status} /></button></li>)}</ul>
            {!runs.length && <p className="mt-2 text-sm text-muted">Todavía no se ejecutó.</p>}
          </div>
        </aside>
      </div>
      <Drawer open={!!showRun} onClose={() => setShowRun(null)} title="Detalle de la ejecución">{showRun && state.runs.find((r) => r.id === showRun) && <RunDetail run={state.runs.find((r) => r.id === showRun)!} />}</Drawer>
    </>
  );
}

function Connector({ onAdd, open, onPick, end }: { onAdd: () => void; open: boolean; onPick: (k: Step["kind"]) => void; end?: boolean }) {
  const addable = (Object.keys(STEP_INFO) as Step["kind"][]).filter((k) => STEP_INFO[k].addable);
  return (
    <div className="relative flex flex-col items-center">
      <span className="h-4 w-px bg-slate-300" aria-hidden />
      <button onClick={onAdd} aria-expanded={open} aria-label="Agregar paso aquí" className="grid size-6 place-items-center rounded-full border border-slate-300 bg-white text-sm leading-none text-muted hover:border-teal hover:text-teal">+</button>
      {!end && <span className="h-4 w-px bg-slate-300" aria-hidden />}
      {open && (
        <div className="absolute top-12 z-20 w-64 rounded-xl border border-line bg-white p-1.5 shadow-xl" role="menu">
          {addable.map((k) => <button key={k} role="menuitem" onClick={() => onPick(k)} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-bg"><span aria-hidden>{STEP_INFO[k].icon}</span>{({ filtro: "Filtro (condición)", enviar_email: "Enviar email", enviar_whatsapp: "Enviar WhatsApp", crear_tarea: "Crear tarea", webhook: "Webhook a otro sistema", guardar_carpeta: "Guardar en carpeta" } as Record<string, string>)[k]}</button>)}
        </div>
      )}
    </div>
  );
}

function StepPanel({ flow, step, onClose }: { flow: Flow; step: Step; onClose: () => void }) {
  const { state, dispatch } = useStore();
  const upd = (patch: Partial<Pick<Step, "label" | "enabled" | "config">>) => dispatch({ type: "stepUpdate", flowId: flow.id, stepId: step.id, patch });
  const cfg = (k: string, v: string) => upd({ config: { [k]: v } });
  const c = state.clients.find((x) => x.docsPending > 0 && x.email) ?? state.clients[0];
  const vars = { cliente: c.name.split(" ·")[0], contacto: c.contact, responsable: state.staff.find((s) => s.id === c.staffId)!.name, obligaciones: "IVA mensual (18/12), Ingresos Brutos (15/12)", fecha: "15/12", periodo: new Date().toISOString().slice(0, 7), comprobante: "Factura A 00003-00012345", total: "$ 245.300", pendientes: "4" };
  const idx = flow.steps.findIndex((s) => s.id === step.id);
  const text = (k: string, label: string, rows = 0) => (
    <label className="block text-sm"><span className="font-semibold">{label}</span>
      {rows ? <textarea rows={rows} className={`${inputCls} mt-1`} value={step.config[k] ?? ""} onChange={(e) => cfg(k, e.target.value)} />
        : <input className={`${inputCls} mt-1`} value={step.config[k] ?? ""} onChange={(e) => cfg(k, e.target.value)} />}
    </label>
  );
  const isTemplate = ["enviar_email", "enviar_whatsapp", "crear_tarea", "guardar_carpeta"].includes(step.kind);
  const tplKey = step.kind === "crear_tarea" ? "texto" : step.kind === "guardar_carpeta" ? "ruta" : "plantilla";
  return (
    <div className={`${card} anim-in p-5`}>
      <div className="flex items-start justify-between gap-2">
        <div><p className="text-[11px] font-bold tracking-wider text-muted uppercase">{STEP_INFO[step.kind].group} · paso {idx + 1}</p><h2 className="font-bold"><span aria-hidden>{STEP_INFO[step.kind].icon}</span> {step.label}</h2></div>
        <button onClick={onClose} className="rounded-lg p-1 text-muted hover:bg-bg" aria-label="Cerrar panel">✕</button>
      </div>
      <p className="mt-2 text-sm text-muted">{STEP_INFO[step.kind].help}</p>
      <div className="mt-4 space-y-4">
        <label className="block text-sm"><span className="font-semibold">Nombre del paso</span><input className={`${inputCls} mt-1`} value={step.label} onChange={(e) => upd({ label: e.target.value })} /></label>
        <div className="flex items-center justify-between text-sm"><span className="font-semibold">Activo</span><Toggle on={step.enabled} onChange={(v) => upd({ enabled: v })} label="Paso activo" /></div>
        {step.kind === "buscar_vencimientos" && <label className="block text-sm"><span className="font-semibold">Días de anticipación</span><input type="number" min={1} max={31} className={`${inputCls} mt-1 w-28`} value={step.config.dias} onChange={(e) => cfg("dias", e.target.value)} /></label>}
        {step.kind === "conciliar" && <label className="block text-sm"><span className="font-semibold">Tolerancia de fecha (días)</span><input type="number" min={0} max={10} className={`${inputCls} mt-1 w-28`} value={step.config.tolerancia} onChange={(e) => cfg("tolerancia", e.target.value)} /></label>}
        {step.kind === "filtro" && <label className="block text-sm"><span className="font-semibold">Continúa solo si</span><select className={`${inputCls} mt-1`} value={step.config.condicion} onChange={(e) => cfg("condicion", e.target.value)}>{Object.entries(FILTERS).map(([k, f]) => <option key={k} value={k}>{f.label}</option>)}</select></label>}
        {step.kind === "enviar_email" && text("asunto", "Asunto")}
        {isTemplate && <>
          {text(tplKey, step.kind === "crear_tarea" ? "Texto de la tarea" : step.kind === "guardar_carpeta" ? "Ruta" : "Mensaje", step.kind === "guardar_carpeta" || step.kind === "crear_tarea" ? 0 : 5)}
          <div><p className="text-xs text-muted">Variables (tocá para insertar):</p><div className="mt-1 flex flex-wrap gap-1">{VARS.map((v) => <button key={v} onClick={() => cfg(tplKey, `${step.config[tplKey] ?? ""}{{${v}}}`)} className="rounded-md bg-mint px-1.5 py-0.5 font-mono text-[11px] text-teal-2 hover:bg-teal hover:text-white">{`{{${v}}}`}</button>)}</div></div>
          <div className="rounded-lg border border-dashed border-line bg-bg p-3 text-sm"><p className="text-xs font-semibold text-muted">Vista previa con {vars.cliente}</p>{step.kind === "enviar_email" && <p className="mt-1 font-semibold">{render(step.config.asunto ?? "", vars)}</p>}<p className="mt-1 whitespace-pre-wrap">{render(step.config[tplKey] ?? "", vars)}</p></div>
        </>}
        {step.kind === "webhook" && <p className="rounded-lg bg-bg p-3 text-sm">{state.settings.webhookUrl ? <>Envía a <span className="font-mono text-xs break-all">{state.settings.webhookUrl}</span>.</> : "Todavía no hay URL."} <a className="font-semibold text-teal hover:underline" href="#/integraciones">Configurar en Integraciones</a></p>}
        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          <button className={btnGhost} disabled={idx === 0} onClick={() => dispatch({ type: "stepMove", flowId: flow.id, stepId: step.id, dir: -1 })}>↑ Subir</button>
          <button className={btnGhost} disabled={idx === flow.steps.length - 1} onClick={() => dispatch({ type: "stepMove", flowId: flow.id, stepId: step.id, dir: 1 })}>↓ Bajar</button>
          {STEP_INFO[step.kind].addable && <button className={`${btnGhost} text-red-700`} onClick={() => { dispatch({ type: "stepRemove", flowId: flow.id, stepId: step.id }); onClose(); }}>Eliminar</button>}
        </div>
      </div>
    </div>
  );
}

export function LivePanel({ live, flow, onClose, onOpen }: { live: Live; flow: Flow; onClose: () => void; onOpen?: (id: string) => void }) {
  return (
    <div className={`${card} p-5`} aria-live="polite">
      <div className="flex items-center justify-between gap-2"><h2 className="font-bold">{live.done ? "Ejecución terminada" : "Ejecutando…"}</h2>{live.done && <button onClick={onClose} className="rounded-lg p-1 text-muted hover:bg-bg" aria-label="Cerrar">✕</button>}</div>
      <ol className="mt-3 space-y-2">
        {flow.steps.map((s, i) => { const l = live.logs[i]; return (
          <li key={s.id} className="flex items-start gap-2.5 text-sm"><StepDot status={l?.status} running={!live.done && live.current === i} /><div className="min-w-0"><p className="font-medium">{s.label}</p>{l && l.lines[0] && <p className="truncate text-xs text-muted">{l.lines[0]}</p>}</div></li>
        ); })}
      </ol>
      {live.done && <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4"><Badge status={live.done.status} /><span className="text-sm text-muted">{live.done.items} casos · {dur(live.done.ms)}</span>{onOpen && <button onClick={() => onOpen(live.done!.id)} className="ml-auto text-sm font-semibold text-teal hover:underline">Ver registro completo</button>}</div>}
    </div>
  );
}

export function SimulateMail() {
  const { state, dispatch } = useStore();
  const add = () => {
    const pool = state.clients.filter((c) => c.email);
    const n = Date.now();
    const docs: InboxDoc[] = [0, 1, 2].map((k) => {
      const c = pool[(n + k * 11) % pool.length];
      const type = c.regime === "Mono" ? "Factura C" : k === 1 ? "Factura B" : "Factura A";
      const number = `${String(1 + (k % 4)).padStart(5, "0")}-${String((n / 7 + k * 3917) % 99999999 | 0).padStart(8, "0")}`;
      return { id: `in${n}${k}`, from: c.email, subject: "Comprobantes", file: `${type.replace(" ", "_")}_${number}.pdf`, receivedAt: new Date().toISOString(), cuit: c.cuit, type, number, date: new Date().toISOString().slice(0, 10), total: 18000 + ((n + k * 7717) % 600) * 1000, readable: true };
    });
    dispatch({ type: "inbox", docs });
  };
  return <button className={btnGhost} onClick={add}>📨 Simular correo entrante ({state.inbox.length} en bandeja)</button>;
}
