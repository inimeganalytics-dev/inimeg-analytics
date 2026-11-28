import { useMemo, useState } from "react";
import { z } from "zod";
import { BRAND, ZONES, agent, fmtPrice, zoneName, type Kind, type Op } from "../data/seed";
import { useStore } from "../lib/store";
import { go, inputCls, type Loc } from "../lib/router";
import { Art } from "../components/Art";
import { MapView, PropertyCard } from "../components/Cards";

const KINDS: Kind[] = ["Departamento", "Casa", "PH", "Local", "Oficina"];

export function Home() {
  const { state } = useStore();
  const [f, setF] = useState({ op: "venta", zona: "", tipo: "", amb: "" });
  const featured = state.properties.filter((p) => p.featured).slice(0, 6);
  return (
    <>
      <section className="relative overflow-hidden bg-sand">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div>
            <p className="text-sm font-semibold tracking-widest text-clay uppercase">{BRAND.tagline}</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] sm:text-6xl">Encontrá el lugar donde querés vivir.</h1>
            <p className="mt-4 max-w-lg text-lg text-muted">Propiedades seleccionadas en Núñez, Belgrano, Palermo y alrededores. Te acompañamos desde la primera visita hasta la escritura.</p>
            <form onSubmit={(e) => { e.preventDefault(); go("propiedades", f); }} className="mt-8 grid gap-2 rounded-2xl bg-white p-3 shadow-sm sm:grid-cols-[auto_1fr_1fr_auto]">
              <div className="inline-flex rounded-lg bg-sand p-1" role="radiogroup" aria-label="Operación">
                {(["venta", "alquiler"] as Op[]).map((o) => <button type="button" key={o} role="radio" aria-checked={f.op === o} onClick={() => setF({ ...f, op: o })} className={`rounded-md px-3 py-2 text-sm font-semibold capitalize ${f.op === o ? "bg-white shadow-sm" : "text-muted"}`}>{o === "venta" ? "Comprar" : "Alquilar"}</button>)}
              </div>
              <select className={inputCls} value={f.zona} onChange={(e) => setF({ ...f, zona: e.target.value })} aria-label="Barrio"><option value="">Todos los barrios</option>{ZONES.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}</select>
              <select className={inputCls} value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value })} aria-label="Tipo"><option value="">Cualquier tipo</option>{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
              <button className="rounded-lg bg-clay px-5 py-2.5 text-sm font-semibold text-white hover:bg-clay-2">Buscar</button>
            </form>
            <p className="mt-4 text-sm text-muted">{state.properties.filter((p) => p.status === "disponible").length} propiedades disponibles · respuesta en menos de 2 horas hábiles</p>
          </div>
          <div className="hidden lg:block"><MapView items={state.properties.filter((p) => p.status === "disponible")} className="w-full" /></div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-4"><h2 className="font-display text-3xl sm:text-4xl">Destacadas</h2><a href="#/propiedades" className="text-sm font-semibold text-clay hover:underline">Ver todas →</a></div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{featured.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
      </section>
      <section className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 md:grid-cols-3">
          {[["Tasación sin cargo", "Te decimos cuánto vale tu propiedad con datos reales de operaciones de la zona."], ["Visitas coordinadas", "Elegís día y horario; te confirmamos por WhatsApp y te recordamos la cita."], ["Acompañamiento legal", "Revisamos títulos, reservas y contratos con nuestro equipo de escribanos."]].map(([t, d]) => (
            <div key={t}><h3 className="font-display text-2xl">{t}</h3><p className="mt-2 text-muted">{d}</p></div>
          ))}
        </div>
      </section>
    </>
  );
}

export function Listing({ loc }: { loc: Loc }) {
  const { state } = useStore();
  const q = loc.q;
  const [view, setView] = useState<"grid" | "mapa">("grid");
  const [active, setActive] = useState<string | undefined>();
  const set = (k: string, v: string) => { const o = Object.fromEntries(q.entries()); o[k] = v; go("propiedades", o); };
  const op = q.get("op") || "venta", zona = q.get("zona") || "", tipo = q.get("tipo") || "", amb = Number(q.get("amb") || 0), max = Number(q.get("max") || 0), sort = q.get("orden") || "recientes";
  const extra = { cochera: q.get("cochera") === "1", balcon: q.get("balcon") === "1", mascotas: q.get("mascotas") === "1" };
  const list = useMemo(() => state.properties
    .filter((p) => p.op === op && (!zona || p.zone === zona) && (!tipo || p.kind === tipo) && (!amb || p.rooms >= amb) && (!max || p.price <= max) && (!extra.cochera || p.garage) && (!extra.balcon || p.balcony) && (!extra.mascotas || p.pets) && p.status !== "vendida" && p.status !== "alquilada")
    .sort((a, b) => (sort === "precio-asc" ? a.price - b.price : sort === "precio-desc" ? b.price - a.price : sort === "m2" ? b.m2 - a.m2 : a.publishedDaysAgo - b.publishedDaysAgo)),
  [state.properties, op, zona, tipo, amb, max, sort, extra.cochera, extra.balcon, extra.mascotas]);
  const maxOptions = op === "venta" ? [100000, 150000, 200000, 300000, 500000] : [600000, 900000, 1200000, 1800000];
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="font-display text-3xl sm:text-4xl">{op === "venta" ? "Propiedades en venta" : "Propiedades en alquiler"}</h1><p className="mt-1 text-muted">{list.length} resultados{zona ? ` en ${zoneName(zona)}` : ""}</p></div>
        <div className="flex gap-2">
          <select className={`${inputCls} w-auto`} value={sort} onChange={(e) => set("orden", e.target.value)} aria-label="Ordenar"><option value="recientes">Más recientes</option><option value="precio-asc">Menor precio</option><option value="precio-desc">Mayor precio</option><option value="m2">Más metros</option></select>
          <div className="inline-flex rounded-lg border border-line bg-white p-1" role="radiogroup" aria-label="Vista">{(["grid", "mapa"] as const).map((v) => <button key={v} role="radio" aria-checked={view === v} onClick={() => setView(v)} className={`rounded-md px-3 py-1.5 text-sm font-semibold ${view === v ? "bg-ink text-white" : "text-muted"}`}>{v === "grid" ? "Lista" : "Mapa"}</button>)}</div>
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-4 rounded-2xl border border-line bg-white p-4 lg:sticky lg:top-4 lg:self-start" aria-label="Filtros">
          <div className="inline-flex w-full rounded-lg bg-sand p-1">{(["venta", "alquiler"] as Op[]).map((o) => <button key={o} onClick={() => go("propiedades", { op: o, zona })} className={`flex-1 rounded-md px-3 py-2 text-sm font-semibold ${op === o ? "bg-white shadow-sm" : "text-muted"}`}>{o === "venta" ? "Comprar" : "Alquilar"}</button>)}</div>
          <label className="block text-sm"><span className="font-medium">Barrio</span><select className={`${inputCls} mt-1`} value={zona} onChange={(e) => set("zona", e.target.value)}><option value="">Todos</option>{ZONES.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}</select></label>
          <label className="block text-sm"><span className="font-medium">Tipo</span><select className={`${inputCls} mt-1`} value={tipo} onChange={(e) => set("tipo", e.target.value)}><option value="">Todos</option>{KINDS.map((k) => <option key={k}>{k}</option>)}</select></label>
          <fieldset className="text-sm"><legend className="font-medium">Ambientes</legend><div className="mt-1 flex gap-1">{[0, 1, 2, 3, 4].map((n) => <button key={n} onClick={() => set("amb", String(n || ""))} aria-pressed={amb === n} className={`flex-1 rounded-md border py-1.5 ${amb === n ? "border-ink bg-ink text-white" : "border-line"}`}>{n ? `${n}+` : "Todos"}</button>)}</div></fieldset>
          <label className="block text-sm"><span className="font-medium">Precio máximo</span><select className={`${inputCls} mt-1`} value={max || ""} onChange={(e) => set("max", e.target.value)}><option value="">Sin límite</option>{maxOptions.map((m) => <option key={m} value={m}>{op === "venta" ? `USD ${m.toLocaleString("es-AR")}` : `$ ${m.toLocaleString("es-AR")}`}</option>)}</select></label>
          <fieldset className="space-y-1.5 text-sm"><legend className="font-medium">Características</legend>{([["cochera", "Con cochera"], ["balcon", "Con balcón"], ["mascotas", "Acepta mascotas"]] as const).map(([k, l]) => <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={extra[k]} onChange={(e) => set(k, e.target.checked ? "1" : "")} className="accent-[#B5532E]" />{l}</label>)}</fieldset>
          <button onClick={() => go("propiedades", { op })} className="text-sm font-semibold text-clay hover:underline">Limpiar filtros</button>
        </aside>
        {view === "grid" ? (
          <div className="grid content-start gap-5 sm:grid-cols-2 xl:grid-cols-3">{list.map((p) => <PropertyCard key={p.id} p={p} />)}{!list.length && <p className="text-muted">No hay propiedades con esos filtros. Probá ampliando la búsqueda.</p>}</div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
            <MapView items={list} active={active} onPick={setActive} className="w-full" />
            <ul className="max-h-[560px] space-y-2 overflow-y-auto">{list.map((p) => <li key={p.id}><a href={`#/propiedad/${p.id}`} onMouseEnter={() => setActive(p.id)} className={`flex gap-3 rounded-xl border bg-white p-2 ${active === p.id ? "border-ink" : "border-line"}`}><Art p={p} className="h-16 w-24 shrink-0 rounded-lg" /><span className="min-w-0 text-sm"><b className="block">{fmtPrice(p)}</b><span className="block truncate">{p.title}</span><span className="text-xs text-muted">{zoneName(p.zone)}</span></span></a></li>)}</ul>
          </div>
        )}
      </div>
    </div>
  );
}

const contact = z.object({ name: z.string().trim().min(3, "Ingresá tu nombre"), email: z.string().trim().email("Email inválido"), phone: z.string().trim().regex(/^[\d\s+()-]{8,20}$/, "Teléfono inválido"), message: z.string().trim().min(5, "Contanos qué te interesa").max(500) });

export function Detail({ id }: { id: string }) {
  const { state, dispatch } = useStore();
  const p = state.properties.find((x) => x.id === id);
  const [img, setImg] = useState<"facade" | "interior" | "plan">("facade");
  const [f, setF] = useState({ name: "", email: "", phone: "", message: "Hola, me interesa esta propiedad. ¿Podemos coordinar una visita?" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  if (!p) return <div className="mx-auto max-w-3xl px-4 py-20 text-center"><h1 className="font-display text-3xl">Propiedad no encontrada</h1><a href="#/propiedades" className="mt-4 inline-block text-clay underline">Volver al listado</a></div>;
  const a = agent(p.agentId);
  const similar = state.properties.filter((x) => x.id !== p.id && x.op === p.op && (x.zone === p.zone || x.kind === p.kind) && x.status === "disponible").slice(0, 3);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = contact.safeParse(f);
    if (!r.success) return setErr(Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message])));
    setErr({});
    dispatch({ type: "lead", lead: { ...r.data, propertyId: p.id, source: "web", agentId: p.agentId } });
    setSent(true);
  };
  const facts: [string, string][] = [["Superficie cubierta", `${p.m2} m²`], ["Superficie total", `${p.m2Total} m²`], ["Ambientes", String(p.rooms)], ["Dormitorios", String(p.bedrooms)], ["Baños", String(p.baths)], ["Antigüedad", p.age ? `${p.age} años` : "A estrenar"], ["Cochera", p.garage ? "Sí" : "No"], ["Mascotas", p.pets ? "Acepta" : "No acepta"]];
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <a href={`#/propiedades?op=${p.op}`} className="text-sm text-muted hover:text-ink">← Volver a {p.op === "venta" ? "ventas" : "alquileres"}</a>
      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="overflow-hidden rounded-2xl border border-line bg-white"><Art p={p} variant={img} className="aspect-[16/10] w-full" /></div>
          <div className="mt-3 grid grid-cols-3 gap-3">{(["facade", "interior", "plan"] as const).map((v) => <button key={v} onClick={() => setImg(v)} aria-pressed={img === v} className={`overflow-hidden rounded-xl border-2 ${img === v ? "border-clay" : "border-transparent"}`}><Art p={p} variant={v} className="aspect-[16/10] w-full" /></button>)}</div>
          <p className="mt-1 text-xs text-muted">Ilustraciones generadas para el demo. En un sitio real: fotos, video y tour 360°.</p>
          <h1 className="mt-6 font-display text-3xl sm:text-4xl">{p.title}</h1>
          <p className="mt-1 text-muted">{p.address} · {zoneName(p.zone)} · Código {p.code}</p>
          <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">{facts.map(([k, v]) => <div key={k} className="bg-white p-3"><dt className="text-xs text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
          <h2 className="mt-8 text-lg font-semibold">Descripción</h2><p className="mt-2 leading-relaxed text-muted">{p.description}</p>
          {p.amenities.length > 0 && <><h2 className="mt-6 text-lg font-semibold">Amenities</h2><ul className="mt-2 flex flex-wrap gap-2">{p.amenities.map((x) => <li key={x} className="rounded-full bg-sand px-3 py-1 text-sm">{x}</li>)}</ul></>}
          <h2 className="mt-8 text-lg font-semibold">Ubicación</h2><MapView items={[p]} active={p.id} className="mt-2 w-full max-w-xl" onPick={() => {}} />
        </div>
        <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="text-sm text-muted capitalize">{p.op}{p.status !== "disponible" && ` · ${p.status}`}</p>
            <p className="tabular mt-1 text-3xl font-semibold">{fmtPrice(p)}</p>
            {p.expensas > 0 && <p className="text-sm text-muted">Expensas $ {p.expensas.toLocaleString("es-AR")}</p>}
            <div className="mt-4 flex items-center gap-3 border-t border-line pt-4"><span className="grid size-10 place-items-center rounded-full text-sm font-bold text-white" style={{ background: a.color }}>{a.name.split(" ").map((w) => w[0]).join("")}</span><span className="text-sm"><b className="block">{a.name}</b><span className="text-muted">Asesora/or de {BRAND.name}</span></span></div>
          </div>
          <div className="rounded-2xl border border-line bg-white p-5">
            {sent ? (
              <div role="status"><h2 className="font-display text-2xl">¡Gracias, {f.name.split(" ")[0]}!</h2><p className="mt-2 text-sm text-muted">{a.name} te va a contactar en breve. Tu consulta ya está en el CRM de la inmobiliaria.</p><a href="#/crm" className="mt-4 inline-block rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white">Ver cómo la recibe el equipo →</a></div>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-3">
                <h2 className="font-semibold">Consultar por esta propiedad</h2>
                {(["name", "email", "phone"] as const).map((k) => (
                  <label key={k} className="block text-sm"><span className="sr-only">{{ name: "Nombre", email: "Email", phone: "Teléfono" }[k]}</span>
                    <input className={inputCls} placeholder={{ name: "Nombre y apellido", email: "Email", phone: "Teléfono" }[k]} type={k === "email" ? "email" : k === "phone" ? "tel" : "text"} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} aria-invalid={!!err[k]} />
                    {err[k] && <span className="mt-1 block text-xs text-red-700" role="alert">{err[k]}</span>}
                  </label>
                ))}
                <label className="block text-sm"><span className="sr-only">Mensaje</span><textarea rows={3} className={inputCls} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />{err.message && <span className="mt-1 block text-xs text-red-700" role="alert">{err.message}</span>}</label>
                <button className="w-full rounded-lg bg-clay px-4 py-2.5 text-sm font-semibold text-white hover:bg-clay-2">Enviar consulta</button>
                <p className="text-xs text-muted">Demo: no se envía ningún mensaje real.</p>
              </form>
            )}
          </div>
        </aside>
      </div>
      {similar.length > 0 && <section className="mt-14"><h2 className="font-display text-2xl">Similares</h2><div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{similar.map((x) => <PropertyCard key={x.id} p={x} />)}</div></section>}
    </div>
  );
}

export function Favorites() {
  const { state } = useStore();
  const list = state.properties.filter((p) => state.favorites.includes(p.id));
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl sm:text-4xl">Tus favoritas</h1>
      {list.length ? <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <PropertyCard key={p.id} p={p} />)}</div> : <p className="mt-4 text-muted">Todavía no guardaste propiedades. Tocá el corazón en cualquier ficha.</p>}
    </div>
  );
}

