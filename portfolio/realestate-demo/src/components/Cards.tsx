import { ZONES, fmtPrice, zoneName, type Property } from "../data/seed";
import { useStore } from "../lib/store";
import { Art } from "./Art";

const STATUS: Record<string, string> = { reservada: "Reservada", vendida: "Vendida", alquilada: "Alquilada" };

export function PropertyCard({ p }: { p: Property }) {
  const { state, dispatch } = useStore();
  const fav = state.favorites.includes(p.id);
  return (
    <article className="group overflow-hidden rounded-2xl border border-line bg-card transition-shadow hover:shadow-lg">
      <div className="relative">
        <a href={`#/propiedad/${p.id}`} aria-label={p.title}><Art p={p} className="aspect-[16/10] w-full" /></a>
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold capitalize">{p.op}</span>
        {p.status !== "disponible" && <span className="absolute top-3 left-20 rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-white">{STATUS[p.status]}</span>}
        <button onClick={() => dispatch({ type: "fav", id: p.id })} aria-pressed={fav} aria-label={fav ? "Quitar de favoritos" : "Guardar en favoritos"} className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-white/90 text-lg hover:bg-white">
          <span className={fav ? "text-clay" : "text-muted"}>{fav ? "♥" : "♡"}</span>
        </button>
      </div>
      <a href={`#/propiedad/${p.id}`} className="block p-4">
        <p className="tabular text-lg font-semibold">{fmtPrice(p)}{p.expensas > 0 && <span className="ml-2 text-xs font-normal text-muted">+ $ {p.expensas.toLocaleString("es-AR")} expensas</span>}</p>
        <h3 className="mt-1 font-medium group-hover:text-clay">{p.title}</h3>
        <p className="mt-0.5 text-sm text-muted">{p.address}, {zoneName(p.zone)}</p>
        <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted"><span>{p.m2} m²</span>{p.kind !== "Local" && <span>{p.rooms} amb.</span>}{p.bedrooms > 0 && <span>{p.bedrooms} dorm.</span>}<span>{p.baths} baño{p.baths > 1 ? "s" : ""}</span>{p.garage && <span>Cochera</span>}</p>
      </a>
    </article>
  );
}

export function MapView({ items, active, onPick, className = "" }: { items: Property[]; active?: string; onPick?: (id: string) => void; className?: string }) {
  return (
    <svg viewBox="0 0 430 400" className={`rounded-2xl border border-line bg-[#EDE6DA] ${className}`} role="img" aria-label="Mapa ilustrativo de barrios con propiedades">
      <path d="M0 0h30v400H0z" fill="#BFD3D6" /><text x="15" y="200" transform="rotate(-90 15 200)" textAnchor="middle" fontSize="11" fill="#5C7A80">Río de la Plata</text>
      {ZONES.map((z) => (
        <g key={z.id}>
          <rect x={z.x} y={z.y} width={z.w} height={z.h} fill="#F6F1E8" stroke="#D9CEBE" strokeWidth="2" />
          <text x={z.x + 10} y={z.y + 18} fontSize="12" fontWeight="600" fill="#8A7D6C">{z.name}</text>
        </g>
      ))}
      <path d="M30 248 L400 248" stroke="#fff" strokeWidth="5" /><path d="M218 0 L218 400" stroke="#fff" strokeWidth="5" /><path d="M30 128 L400 158" stroke="#fff" strokeWidth="4" />
      {items.map((p) => (
        <g key={p.id} className="cursor-pointer" onClick={() => (onPick ? onPick(p.id) : (window.location.hash = `/propiedad/${p.id}`))}>
          <title>{`${p.title} · ${fmtPrice(p)}`}</title>
          <circle cx={p.x} cy={p.y} r={active === p.id ? 10 : 7} fill={active === p.id ? "#1F1B16" : p.op === "venta" ? "#B5532E" : "#3D6B5C"} stroke="#fff" strokeWidth="2.5" />
        </g>
      ))}
      <g transform="translate(300 375)" fontSize="11" fill="#6F665B"><circle cx="0" cy="0" r="5" fill="#B5532E" /><text x="9" y="4">Venta</text><circle cx="60" cy="0" r="5" fill="#3D6B5C" /><text x="69" y="4">Alquiler</text></g>
    </svg>
  );
}
