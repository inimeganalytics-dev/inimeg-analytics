import { useStore } from "../lib/store";
import { btnGhost, btnPrimary, dShort, hm, money, orderTotals } from "../lib/format";

export function Report({ id }: { id: string }) {
  const { state } = useStore();
  const o = state.orders.find((x) => x.id === id);
  if (!o || o.status !== "finalizada") return <div className="mx-auto max-w-2xl p-10 text-center"><h1 className="text-2xl font-bold">Informe no disponible</h1><p className="mt-2 text-muted">La orden no existe o todavía no se finalizó.</p><a href="#/oficina/ordenes" className="mt-4 inline-block font-semibold text-sky">Volver a órdenes</a></div>;
  const c = state.clients.find((x) => x.id === o.clientId)!;
  const eq = c.equipment.find((e) => e.id === o.equipmentId)!;
  const tech = state.techs.find((t) => t.id === o.techId);
  const tot = orderTotals(o, state);
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 print:p-0">
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
        <button className={btnGhost} onClick={() => history.back()}>← Volver</button>
        <button className={btnPrimary} onClick={() => window.print()}>⬇ Guardar como PDF</button>
      </div>
      <article className="rounded-2xl border border-line bg-white p-6 text-sm sm:p-10 print:rounded-none print:border-0 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
          <div className="flex items-center gap-3"><img src="/favicon.svg" alt="" className="size-11" /><div><p className="text-xl font-extrabold">Frío Sur</p><p className="text-xs text-muted">Climatización y refrigeración · empresa ficticia</p></div></div>
          <div className="text-right"><p className="text-xs font-semibold tracking-wider text-muted uppercase">Informe de servicio</p><p className="text-2xl font-extrabold tabular">#{o.number}</p><p className="text-xs text-muted">{dShort(o.date)} {o.date.slice(0, 4)}</p></div>
        </header>
        <section className="grid gap-4 border-b border-line py-5 sm:grid-cols-2">
          <div><p className="text-xs font-semibold text-muted uppercase">Cliente</p><p className="font-semibold">{c.name}</p><p>{c.address}</p><p>{c.phone}</p></div>
          <div><p className="text-xs font-semibold text-muted uppercase">Equipo</p><p className="font-semibold">{eq.kind} {eq.brand}</p><p>{eq.capacity} · {eq.location} · instalado en {eq.installed}</p></div>
          <div><p className="text-xs font-semibold text-muted uppercase">Servicio</p><p>{o.type}: {o.problem}</p></div>
          <div><p className="text-xs font-semibold text-muted uppercase">Técnico</p><p>{tech?.name}{o.startedAt && o.finishedAt && ` · ${hm(o.startedAt)} a ${hm(o.finishedAt)}`}</p></div>
        </section>
        <section className="border-b border-line py-5"><p className="text-xs font-semibold text-muted uppercase">Controles realizados</p><ul className="mt-2 grid gap-1 sm:grid-cols-2">{Object.entries(o.checklist).map(([k, v]) => <li key={k}>{v ? "☑" : "☐"} {k}</li>)}</ul></section>
        <section className="border-b border-line py-5"><p className="text-xs font-semibold text-muted uppercase">Diagnóstico y trabajo realizado</p><p className="mt-2 leading-relaxed">{o.diagnosis}</p></section>
        {o.photos.length > 0 && <section className="border-b border-line py-5"><p className="text-xs font-semibold text-muted uppercase">Fotos</p><div className="mt-2 grid grid-cols-4 gap-2">{o.photos.map((p, i) => <img key={i} src={p} alt={`Foto ${i + 1}`} className="aspect-square w-full rounded object-cover" />)}</div></section>}
        <section className="border-b border-line py-5">
          <table className="w-full"><thead className="text-left text-xs text-muted uppercase"><tr><th className="pb-1.5">Concepto</th><th className="pb-1.5 text-right">Cant.</th><th className="pb-1.5 text-right">Importe</th></tr></thead>
            <tbody className="divide-y divide-line"><tr><td className="py-1.5">Mano de obra · {o.type.toLowerCase()}</td><td className="text-right">1</td><td className="tabular text-right">{money(tot.labor)}</td></tr>{tot.parts.map((p) => <tr key={p.partId}><td className="py-1.5">{p.part.name}</td><td className="tabular text-right">{p.qty} {p.part.unit}</td><td className="tabular text-right">{money(p.total)}</td></tr>)}</tbody>
            <tfoot><tr className="border-t-2 border-ink font-bold"><td className="pt-2" colSpan={2}>Total</td><td className="tabular pt-2 text-right">{money(tot.total)}</td></tr></tfoot></table>
          <p className="mt-1 text-xs text-muted">Precios de ejemplo. No es un comprobante fiscal.</p>
        </section>
        <section className="flex flex-wrap items-end justify-between gap-4 pt-5">
          <div><p className="text-xs font-semibold text-muted uppercase">Conformidad del cliente</p>{o.signature && <img src={o.signature} alt={`Firma de ${o.signedBy}`} className="mt-1 h-20" />}<p className="border-t border-ink pt-1">{o.signedBy}</p></div>
          <p className="text-xs text-muted">{o.finishedAt && `Firmado el ${dShort(o.finishedAt)} a las ${hm(o.finishedAt)}`} · Garantía de mano de obra: 90 días</p>
        </section>
        <footer className="mt-8 text-center text-[11px] text-muted">Documento generado por la demo de INIMEG ANALYTICS · empresa, cliente y datos ficticios</footer>
      </article>
    </div>
  );
}
