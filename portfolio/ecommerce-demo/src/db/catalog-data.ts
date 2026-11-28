// Catálogo ficticio de "Plano — Desk Goods". Todos los productos, precios y textos son de demostración.

export type SeedVariant = { color: string; hex: string; size?: string; stock: number };
export type SeedProduct = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  details: string[];
  category: string;
  price: number;
  compareAtPrice?: number;
  art: string;
  featured?: boolean;
  variants: SeedVariant[];
};

export const seedCategories = [
  { slug: "desk-mats", name: "Desk mats", description: "Superficies de fieltro, corcho y cuero vegano que ordenan el escritorio y silencian el teclado." },
  { slug: "soportes", name: "Soportes", description: "Elevá pantallas y notebooks a la altura de tus ojos. Aluminio y madera maciza." },
  { slug: "teclados", name: "Teclados", description: "Teclados compactos, silenciosos y pensados para escribir durante horas." },
  { slug: "iluminacion", name: "Iluminación", description: "Luz cálida y regulable para trabajar sin fatiga visual." },
  { slug: "organizacion", name: "Organización", description: "Bandejas, cajones y piezas modulares para que cada cosa tenga su lugar." },
  { slug: "cables", name: "Cables", description: "Gestión de cables: clips, rieles y cables trenzados que desaparecen del escritorio." },
];

const GRAFITO = "#2E2F2C";
const ARENA = "#D8C9AE";
const SALVIA = "#8FA38A";
const TERRACOTA = "#C8613F";
const NIEBLA = "#C9CED1";
const TINTA = "#23324A";
const ROBLE = "#C49A6C";
const NOGAL = "#6E4B33";
const PLATA = "#C7C9CB";
const BLANCO = "#F1EFEA";
const NEGRO = "#1E1E1E";
const CARAMELO = "#A86B3C";
const MOSTAZA = "#D4A23A";

export const seedProducts: SeedProduct[] = [
  {
    slug: "mat-lino",
    name: "Mat Lino",
    tagline: "Fieltro de lana y base de corcho natural",
    description:
      "Nuestro desk mat más vendido. Fieltro de lana de 4 mm sobre una base de corcho que no se desliza. Amortigua el sonido del teclado, protege la madera y define tu zona de trabajo.",
    details: ["Fieltro de lana 4 mm + corcho 2 mm", "Base antideslizante", "Bordes termosellados", "Limpieza en seco"],
    category: "desk-mats",
    price: 38900,
    art: "mat",
    featured: true,
    variants: [
      { color: "Grafito", hex: GRAFITO, size: "M · 60×30 cm", stock: 24 },
      { color: "Grafito", hex: GRAFITO, size: "L · 90×40 cm", stock: 18 },
      { color: "Grafito", hex: GRAFITO, size: "XL · 120×60 cm", stock: 6 },
      { color: "Arena", hex: ARENA, size: "M · 60×30 cm", stock: 15 },
      { color: "Arena", hex: ARENA, size: "L · 90×40 cm", stock: 3 },
      { color: "Arena", hex: ARENA, size: "XL · 120×60 cm", stock: 0 },
      { color: "Salvia", hex: SALVIA, size: "M · 60×30 cm", stock: 9 },
      { color: "Salvia", hex: SALVIA, size: "L · 90×40 cm", stock: 11 },
    ],
  },
  {
    slug: "mat-cuero-vegano",
    name: "Mat Cuero Vegano",
    tagline: "Superficie lisa, reversible y resistente al agua",
    description:
      "Cuero vegano de doble faz: un lado liso para el mouse y otro con textura suave. Resiste derrames de café y se limpia con un paño húmedo.",
    details: ["Doble faz reversible", "Resistente al agua", "Costura perimetral", "Espesor 2 mm"],
    category: "desk-mats",
    price: 29500,
    compareAtPrice: 34900,
    art: "mat",
    variants: [
      { color: "Negro", hex: NEGRO, size: "L · 90×40 cm", stock: 20 },
      { color: "Negro", hex: NEGRO, size: "XL · 120×60 cm", stock: 8 },
      { color: "Caramelo", hex: CARAMELO, size: "L · 90×40 cm", stock: 12 },
      { color: "Caramelo", hex: CARAMELO, size: "XL · 120×60 cm", stock: 2 },
    ],
  },
  {
    slug: "soporte-arco",
    name: "Soporte Arco",
    tagline: "Aluminio de una sola pieza para notebooks de 11 a 16\"",
    description:
      "Eleva la pantalla 15 cm para que la mirada quede a la altura correcta. Una sola pieza de aluminio anodizado, sin tornillos ni bisagras que se aflojen.",
    details: ["Aluminio anodizado 5 mm", "Elevación 15 cm", "Compatible 11–16 pulgadas", "Apoyos de silicona"],
    category: "soportes",
    price: 54900,
    art: "stand",
    featured: true,
    variants: [
      { color: "Plata", hex: PLATA, stock: 14 },
      { color: "Grafito", hex: GRAFITO, stock: 9 },
    ],
  },
  {
    slug: "elevador-tabla",
    name: "Elevador Tabla",
    tagline: "Madera maciza para monitor, con espacio de guardado",
    description:
      "Un estante de madera maciza que eleva el monitor y libera el espacio de abajo para el teclado, una libreta o tu desk mat.",
    details: ["Madera maciza aceitada", "Soporta hasta 30 kg", "Altura 11 cm", "Patas con fieltro"],
    category: "soportes",
    price: 72000,
    art: "riser",
    variants: [
      { color: "Roble", hex: ROBLE, size: "60 cm", stock: 7 },
      { color: "Roble", hex: ROBLE, size: "80 cm", stock: 5 },
      { color: "Nogal", hex: NOGAL, size: "60 cm", stock: 4 },
      { color: "Nogal", hex: NOGAL, size: "80 cm", stock: 1 },
    ],
  },
  {
    slug: "dock-pivote",
    name: "Dock Pivote",
    tagline: "Base para teléfono con ángulo regulable",
    description: "Base de zinc pesado que sostiene el teléfono en vertical u horizontal, ideal para videollamadas y autenticación en dos pasos.",
    details: ["Zinc fundido", "Ángulo regulable 0–70°", "Pasacable trasero", "Base antideslizante"],
    category: "soportes",
    price: 21900,
    art: "dock",
    variants: [
      { color: "Grafito", hex: GRAFITO, stock: 30 },
      { color: "Blanco", hex: BLANCO, stock: 22 },
      { color: "Terracota", hex: TERRACOTA, stock: 10 },
    ],
  },
  {
    slug: "teclado-plano-75",
    name: "Teclado Plano 75",
    tagline: "Mecánico 75%, inalámbrico y silencioso",
    description:
      "Formato 75% con perilla de volumen, conexión Bluetooth 5.3 y cable USB-C. Switches lubricados de fábrica y espuma interna para un sonido grave y suave.",
    details: ["Bluetooth 5.3 + USB-C", "Hot-swap", "Batería 4000 mAh", "Distribución en español (LATAM)"],
    category: "teclados",
    price: 129000,
    compareAtPrice: 145000,
    art: "keyboard",
    featured: true,
    variants: [
      { color: "Niebla", hex: NIEBLA, size: "Switch lineal", stock: 8 },
      { color: "Niebla", hex: NIEBLA, size: "Switch táctil", stock: 5 },
      { color: "Tinta", hex: TINTA, size: "Switch lineal", stock: 6 },
      { color: "Tinta", hex: TINTA, size: "Switch táctil", stock: 0 },
    ],
  },
  {
    slug: "teclado-plano-65",
    name: "Teclado Plano 65",
    tagline: "Compacto 65% para escritorios chicos",
    description: "Todo lo esencial en un formato 65% con flechas dedicadas. Ideal para escritorios pequeños o para llevar en la mochila.",
    details: ["USB-C desmontable", "Hot-swap", "Retroiluminación cálida", "Distribución en español (LATAM)"],
    category: "teclados",
    price: 98000,
    art: "keyboard",
    variants: [
      { color: "Blanco", hex: BLANCO, size: "Switch lineal", stock: 10 },
      { color: "Salvia", hex: SALVIA, size: "Switch lineal", stock: 4 },
      { color: "Salvia", hex: SALVIA, size: "Switch táctil", stock: 6 },
    ],
  },
  {
    slug: "reposamunecas-madera",
    name: "Reposamuñecas de Madera",
    tagline: "Nogal o roble, curvado a mano",
    description: "Mantiene las muñecas en posición neutra mientras escribís. Madera maciza con un perfil curvo y acabado al aceite.",
    details: ["Madera maciza", "Perfil ergonómico", "Base de corcho", "Acabado al aceite natural"],
    category: "teclados",
    price: 26500,
    art: "wristrest",
    variants: [
      { color: "Roble", hex: ROBLE, size: "65%", stock: 12 },
      { color: "Roble", hex: ROBLE, size: "75%", stock: 9 },
      { color: "Nogal", hex: NOGAL, size: "65%", stock: 7 },
      { color: "Nogal", hex: NOGAL, size: "75%", stock: 3 },
    ],
  },
  {
    slug: "lampara-faro",
    name: "Lámpara Faro",
    tagline: "Luz LED regulable con brazo articulado",
    description:
      "Lámpara de escritorio con brazo de dos tramos, temperatura de color regulable (2700–5000 K) y control táctil de intensidad. Ilumina sin reflejar en la pantalla.",
    details: ["LED 10 W, IRC > 95", "2700–5000 K regulable", "Brazo articulado", "Cable textil 1,8 m"],
    category: "iluminacion",
    price: 84500,
    art: "lamp",
    featured: true,
    variants: [
      { color: "Blanco", hex: BLANCO, stock: 9 },
      { color: "Grafito", hex: GRAFITO, stock: 11 },
      { color: "Terracota", hex: TERRACOTA, stock: 4 },
    ],
  },
  {
    slug: "barra-horizonte",
    name: "Barra de luz Horizonte",
    tagline: "Se apoya sobre el monitor, no ocupa escritorio",
    description: "Barra LED asimétrica que ilumina el escritorio sin generar reflejos en la pantalla. Se alimenta por USB-C desde el propio monitor.",
    details: ["Óptica asimétrica", "Alimentación USB-C", "Control inalámbrico", "Compatible con monitores curvos"],
    category: "iluminacion",
    price: 61000,
    art: "lightbar",
    variants: [
      { color: "Grafito", hex: GRAFITO, stock: 15 },
      { color: "Plata", hex: PLATA, stock: 6 },
    ],
  },
  {
    slug: "bandeja-modular",
    name: "Bandeja Modular",
    tagline: "Bandejas apilables de acero con fondo de corcho",
    description: "Una bandeja para las llaves, otra para los auriculares, otra para lo que llegue. Se combinan entre sí gracias a su módulo de 10 cm.",
    details: ["Acero con pintura en polvo", "Fondo de corcho removible", "Módulo de 10 cm", "Apilables"],
    category: "organizacion",
    price: 18900,
    art: "tray",
    variants: [
      { color: "Arena", hex: ARENA, size: "S · 10×20 cm", stock: 25 },
      { color: "Arena", hex: ARENA, size: "M · 20×30 cm", stock: 14 },
      { color: "Terracota", hex: TERRACOTA, size: "S · 10×20 cm", stock: 18 },
      { color: "Terracota", hex: TERRACOTA, size: "M · 20×30 cm", stock: 2 },
      { color: "Grafito", hex: GRAFITO, size: "S · 10×20 cm", stock: 20 },
      { color: "Grafito", hex: GRAFITO, size: "M · 20×30 cm", stock: 10 },
    ],
  },
  {
    slug: "portalapices-cilindro",
    name: "Portalápices Cilindro",
    tagline: "Cerámica esmaltada hecha a mano",
    description: "Cilindro de cerámica esmaltada para lápices, tijeras y reglas. Cada pieza tiene pequeñas variaciones propias del esmaltado artesanal.",
    details: ["Cerámica de alta temperatura", "Esmalte mate", "Base con fieltro", "Ø 8 cm × 11 cm"],
    category: "organizacion",
    price: 14500,
    art: "pencup",
    variants: [
      { color: "Salvia", hex: SALVIA, stock: 16 },
      { color: "Mostaza", hex: MOSTAZA, stock: 8 },
      { color: "Blanco", hex: BLANCO, stock: 12 },
    ],
  },
  {
    slug: "cajon-ranura",
    name: "Cajón Ranura",
    tagline: "Cajón que se adhiere debajo del escritorio",
    description: "Un cajón deslizante que se instala debajo de cualquier escritorio con adhesivo industrial o tornillos. Guarda lo que no querés ver.",
    details: ["Instalación sin herramientas", "Riel metálico silencioso", "Carga máx. 3 kg", "Ancho 30 cm"],
    category: "organizacion",
    price: 32500,
    art: "drawer",
    variants: [
      { color: "Grafito", hex: GRAFITO, stock: 13 },
      { color: "Blanco", hex: BLANCO, stock: 0 },
    ],
  },
  {
    slug: "clips-magneticos",
    name: "Clips Magnéticos",
    tagline: "Sujetan cables al borde del escritorio",
    description: "Clips de silicona con imán que mantienen los cables de carga siempre a mano y evitan que caigan al piso.",
    details: ["Silicona + imán de neodimio", "Adhesivo 3M", "Para cables de hasta 6 mm", "Reutilizables"],
    category: "cables",
    price: 9900,
    art: "clips",
    variants: [
      { color: "Grafito", hex: GRAFITO, size: "Pack x6", stock: 40 },
      { color: "Grafito", hex: GRAFITO, size: "Pack x12", stock: 22 },
      { color: "Arena", hex: ARENA, size: "Pack x6", stock: 31 },
    ],
  },
  {
    slug: "cable-trenzado-usb-c",
    name: "Cable Trenzado USB-C",
    tagline: "100 W de carga y datos a 10 Gbps",
    description: "Cable USB-C a USB-C con malla textil, conectores de aluminio y certificación de 100 W. Resiste más de 20.000 dobleces.",
    details: ["Carga 100 W (PD)", "Datos 10 Gbps", "Malla de nylon", "Testeado a 20.000 dobleces"],
    category: "cables",
    price: 12900,
    art: "cable",
    variants: [
      { color: "Terracota", hex: TERRACOTA, size: "1 m", stock: 35 },
      { color: "Terracota", hex: TERRACOTA, size: "2 m", stock: 20 },
      { color: "Grafito", hex: GRAFITO, size: "1 m", stock: 28 },
      { color: "Grafito", hex: GRAFITO, size: "2 m", stock: 4 },
    ],
  },
  {
    slug: "riel-pasacables",
    name: "Riel Pasacables",
    tagline: "Bandeja bajo escritorio para zapatillas y cables",
    description: "Una canaleta metálica que se fija debajo del escritorio para esconder zapatillas eléctricas, cargadores y el exceso de cable.",
    details: ["Acero perforado", "Incluye tornillería", "Largo 60 cm", "Capacidad para 2 zapatillas"],
    category: "cables",
    price: 27900,
    art: "raceway",
    variants: [
      { color: "Grafito", hex: GRAFITO, stock: 17 },
      { color: "Blanco", hex: BLANCO, stock: 9 },
    ],
  },
];

export const artViews = ["hero", "scene", "detail", "plan"] as const;
export type ArtView = (typeof artViews)[number];
