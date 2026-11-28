// Datos ficticios de "Lumen Propiedades".
export type Op = "venta" | "alquiler";
export type Kind = "Departamento" | "Casa" | "PH" | "Local" | "Oficina";
export type PStatus = "disponible" | "reservada" | "vendida" | "alquilada";
export type Zone = { id: string; name: string; x: number; y: number; w: number; h: number };
export type Property = {
  id: string; code: string; title: string; op: Op; kind: Kind; zone: string; address: string;
  price: number; currency: "USD" | "ARS"; expensas: number; rooms: number; bedrooms: number; baths: number; m2: number; m2Total: number;
  age: number; garage: boolean; balcony: boolean; pets: boolean; amenities: string[]; description: string;
  status: PStatus; featured: boolean; agentId: string; x: number; y: number; hue: number; floors: number; publishedDaysAgo: number; views: number;
};
export type Agent = { id: string; name: string; phone: string; color: string };
export type Stage = "nuevo" | "contactado" | "visita" | "oferta" | "cerrado" | "perdido";
export type Source = "web" | "portal" | "whatsapp" | "instagram" | "referido";
export type Activity = { at: string; kind: "consulta" | "llamada" | "whatsapp" | "visita" | "nota" | "etapa"; text: string };
export type Lead = { id: string; name: string; email: string; phone: string; propertyId: string; stage: Stage; source: Source; agentId: string; createdAt: string; message: string; activity: Activity[]; budget?: string; visitAt?: string };
export type State = { properties: Property[]; leads: Lead[]; favorites: string[]; seq: number; seededOn: string };

export const BRAND = { name: "Lumen", full: "Lumen Propiedades", tagline: "Inmobiliaria boutique en zona norte de Buenos Aires", matricula: "CUCICBA Mat. 0000 (ficticia)" };

export const ZONES: Zone[] = [
  { id: "nunez", name: "Núñez", x: 40, y: 20, w: 180, h: 110 },
  { id: "belgrano", name: "Belgrano", x: 40, y: 130, w: 180, h: 120 },
  { id: "urquiza", name: "Villa Urquiza", x: 220, y: 20, w: 170, h: 140 },
  { id: "colegiales", name: "Colegiales", x: 220, y: 160, w: 170, h: 90 },
  { id: "palermo", name: "Palermo", x: 40, y: 250, w: 250, h: 130 },
  { id: "chacarita", name: "Chacarita", x: 290, y: 250, w: 100, h: 130 },
];

export const AGENTS: Agent[] = [
  { id: "a1", name: "Carolina Méndez", phone: "11 6000-0001", color: "#C2703D" },
  { id: "a2", name: "Federico Sanz", phone: "11 6000-0002", color: "#3D6B5C" },
  { id: "a3", name: "Inés Barrios", phone: "11 6000-0003", color: "#5B5FA8" },
];

export const AMENITIES = ["Pileta", "SUM", "Parrilla", "Gimnasio", "Laundry", "Seguridad 24 h", "Terraza", "Cochera de cortesía", "Bicicletero"];
const STREETS: Record<string, string[]> = {
  nunez: ["Av. del Libertador", "Cuba", "Arribeños", "Vuelta de Obligado", "Manuela Pedraza"],
  belgrano: ["Juramento", "Mendoza", "Av. Cabildo", "Echeverría", "Sucre"],
  urquiza: ["Triunvirato", "Olazábal", "Bauness", "Mendoza", "Monroe"],
  colegiales: ["Conde", "Zapiola", "Federico Lacroze", "Álvarez Thomas", "Delgado"],
  palermo: ["Gorriti", "Honduras", "Thames", "Malabia", "Costa Rica"],
  chacarita: ["Jorge Newbery", "Dorrego", "Guzmán", "Charlone", "Elcano"],
};

function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const isoAgo = (days: number, hours = 10) => { const d = new Date(); d.setDate(d.getDate() - days); d.setHours(hours, 0, 0, 0); return d.toISOString(); };

const FIRST = ["Lucas", "Martina", "Julián", "Paula", "Diego", "Sol", "Andrés", "Vera", "Pablo", "Clara", "Emilia", "Tomás", "Rocío", "Gastón", "Luz", "Iván", "Agustina", "Nahuel", "Bárbara", "Leandro", "Micaela", "Ezequiel", "Natalia", "Joaquín"];
const LAST = ["Quiroga", "Ledesma", "Villalba", "Ferreyra", "Correa", "Paz", "Ibarra", "Godoy", "Bustos", "Vega", "Arias", "Peralta", "Navarro", "Campos"];

export function seed(): State {
  const r = rng(6006);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const kinds: Kind[] = ["Departamento", "Departamento", "Departamento", "PH", "Casa", "Local", "Oficina"];
  const properties: Property[] = Array.from({ length: 36 }, (_, i) => {
    const zone = ZONES[i % ZONES.length];
    const kind = pick(kinds);
    const op: Op = kind === "Local" || kind === "Oficina" ? (r() < 0.6 ? "alquiler" : "venta") : r() < 0.62 ? "venta" : "alquiler";
    const rooms = kind === "Local" ? 1 : kind === "Oficina" ? 2 + Math.floor(r() * 3) : kind === "Casa" ? 4 + Math.floor(r() * 3) : 1 + Math.floor(r() * 4);
    const bedrooms = kind === "Local" || kind === "Oficina" ? 0 : Math.max(0, rooms - 1);
    const m2 = Math.round(kind === "Casa" ? 140 + r() * 120 : kind === "Local" ? 40 + r() * 80 : 28 + rooms * (14 + r() * 8));
    const m2Total = Math.round(m2 * (kind === "Casa" ? 1.6 : kind === "PH" ? 1.35 : 1.1));
    const usdM2 = { nunez: 3300, belgrano: 3100, urquiza: 2500, colegiales: 2700, palermo: 3200, chacarita: 2300 }[zone.id]! * (0.85 + r() * 0.3);
    const price = op === "venta" ? Math.round((m2 * usdM2) / 1000) * 1000 : Math.round((m2 * (11000 + r() * 4000)) / 10000) * 10000;
    const street = pick(STREETS[zone.id]);
    const balcony = kind === "Departamento" && r() < 0.7;
    const title = kind === "Local" ? `Local a la calle sobre ${street}` : kind === "Oficina" ? `Oficina luminosa de ${rooms} ambientes` : `${kind} de ${rooms} ${rooms === 1 ? "ambiente" : "ambientes"}${balcony ? " con balcón" : kind === "PH" ? " con patio" : kind === "Casa" ? " con jardín" : ""}`;
    const amen = AMENITIES.filter(() => r() < (kind === "Departamento" ? 0.3 : 0.08));
    const age = Math.floor(r() * 45);
    const status: PStatus = i % 11 === 5 ? "reservada" : i % 13 === 7 ? (op === "venta" ? "vendida" : "alquilada") : "disponible";
    return {
      id: `p${i + 1}`, code: `LUM-${String(2100 + i)}`, title, op, kind, zone: zone.id, address: `${street} ${Math.floor(1000 + r() * 4000)}`,
      price, currency: op === "venta" ? "USD" : "ARS", expensas: kind === "Casa" ? 0 : Math.round((m2 * (1800 + r() * 2200)) / 1000) * 1000,
      rooms, bedrooms, baths: Math.max(1, Math.round(rooms / 2.2)), m2, m2Total, age, garage: r() < 0.4, balcony, pets: r() < 0.6, amenities: amen,
      description: `${title} en ${zone.name}, a pasos de ${pick(["la estación de tren", "Av. Cabildo", "plazas y colegios", "la zona gastronómica", "el subte"])}. ${age < 5 ? "A estrenar o casi a estrenar, con terminaciones de primera." : age < 20 ? "Muy buen estado de conservación." : "Edificio clásico, ideal para reciclar a gusto."} ${bedrooms ? `${bedrooms} ${bedrooms === 1 ? "dormitorio" : "dormitorios"} con placard, ` : ""}cocina ${r() < 0.5 ? "integrada" : "separada"} y excelente luz natural${r() < 0.5 ? " con orientación norte" : ""}.`,
      status, featured: i % 6 === 0 && status === "disponible", agentId: AGENTS[i % 3].id,
      x: zone.x + 18 + r() * (zone.w - 36), y: zone.y + 22 + r() * (zone.h - 40), hue: Math.floor(r() * 360), floors: kind === "Casa" || kind === "PH" ? 2 : 4 + Math.floor(r() * 8),
      publishedDaysAgo: Math.floor(r() * 90), views: Math.floor(40 + r() * 900),
    };
  });
  const stages: Stage[] = ["nuevo", "nuevo", "nuevo", "contactado", "contactado", "visita", "visita", "oferta", "cerrado", "perdido"];
  const sources: Source[] = ["web", "web", "portal", "portal", "whatsapp", "instagram", "referido"];
  const leads: Lead[] = Array.from({ length: 34 }, (_, i) => {
    const prop = properties[Math.floor(r() * properties.length)];
    const stage = stages[i % stages.length];
    const created = Math.floor(r() * 40) + (stage === "nuevo" ? 0 : 3);
    const name = `${pick(FIRST)} ${pick(LAST)}`;
    const activity: Activity[] = [{ at: isoAgo(created, 9 + Math.floor(r() * 10)), kind: "consulta", text: `Consulta por ${prop.code} desde ${"web"}` }];
    if (stage !== "nuevo") activity.push({ at: isoAgo(created - 1, 11), kind: r() < 0.5 ? "llamada" : "whatsapp", text: "Primer contacto: confirma interés y presupuesto." });
    if (["visita", "oferta", "cerrado"].includes(stage)) activity.push({ at: isoAgo(Math.max(0, created - 3), 17), kind: "visita", text: "Visita realizada. Le gustó la luz; consulta por expensas." });
    if (["oferta", "cerrado"].includes(stage)) activity.push({ at: isoAgo(Math.max(0, created - 5), 12), kind: "nota", text: prop.op === "venta" ? "Ofrece 5 % debajo del precio publicado." : "Propone ajuste trimestral; pide garantía de caución." });
    if (stage === "cerrado") activity.push({ at: isoAgo(Math.max(0, created - 8), 15), kind: "etapa", text: prop.op === "venta" ? "Reserva firmada." : "Contrato firmado." });
    if (stage === "perdido") activity.push({ at: isoAgo(Math.max(0, created - 4), 15), kind: "etapa", text: "Perdido: eligió otra propiedad." });
    const visitAt = stage === "visita" && i % 2 === 1 ? isoAgo(-1 - (i % 4), 11 + (i % 6)) : undefined;
    return {
      id: `l${i + 1}`, name, email: `${name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(" ", ".")}@correo.demo`, phone: `11 ${Math.floor(3000 + r() * 6999)}-${Math.floor(1000 + r() * 8999)}`,
      propertyId: prop.id, stage, source: sources[Math.floor(r() * sources.length)], agentId: prop.agentId, createdAt: activity[0].at,
      message: pick(["Hola, ¿sigue disponible? Me gustaría coordinar una visita.", "¿Aceptan crédito hipotecario?", "¿Las expensas incluyen agua? ¿Se puede visitar el sábado?", "Busco algo similar con cochera, ¿tienen opciones?", "¿Aceptan mascotas?"]),
      activity, visitAt, budget: prop.op === "venta" ? `USD ${Math.round(prop.price * (0.85 + r() * 0.2) / 1000)}k` : undefined,
    };
  });
  return { properties, leads, favorites: [], seq: 100, seededOn: new Date().toDateString() };
}

export const fmtPrice = (p: Pick<Property, "price" | "currency">) => p.currency === "USD" ? `USD ${p.price.toLocaleString("es-AR")}` : `$ ${p.price.toLocaleString("es-AR")}/mes`;
export const zoneName = (id: string) => ZONES.find((z) => z.id === id)?.name ?? id;
export const agent = (id: string) => AGENTS.find((a) => a.id === id)!;
