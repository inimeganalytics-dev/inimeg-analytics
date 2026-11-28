import { useRef, useState } from "react";
import { Pill, SignaturePad } from "../components/ui";
import { iso, startOfDay, type Order } from "../data/seed";
import { btnGhost, btnPrimary, compressImage, dShort, hm, TYPE_ICON, useOnline } from "../lib/format";
import { go, inputCls } from "../lib/router";
import { useStore } from "../lib/store";

export function TechApp({ techId, orderId }: { techId: string; orderId?: string }) {
  const { state, dispatch } = useStore();
  const online = useOnline(state.offlineSim);
  const tech = state.techs.find((t) => t.id === techId) ?? state.techs[0];
  const today = iso(startOfDay());
  const mine = state.orders.filter((o) => o.techId === tech.id && o.date === today).sort((a, b) => (a.time ?? "").localeCompare(b.time ?? ""));
  const order = orderId ? state.orders.find((o) => o.id === orderId) : undefined;
  const pendingMine = state.pending.filter((id) => state.orders.find((o) => o.id === id)?.techId === tech.id).length;
  return (
    <div className="flex h-full flex-col">
      <div className="bg-ink px-4 pt-4 pb-3 text-white">
        <div className="flex items-center justify-between gap-2">
          <div><p className="text-[11px] font-semibold tracking-widest text-sky-300 uppercase">Frío Sur · Técnicos</p><p className="text-lg font-bold">{order ? `Orden #${order.number}` : `Hola, ${tech.name.split(" ")[0]}`}</p></div>
          <span className="grid size-9 place-items-center rounded-full text-xs font-bold" style={{ background: tech.color }}>{tech.initials}</span>
        </div>
        <div className={`mt-3 flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs ${online ? "bg-white/10" : "bg-amber-400 text-ink"}`} role="status">
          <span>{online ? (pendingMine ? `● En línea · ${pendingMine} ${pendingMine === 1 ? "orden" : "órdenes"} por enviar` : `● En línea · sincronizado ${hm(state.lastSync)}`) : `○ Sin conexión · ${pendingMine ? `${pendingMine} ${pendingMine === 1 ? "orden con cambios guardados" : "órdenes con cambios guardados"} en el teléfono` : "lo que hagas se guarda en el teléfono"}`}</span>
          {online && pendingMine > 0 && <button onClick={() => dispatch({ type: "sync" })} className="rounded bg-sky px-2 py-1 font-semibold text-white">Sincronizar</button>}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto bg-bg p-3">
        {order ? <OrderWork o={order} online={online} /> : (
          <>
            <p className="px-1 pb-2 text-xs font-semibold text-muted uppercase">Hoy · {mine.length} órdenes</p>
            <ul className="space-y-2.5">{mine.map((o) => { const c = state.clients.find((x) => x.id === o.clientId)!; return (
              <li key={o.id}><a href={`#/tecnico/${tech.id}/${o.id}`} className={`block rounded-2xl bg-white p-3.5 shadow-sm ${o.status === "finalizada" ? "opacity-65" : ""}`}>
                <div className="flex items-center justify-between gap-2"><span className="tabular text-lg font-extrabold">{o.time}</span><Pill s={o.status} /></div>
                <p className="mt-1 font-semibold">{TYPE_ICON[o.type]} {c.name}</p><p className="text-sm text-muted">{c.address}</p><p className="mt-1 text-sm">{o.problem}</p>
                {state.pending.includes(o.id) && <p className="mt-1 text-xs font-semibold text-amber-700">⏳ pendiente de enviar</p>}
              </a></li>); })}</ul>
            {!mine.length && <p className="p-4 text-center text-sm text-muted">No tenés órdenes para hoy.</p>}
          </>
        )}
      </div>
    </div>
  );
}

function OrderWork({ o, online }: { o: Order; online: boolean }) {
  const { state, dispatch } = useStore();
  const c = state.clients.find((x) => x.id === o.clientId)!;
  const eq = c.equipment.find((e) => e.id === o.equipmentId)!;
  const [sig, setSig] = useState<string | null>(null);
  const [signer, setSigner] = useState(c.kind === "Hogar" ? c.name : "");
  const [partSel, setPartSel] = useState(state.parts[0].id);
  const [err, setErr] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const t = (a: Parameters<typeof dispatch>[0]) => dispatch(a);
  const off = !online;
  const items = Object.entries(o.checklist);
  const done = items.filter(([, v]) => v).length;
  const editable = o.status === "en curso";
  const back = `#/tecnico/${o.techId}`;
  const finish = () => {
    if (done < items.length) return setErr(`Faltan ${items.length - done} puntos del checklist.`);
    if (o.diagnosis.trim().length < 10) return setErr("Escribí el diagnóstico o trabajo realizado.");
    if (!sig) return setErr("Falta la firma del cliente.");
    if (signer.trim().length < 3) return setErr("Escribí el nombre de quien firma.");
    setErr("");
    t({ type: "finish", id: o.id, signature: sig, signedBy: signer.trim(), offline: off });
  };
  const addPhoto = async (f?: File) => {
    if (!f) return;
    try { t({ type: "photo", id: o.id, data: await compressImage(f), offline: off }); } catch { setErr("No se pudo leer la foto."); }
  };
  return (
    <div className="space-y-3">
      <a href={back} className="inline-block px-1 text-sm font-semibold text-sky">← Mis órdenes</a>
      <section className="rounded-2xl bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2"><span className="font-bold">{TYPE_ICON[o.type]} {o.type} · {o.time}</span><Pill s={o.status} /></div>
        <p className="mt-2 font-semibold">{c.name}</p><p className="text-sm text-muted">{c.address} · {c.phone}</p>
        <p className="mt-2 text-sm"><span className="text-muted">Equipo:</span> {eq.kind} {eq.brand} {eq.capacity} ({eq.location})</p>
        <p className="mt-1 text-sm"><span className="text-muted">Motivo:</span> {o.problem}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {o.status === "asignada" && <button className={`${btnPrimary} flex-1`} onClick={() => t({ type: "status", id: o.id, status: "en camino", offline: off })}>🚐 Salgo para allá</button>}
          {(o.status === "asignada" || o.status === "en camino") && <button className={`${btnPrimary} flex-1`} onClick={() => t({ type: "status", id: o.id, status: "en curso", offline: off })}>▶ Iniciar trabajo</button>}
          {o.status !== "finalizada" && o.status !== "reprogramada" && <button className={btnGhost} onClick={() => t({ type: "status", id: o.id, status: "reprogramada", note: "el cliente no estaba", offline: off })}>Reprogramar</button>}
        </div>
      </section>
      {(editable || o.status === "finalizada") && <>
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h3 className="font-bold">Checklist <span className="font-normal text-muted">{done}/{items.length}</span></h3>
          <ul className="mt-2 space-y-1">{items.map(([k, v]) => <li key={k}><label className="flex items-center gap-3 rounded-lg px-1 py-1.5 text-sm"><input type="checkbox" checked={v} disabled={!editable} onChange={() => t({ type: "check", id: o.id, item: k, offline: off })} className="size-5 accent-[#0284C7]" />{k}</label></li>)}</ul>
        </section>
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <label className="block"><span className="font-bold">Diagnóstico y trabajo realizado</span><textarea rows={3} disabled={!editable} className={`${inputCls} mt-2`} value={o.diagnosis} onChange={(e) => t({ type: "diagnosis", id: o.id, text: e.target.value, offline: off })} placeholder="Qué encontraste y qué hiciste" /></label>
        </section>
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h3 className="font-bold">Materiales usados</h3>
          <ul className="mt-2 space-y-1.5">{o.parts.map((p) => { const part = state.parts.find((x) => x.id === p.partId)!; return <li key={p.partId} className="flex items-center justify-between gap-2 text-sm"><span>{part.name}</span><span className="flex items-center gap-1.5">{editable && <button className="size-7 rounded-lg border border-line" aria-label={`Quitar ${part.name}`} onClick={() => t({ type: "part", id: o.id, partId: p.partId, delta: -1, offline: off })}>−</button>}<span className="tabular w-12 text-center">{p.qty} {part.unit}</span>{editable && <button className="size-7 rounded-lg border border-line" aria-label={`Agregar ${part.name}`} onClick={() => t({ type: "part", id: o.id, partId: p.partId, delta: 1, offline: off })}>+</button>}</span></li>; })}</ul>
          {editable && <div className="mt-2 flex gap-2"><select aria-label="Material" className={`${inputCls} py-2`} value={partSel} onChange={(e) => setPartSel(e.target.value)}>{state.parts.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select><button className={btnGhost} onClick={() => t({ type: "part", id: o.id, partId: partSel, delta: 1, offline: off })}>Agregar</button></div>}
        </section>
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h3 className="font-bold">Fotos <span className="font-normal text-muted">{o.photos.length}/4</span></h3>
          <div className="mt-2 grid grid-cols-4 gap-2">{o.photos.map((p, i) => <div key={i} className="relative"><img src={p} alt={`Foto ${i + 1}`} className="aspect-square w-full rounded-lg object-cover" />{editable && <button onClick={() => t({ type: "unphoto", id: o.id, index: i, offline: off })} className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-ink text-[10px] text-white" aria-label={`Borrar foto ${i + 1}`}>✕</button>}</div>)}
            {editable && o.photos.length < 4 && <button onClick={() => file.current?.click()} className="grid aspect-square place-items-center rounded-lg border-2 border-dashed border-line text-2xl text-muted" aria-label="Agregar foto">📷</button>}</div>
          <input ref={file} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { addPhoto(e.target.files?.[0]); e.target.value = ""; }} aria-label="Foto" />
        </section>
        {editable ? (
          <section className="rounded-2xl bg-white p-4 shadow-sm">
            <h3 className="font-bold">Conformidad del cliente</h3>
            <label className="mt-2 block text-sm"><span className="text-muted">Nombre de quien firma</span><input className={`${inputCls} mt-1`} value={signer} onChange={(e) => setSigner(e.target.value)} /></label>
            <div className="mt-2"><SignaturePad onChange={setSig} /></div>
            {err && <p className="mt-2 text-sm font-semibold text-red-700" role="alert">{err}</p>}
            <button className={`${btnPrimary} mt-3 w-full py-3 text-base`} onClick={finish}>Finalizar orden</button>
            {off && <p className="mt-2 text-center text-xs text-amber-700">Sin conexión: se guarda en el teléfono y se envía al recuperar señal.</p>}
          </section>
        ) : o.status === "finalizada" && (
          <section className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">
            <p className="font-bold">✓ Orden finalizada</p>
            {o.signature && <img src={o.signature} alt={`Firma de ${o.signedBy}`} className="mt-2 h-16 rounded bg-white" />}
            <p className="mt-1">Firmó {o.signedBy}{o.finishedAt && ` · ${dShort(o.finishedAt)} ${hm(o.finishedAt)}`}</p>
            <button className={`${btnGhost} mt-3`} onClick={() => go(`informe/${o.id}`)}>Ver informe PDF</button>
          </section>
        )}
      </>}
    </div>
  );
}
