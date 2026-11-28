import { useCallback, useState } from "react";
import { COMPANY, IVA_RATE, WAREHOUSES, docNet, docTotal, type Doc, type DocType, type Item, type Wh } from "../data/seed";
import { NEXT, dmy, money, stockCheck } from "../lib/logic";
import { useStore } from "../lib/store";
import { DOC_LABEL, DOC_STYLE, inputCls } from "../lib/styles";
import { Btn, Card, Drawer } from "../components/ui";
import { Scanner } from "../components/Scanner";
import { scannerSupported } from "../lib/scanner";

const newDocId = () => `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const TABS: (DocType | "todos")[] = ["todos", "presupuesto", "pedido", "remito", "factura", "cobro"];

export function Sales({ toast }: { toast: (m: string, k?: "ok" | "error") => void }) {
  const { state } = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>("todos");
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [limit, setLimit] = useState(40);
  const docs = [...state.docs].reverse().filter((d) => (tab === "todos" || d.type === tab) && (!onlyOpen || (d.status === "abierto" && d.type !== "cobro" && d.type !== "factura")));
  const open = state.docs.find((d) => d.id === openId) ?? null;
  const cust = (id: string) => state.customers.find((c) => c.id === id)?.name ?? "";
  const close = useCallback(() => setOpenId(null), []);
  return (
    <>
      <Card pad={false} title="Comprobantes" subtitle="Presupuesto → pedido → remito → factura, con trazabilidad entre documentos"
        action={<Btn variant="accent" onClick={() => setCreating(true)}>+ Nuevo presupuesto</Btn>}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pb-3 sm:px-5">
          <div className="flex flex-wrap gap-1" role="tablist">
            {TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-md px-2.5 py-1.5 text-sm font-semibold ${tab === t ? "bg-navy text-white" : "text-muted hover:bg-soft"}`}>{t === "todos" ? "Todos" : DOC_LABEL[t] + "s"}</button>)}
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} className="accent-[#14213D]" />Solo en curso</label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-y border-line bg-soft text-left text-xs tracking-wide text-muted uppercase">
              <tr><th className="px-4 py-2 font-semibold sm:px-5">Comprobante</th><th className="px-2 py-2 font-semibold">Fecha</th><th className="px-2 py-2 font-semibold">Cliente</th><th className="px-2 py-2 font-semibold">Estado</th><th className="px-4 py-2 text-right font-semibold sm:px-5">Total</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {docs.slice(0, limit).map((d) => (
                <tr key={d.id} className="cursor-pointer hover:bg-soft" onClick={() => setOpenId(d.id)}>
                  <td className="px-4 py-2 sm:px-5"><span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DOC_STYLE[d.type]}`}>{DOC_LABEL[d.type]}</span><button className="font-mono text-xs hover:underline" onClick={() => setOpenId(d.id)}>{d.number}</button></td>
                  <td className="tabular px-2 py-2 font-mono text-xs">{dmy(d.date)}</td>
                  <td className="px-2 py-2">{cust(d.customerId)}</td>
                  <td className="px-2 py-2 text-xs">{d.status === "abierto" ? (d.type === "factura" ? "Emitida" : d.type === "cobro" ? d.method : <b className="text-warn">En curso</b>) : d.status === "convertido" ? "Convertido" : <span className="text-bad">Anulado</span>}</td>
                  <td className="tabular px-4 py-2 text-right font-mono sm:px-5">{money(d.type === "cobro" ? d.amount ?? 0 : docTotal(d))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {docs.length > limit && <div className="flex items-center justify-between px-5 py-3 text-xs text-muted"><span>Mostrando {limit} de {docs.length}</span><Btn onClick={() => setLimit(limit + 40)}>Ver más</Btn></div>}
        </div>
      </Card>
      <Drawer open={!!open} onClose={close} title={open ? `${DOC_LABEL[open.type]} ${open.number}` : ""} wide>{open && <DocDetail d={open} toast={toast} onGo={setOpenId} />}</Drawer>
      <Drawer open={creating} onClose={() => setCreating(false)} title="Nuevo presupuesto" wide><NewQuote onDone={(id) => { setCreating(false); toast("Presupuesto creado"); if (id) setOpenId(id); }} /></Drawer>
    </>
  );
}

function DocDetail({ d, toast, onGo }: { d: Doc; toast: (m: string, k?: "ok" | "error") => void; onGo: (id: string) => void }) {
  const { state, dispatch } = useStore();
  const c = state.customers.find((x) => x.id === d.customerId)!;
  const [wh, setWh] = useState<Wh>(c.city === "Pilar" || c.city === "Escobar" ? "norte" : "central");
  const next = NEXT[d.type];
  const chain: Doc[] = [];
  let cur: Doc | undefined = d;
  while (cur?.parentId) { cur = state.docs.find((x) => x.id === cur!.parentId); if (cur) chain.unshift(cur); }
  let child = state.docs.find((x) => x.parentId === d.id && x.type !== "cobro");
  const after: Doc[] = [];
  while (child) { after.push(child); const id: string = child.id; child = state.docs.find((x) => x.parentId === id && x.type !== "cobro"); }
  const check = d.type === "pedido" ? stockCheck(state, d, wh) : [];
  const missing = check.filter((x) => !x.ok);
  const advance = () => {
    if (missing.length) return toast(`Sin stock suficiente en ${wh === "central" ? "Central" : "Norte"} para ${missing.length} producto(s)`, "error");
    const newId = newDocId();
    dispatch({ type: "advance", id: d.id, warehouse: wh, newId });
    toast(next!.to === "factura" ? "Factura emitida con CAE (simulado)" : `${DOC_LABEL[next!.to]} generado`);
    onGo(newId);
  };
  const net = docNet(d), iva = net * IVA_RATE;
  return (
    <div className="space-y-5 text-sm">
      {(chain.length > 0 || after.length > 0) && (
        <nav aria-label="Trazabilidad" className="flex flex-wrap items-center gap-1 text-xs">
          {[...chain, d, ...after].map((x, i) => (
            <span key={x.id} className="flex items-center gap-1">{i > 0 && <span className="text-muted">→</span>}
              {x.id === d.id ? <b className={`rounded px-1.5 py-0.5 ${DOC_STYLE[x.type]}`}>{DOC_LABEL[x.type]}</b> : <button onClick={() => onGo(x.id)} className={`rounded px-1.5 py-0.5 underline-offset-2 hover:underline ${DOC_STYLE[x.type]}`}>{DOC_LABEL[x.type]}</button>}
            </span>
          ))}
        </nav>
      )}
      {d.type === "factura" ? <Invoice d={d} /> : d.type === "cobro" ? (
        <div className="rounded-lg bg-soft p-4"><p className="text-muted">Recibo de cobro</p><p className="mt-1 font-mono text-2xl font-semibold">{money(d.amount ?? 0)}</p><p className="mt-1">{c.name} · {d.method} · {dmy(d.date)}</p></div>
      ) : (
        <>
          <div className="flex flex-wrap justify-between gap-2 rounded-lg bg-soft p-3"><div><p className="font-semibold">{c.name}</p><p className="text-muted">CUIT {c.cuit} · {c.iva}</p></div><p className="text-muted">Fecha {dmy(d.date)}{d.warehouse ? ` · ${WAREHOUSES.find((w) => w.id === d.warehouse)?.name}` : ""}</p></div>
          <Items d={d} check={check} />
          <div className="ml-auto w-64 space-y-1 text-right"><p>Neto: <span className="font-mono">{money(net)}</span></p><p>IVA 21 %: <span className="font-mono">{money(iva)}</span></p><p className="text-base font-bold">Total: <span className="font-mono">{money(docTotal(d))}</span></p></div>
        </>
      )}
      {d.status === "abierto" && next && (
        <div className="no-print flex flex-wrap items-center gap-2 rounded-lg border border-line p-3">
          {d.type === "pedido" && <select className={`${inputCls} w-auto`} value={wh} onChange={(e) => setWh(e.target.value as Wh)} aria-label="Depósito de despacho">{WAREHOUSES.map((w) => <option key={w.id} value={w.id}>Despachar desde {w.name}</option>)}</select>}
          <Btn variant="solid" onClick={advance}>{next.label}</Btn>
          {(d.type === "presupuesto" || d.type === "pedido") && <Btn variant="danger" onClick={() => { dispatch({ type: "annul", id: d.id }); toast("Comprobante anulado"); }}>Anular</Btn>}
          {missing.length > 0 && <p className="w-full text-xs text-bad">Falta stock en este depósito. Transferí desde el otro depósito o elegí otro origen.</p>}
        </div>
      )}
      {d.type === "factura" && <div className="no-print"><Btn onClick={() => window.print()}>Imprimir / guardar PDF</Btn></div>}
    </div>
  );
}

function Items({ d, check }: { d: Doc; check: ReturnType<typeof stockCheck> }) {
  const { state } = useStore();
  return (
    <table className="w-full text-sm">
      <thead className="border-b border-line text-left text-xs text-muted uppercase"><tr><th className="py-1.5 font-semibold">Producto</th><th className="py-1.5 text-right font-semibold">Cant.</th><th className="py-1.5 text-right font-semibold">Precio</th><th className="py-1.5 text-right font-semibold">Dto.</th><th className="py-1.5 text-right font-semibold">Subtotal</th></tr></thead>
      <tbody className="divide-y divide-line">
        {d.items.map((i) => {
          const p = state.products.find((x) => x.id === i.productId)!;
          const ck = check.find((x) => x.p.id === i.productId);
          return (
            <tr key={i.productId}>
              <td className="py-1.5">{p.name}<span className="block font-mono text-xs text-muted">{p.sku}{ck && <span className={ck.ok ? "text-good" : "font-semibold text-bad"}> · disponible {ck.available}</span>}</span></td>
              <td className="tabular py-1.5 text-right font-mono">{i.qty}</td>
              <td className="tabular py-1.5 text-right font-mono">{money(i.price)}</td>
              <td className="tabular py-1.5 text-right font-mono">{i.discount ? `${i.discount} %` : "—"}</td>
              <td className="tabular py-1.5 text-right font-mono">{money(i.qty * i.price * (1 - i.discount / 100))}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function Invoice({ d }: { d: Doc }) {
  const { state } = useStore();
  const c = state.customers.find((x) => x.id === d.customerId)!;
  const net = docNet(d);
  return (
    <div id="print-area" className="rounded-lg border-2 border-ink/80 text-sm">
      <div className="grid grid-cols-[1fr_auto_1fr] border-b-2 border-ink/80">
        <div className="p-3"><p className="text-lg font-bold">{COMPANY.name}</p><p className="text-xs">{COMPANY.legal}<br />{COMPANY.address}<br />IVA Responsable Inscripto</p></div>
        <div className="flex flex-col items-center border-x-2 border-ink/80 px-4 py-2"><span className="text-4xl font-bold">{d.letter}</span><span className="text-[10px]">COD. {d.letter === "A" ? "01" : "06"}</span></div>
        <div className="p-3 text-right text-xs"><p className="text-base font-bold">FACTURA</p><p className="font-mono">N° {d.number.replace(/^FC [AB] /, "")}</p><p>Fecha: {dmy(d.date)}</p><p>CUIT: {COMPANY.cuit}<br />IIBB: {COMPANY.iibb}<br />Inicio de actividades: {COMPANY.start}</p></div>
      </div>
      <div className="grid gap-1 border-b border-ink/40 p-3 text-xs sm:grid-cols-2"><p><b>Cliente:</b> {c.name}</p><p><b>CUIT:</b> {c.cuit}</p><p><b>Condición IVA:</b> {c.iva}</p><p><b>Condición de venta:</b> {c.terms ? `Cuenta corriente ${c.terms} días` : "Contado"}</p></div>
      <div className="p-3"><Items d={d} check={[]} /></div>
      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-ink/40 p-3">
        <div className="text-xs"><p><b>CAE N°:</b> <span className="font-mono">{d.cae}</span></p><p><b>Vto. CAE:</b> {d.caeDue && dmy(d.caeDue)}</p><p><b>Vencimiento de pago:</b> {d.due && dmy(d.due)}</p><p className="mt-1 font-semibold text-bad">Comprobante de demostración sin validez fiscal · CAE simulado</p></div>
        <div className="text-right">{d.letter === "A" ? <><p>Neto gravado: <span className="font-mono">{money(net)}</span></p><p>IVA 21 %: <span className="font-mono">{money(net * IVA_RATE)}</span></p></> : <p className="text-xs text-muted">IVA contenido: {money(net * IVA_RATE)}</p>}<p className="text-lg font-bold">Total: <span className="font-mono">{money(docTotal(d))}</span></p></div>
      </div>
    </div>
  );
}

function NewQuote({ onDone }: { onDone: (id?: string) => void }) {
  const { state, dispatch } = useStore();
  const [customerId, setCustomerId] = useState(state.customers[0].id);
  const [items, setItems] = useState<Item[]>([]);
  const [q, setQ] = useState("");
  const [scan, setScan] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const matches = q.length >= 2 ? state.products.filter((p) => `${p.name} ${p.sku} ${p.ean}`.toLowerCase().includes(q.toLowerCase())).slice(0, 6) : [];
  const add = (pid: string) => {
    const p = state.products.find((x) => x.id === pid)!;
    setItems((it) => (it.some((i) => i.productId === pid) ? it.map((i) => (i.productId === pid ? { ...i, qty: i.qty + 1 } : i)) : [...it, { productId: pid, qty: 1, price: p.price, discount: 0 }]));
    setQ("");
  };
  const onCode = useCallback((code: string) => {
    setScan(false);
    const p = state.products.find((x) => x.ean === code || x.sku === code);
    if (p) { add(p.id); setMsg(`Agregado: ${p.name}`); } else setMsg(`Código ${code} no encontrado`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.products]);
  const save = () => {
    if (!items.length) return setMsg("Agregá al menos un producto");
    const newId = newDocId();
    dispatch({ type: "create", customerId, items, newId });
    onDone(newId);
  };
  const c = state.customers.find((x) => x.id === customerId)!;
  const total = docTotal({ items });
  return (
    <div className="space-y-4 text-sm">
      <label className="block"><span className="font-medium">Cliente</span>
        <select className={`${inputCls} mt-1`} value={customerId} onChange={(e) => setCustomerId(e.target.value)}>{state.customers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
        <span className="mt-1 block text-xs text-muted">{c.iva} · se facturará con comprobante {c.iva === "Responsable Inscripto" ? "A" : "B"} · {c.terms ? `cuenta corriente ${c.terms} días` : "contado"}</span>
      </label>
      <div>
        <span className="font-medium">Agregar producto</span>
        <div className="mt-1 flex gap-2">
          <input className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre, SKU o código de barras" aria-label="Buscar producto para agregar" />
          {scannerSupported() && <Btn onClick={() => setScan(true)}>Escanear</Btn>}
        </div>
        {matches.length > 0 && <ul className="mt-1 divide-y divide-line rounded-lg border border-line">{matches.map((p) => <li key={p.id}><button className="flex w-full justify-between gap-2 px-3 py-2 text-left hover:bg-soft" onClick={() => add(p.id)}><span>{p.name}</span><span className="font-mono text-muted">{money(p.price)}</span></button></li>)}</ul>}
        {scan && <div className="mt-2"><Scanner onCode={onCode} onClose={() => setScan(false)} /></div>}
        {msg && <p className="mt-1 text-xs text-muted" role="status">{msg}</p>}
      </div>
      {items.length > 0 && (
        <table className="w-full">
          <thead className="border-b border-line text-left text-xs text-muted uppercase"><tr><th className="py-1.5">Producto</th><th className="py-1.5 text-right">Cant.</th><th className="py-1.5 text-right">Dto. %</th><th className="py-1.5 text-right">Subtotal</th><th /></tr></thead>
          <tbody className="divide-y divide-line">
            {items.map((i, idx) => {
              const p = state.products.find((x) => x.id === i.productId)!;
              const upd = (patch: Partial<Item>) => setItems((it) => it.map((x, k) => (k === idx ? { ...x, ...patch } : x)));
              return (
                <tr key={i.productId}>
                  <td className="py-1.5">{p.name}<span className="block text-xs text-muted">Stock: {p.stock.central + p.stock.norte} {p.unit}</span></td>
                  <td className="py-1.5 text-right"><input type="number" min={1} value={i.qty} onChange={(e) => upd({ qty: Math.max(1, Number(e.target.value)) })} className={`${inputCls} w-20 text-right`} aria-label={`Cantidad ${p.name}`} /></td>
                  <td className="py-1.5 text-right"><input type="number" min={0} max={30} value={i.discount} onChange={(e) => upd({ discount: Math.min(30, Math.max(0, Number(e.target.value))) })} className={`${inputCls} w-16 text-right`} aria-label={`Descuento ${p.name}`} /></td>
                  <td className="tabular py-1.5 text-right font-mono">{money(i.qty * i.price * (1 - i.discount / 100))}</td>
                  <td className="py-1.5 pl-2"><button onClick={() => setItems((it) => it.filter((_, k) => k !== idx))} className="text-muted hover:text-bad" aria-label={`Quitar ${p.name}`}>✕</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <div className="flex items-center justify-between border-t border-line pt-3"><span className="text-muted">Total con IVA</span><span className="font-mono text-lg font-bold">{money(total)}</span></div>
      <Btn variant="solid" className="w-full" onClick={save}>Guardar presupuesto</Btn>
    </div>
  );
}
