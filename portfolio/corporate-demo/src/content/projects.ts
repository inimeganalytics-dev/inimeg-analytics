// Obras ficticias de Halden (contenido demostrativo, no son obras reales).
import type { Service } from "./services";

export type Typology = "corporativo" | "residencial" | "industrial" | "cultural" | "educacion" | "urbano";

export const typologies: { value: Typology; label: string }[] = [
  { value: "corporativo", label: "Corporativo" },
  { value: "residencial", label: "Residencial" },
  { value: "cultural", label: "Cultural" },
  { value: "industrial", label: "Industrial" },
  { value: "educacion", label: "Educación" },
  { value: "urbano", label: "Urbano" },
];

export type Palette = { sky: [string, string]; ground: string; light: string; mid: string; dark: string; glass: string };

export type Project = {
  slug: string;
  name: string;
  typology: Typology;
  location: string;
  year: number;
  status: "Construido" | "En obra" | "En proyecto";
  area: number;
  client: string;
  services: string[]; // service slugs
  summary: string;
  challenge: string;
  response: string[];
  facts: { label: string; value: string }[];
  render: Service["render"];
  palette: Palette;
  featured?: boolean;
};

const warm: Palette = { sky: ["#e7dfd0", "#f3eee4"], ground: "#d9d0bf", light: "#f4f1ea", mid: "#c9c0af", dark: "#8f8676", glass: "#7d8a8c" };
const dusk: Palette = { sky: ["#c9cfd0", "#ece7dc"], ground: "#cfc6b4", light: "#efebe3", mid: "#b9b2a4", dark: "#6e6a62", glass: "#5f6f74" };
const oxide: Palette = { sky: ["#e9d5c6", "#f4ece2"], ground: "#d8c8b6", light: "#f3ece2", mid: "#cfae98", dark: "#9b5a42", glass: "#6f7a78" };
const sage: Palette = { sky: ["#d6dbd0", "#efede5"], ground: "#cdd0bf", light: "#f1f0e9", mid: "#bdbfae", dark: "#6c7363", glass: "#66777a" };
const night: Palette = { sky: ["#2a2b29", "#4a4944"], ground: "#33332f", light: "#d8d2c5", mid: "#8d877b", dark: "#4d4a44", glass: "#c9a46a" };

export const projects: Project[] = [
  {
    slug: "edificio-lumen-840",
    name: "Edificio Lumen 840",
    typology: "corporativo",
    location: "Buenos Aires, AR",
    year: 2024,
    status: "Construido",
    area: 18400,
    client: "Desarrolladora privada (ficticia)",
    services: ["arquitectura", "ingenieria-estructural", "direccion-de-obra"],
    summary: "Torre de oficinas de 22 niveles con planta libre de 1.050 m² y fachada de doble piel.",
    challenge:
      "Un lote entre medianeras con orientación oeste y una demanda de plantas flexibles para empresas de tecnología.",
    response: [
      "Desplazamos el núcleo hacia la medianera sur para liberar tres frentes de luz y lograr plantas sin columnas interiores.",
      "La doble piel con parasoles verticales reduce la carga térmica de la fachada oeste y le da al edificio su textura característica.",
      "La estructura postensada permitió losas de 24 cm y ganar un nivel completo dentro de la altura máxima permitida.",
    ],
    facts: [
      { label: "Niveles", value: "22 + 3 subsuelos" },
      { label: "Planta tipo", value: "1.050 m² libres" },
      { label: "Estructura", value: "Hormigón postensado" },
      { label: "Plazo de obra", value: "26 meses" },
    ],
    render: "tower",
    palette: warm,
    featured: true,
  },
  {
    slug: "casa-tres-patios",
    name: "Casa Tres Patios",
    typology: "residencial",
    location: "Montevideo, UY",
    year: 2023,
    status: "Construido",
    area: 420,
    client: "Cliente particular (ficticio)",
    services: ["arquitectura", "ingenieria-estructural"],
    summary: "Vivienda unifamiliar organizada alrededor de tres patios que ordenan luz, ventilación y privacidad.",
    challenge: "Un terreno angosto y profundo, con vecinos cercanos y una familia que pedía exterior en todos los ambientes.",
    response: [
      "Tres patios de distinto carácter ordenan la casa: acceso, estar y descanso.",
      "Muros de ladrillo visto y losas de hormigón aportan inercia térmica y bajo mantenimiento.",
      "Un voladizo de 6 m sobre el patio principal protege la galería del sol de verano.",
    ],
    facts: [
      { label: "Terreno", value: "12 × 48 m" },
      { label: "Patios", value: "3" },
      { label: "Materiales", value: "Ladrillo, hormigón, lapacho" },
      { label: "Plazo de obra", value: "14 meses" },
    ],
    render: "courtyard",
    palette: oxide,
    featured: true,
  },
  {
    slug: "centro-cultural-muelle",
    name: "Centro Cultural Muelle",
    typology: "cultural",
    location: "La Plata, AR",
    year: 2025,
    status: "En obra",
    area: 6200,
    client: "Fundación cultural (ficticia)",
    services: ["arquitectura", "sustentabilidad", "direccion-de-obra"],
    summary: "Un gran techo sobre pilotes que alberga sala, biblioteca y talleres abiertos al parque.",
    challenge: "Integrar un programa cultural diverso en un parque público sin interrumpir sus recorridos.",
    response: [
      "Elevamos el edificio sobre pilotes para que el parque continúe por debajo como plaza cubierta.",
      "Una cubierta de 90 m de largo unifica el programa y recoge agua de lluvia para riego.",
      "La simulación de luz natural definió la posición de los lucernarios sobre biblioteca y talleres.",
    ],
    facts: [
      { label: "Cubierta", value: "90 × 38 m" },
      { label: "Sala", value: "480 butacas" },
      { label: "Energía", value: "Fotovoltaica 120 kWp" },
      { label: "Etapa", value: "Estructura terminada" },
    ],
    render: "pavilion",
    palette: sage,
    featured: true,
  },
  {
    slug: "nave-logistica-pilar",
    name: "Nave Logística Pilar",
    typology: "industrial",
    location: "Pilar, AR",
    year: 2022,
    status: "Construido",
    area: 24000,
    client: "Operador logístico (ficticio)",
    services: ["ingenieria-estructural", "direccion-de-obra"],
    summary: "Centro de distribución con cubierta en diente de sierra y luz natural en toda la planta.",
    challenge: "Construir 24.000 m² en menos de un año, con iluminación natural uniforme y crecimiento modular.",
    response: [
      "La cubierta en diente de sierra orientada al sur ilumina la nave sin deslumbramiento.",
      "Pórticos de acero prefabricados de 32 m de luz permitieron montar 1.000 m² por semana.",
      "El módulo estructural admite ampliaciones de 6.000 m² sin interrumpir la operación.",
    ],
    facts: [
      { label: "Luz libre", value: "32 m" },
      { label: "Altura útil", value: "12,5 m" },
      { label: "Montaje", value: "1.000 m² / semana" },
      { label: "Plazo de obra", value: "11 meses" },
    ],
    render: "sawtooth",
    palette: dusk,
  },
  {
    slug: "escuela-tecnica-las-lomas",
    name: "Escuela Técnica Las Lomas",
    typology: "educacion",
    location: "Canelones, UY",
    year: 2024,
    status: "Construido",
    area: 5400,
    client: "Asociación educativa (ficticia)",
    services: ["arquitectura", "sustentabilidad"],
    summary: "Edificio escolar en terrazas que sigue la pendiente y abre cada aula a un espacio exterior.",
    challenge: "Un terreno con 9 m de desnivel y un programa que debía crecer en tres etapas.",
    response: [
      "Tres bandejas escalonadas acompañan la pendiente y reducen el movimiento de suelo.",
      "Cada nivel tiene su propia terraza exterior, usada como aula al aire libre.",
      "Ventilación cruzada y protección solar fija eliminan la necesidad de refrigeración en las aulas.",
    ],
    facts: [
      { label: "Aulas", value: "24 + 6 talleres" },
      { label: "Desnivel", value: "9 m" },
      { label: "Etapas", value: "3" },
      { label: "Plazo de obra", value: "18 meses" },
    ],
    render: "terraces",
    palette: warm,
    featured: true,
  },
  {
    slug: "paseo-costero-oeste",
    name: "Paseo Costero Oeste",
    typology: "urbano",
    location: "Montevideo, UY",
    year: 2023,
    status: "Construido",
    area: 38000,
    client: "Organismo público (ficticio)",
    services: ["planeamiento-urbano", "direccion-de-obra"],
    summary: "Recuperación de 1,8 km de borde costero con pérgolas, miradores y circuito peatonal.",
    challenge: "Un frente costero degradado, expuesto al viento y sin continuidad peatonal.",
    response: [
      "Un sistema de pérgolas modulares ordena sombra, iluminación y mobiliario a lo largo del recorrido.",
      "Especies nativas resistentes a la salinidad reducen el riego y el mantenimiento.",
      "El proyecto se ejecutó en cuatro tramos para mantener abierto el acceso a la costa.",
    ],
    facts: [
      { label: "Extensión", value: "1,8 km" },
      { label: "Especies nativas", value: "42" },
      { label: "Tramos", value: "4" },
      { label: "Plazo de obra", value: "20 meses" },
    ],
    render: "landscape",
    palette: sage,
  },
  {
    slug: "residencias-atalaya",
    name: "Residencias Atalaya",
    typology: "residencial",
    location: "Buenos Aires, AR",
    year: 2026,
    status: "En proyecto",
    area: 9800,
    client: "Fideicomiso inmobiliario (ficticio)",
    services: ["arquitectura", "ingenieria-estructural", "sustentabilidad"],
    summary: "Edificio de viviendas con balcones alternados que generan dobles alturas exteriores.",
    challenge: "Ofrecer exterior generoso en cada unidad sin superar la superficie construible.",
    response: [
      "Los balcones se alternan piso por piso, creando terrazas de doble altura.",
      "La planta en peine ventila todas las unidades en dos orientaciones.",
      "La estructura de losas sin vigas reduce plazos y libera la distribución interior.",
    ],
    facts: [
      { label: "Unidades", value: "64" },
      { label: "Niveles", value: "14" },
      { label: "Exterior", value: "Balcón en el 100% de unidades" },
      { label: "Etapa", value: "Documentación ejecutiva" },
    ],
    render: "slab",
    palette: night,
  },
  {
    slug: "sede-ombu",
    name: "Sede Corporativa Ombú",
    typology: "corporativo",
    location: "Córdoba, AR",
    year: 2025,
    status: "Construido",
    area: 7600,
    client: "Empresa agroindustrial (ficticia)",
    services: ["arquitectura", "interiorismo-corporativo", "direccion-de-obra"],
    summary: "Dos volúmenes cruzados con un voladizo de 18 m que abre la sede hacia el paisaje.",
    challenge: "Concentrar áreas dispersas de una empresa en una única sede, con identidad y espacios de encuentro.",
    response: [
      "El volumen superior gira sobre el inferior y genera un voladizo que cubre la plaza de acceso.",
      "Los interiores se diseñaron con estudios de ocupación previos: 40% de puestos flexibles.",
      "Estructura metálica reticulada en el voladizo, montada en seis semanas.",
    ],
    facts: [
      { label: "Voladizo", value: "18 m" },
      { label: "Puestos", value: "520" },
      { label: "Puestos flexibles", value: "40%" },
      { label: "Plazo de obra", value: "19 meses" },
    ],
    render: "cantilever",
    palette: oxide,
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function typologyLabel(t: Typology) {
  return typologies.find((x) => x.value === t)?.label ?? t;
}

export function formatArea(m2: number) {
  return `${m2.toLocaleString("es-AR")} m²`;
}
