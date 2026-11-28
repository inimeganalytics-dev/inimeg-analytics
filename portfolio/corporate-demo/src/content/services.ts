// Servicios ficticios de Halden (contenido demostrativo).

export type Service = {
  slug: string;
  number: string;
  title: string;
  short: string;
  lead: string;
  body: string[];
  scope: string[];
  deliverables: string[];
  phases: { title: string; text: string }[];
  forWhom: string[];
  faqs: { q: string; a: string }[];
  render: "tower" | "pavilion" | "courtyard" | "sawtooth" | "terraces" | "landscape" | "slab" | "cantilever";
};

export const services: Service[] = [
  {
    slug: "arquitectura",
    number: "01",
    title: "Proyecto de arquitectura",
    short: "Del anteproyecto a la documentación ejecutiva, con criterio constructivo desde el primer croquis.",
    lead: "Diseñamos edificios que se pueden construir bien: con presupuesto, plazos y normativa resueltos dentro del proyecto, no después.",
    body: [
      "Cada encargo empieza por entender el programa, el terreno y el modelo de negocio del cliente. Recién después aparece la forma. Trabajamos con modelos BIM coordinados desde el anteproyecto, lo que nos permite anticipar conflictos y comparar alternativas con números reales.",
      "El resultado es una documentación precisa, que reduce imprevistos en obra y permite licitar con confianza.",
    ],
    scope: [
      "Estudios de prefactibilidad y cabida",
      "Anteproyecto y proyecto básico",
      "Documentación ejecutiva y de licitación",
      "Gestión de permisos y aprobaciones municipales",
      "Modelado BIM coordinado (LOD 300–400)",
      "Pliegos técnicos y cómputo de materiales",
    ],
    deliverables: ["Modelo BIM federado", "Planos ejecutivos", "Memoria descriptiva", "Cómputo y presupuesto"],
    phases: [
      { title: "Diagnóstico", text: "Programa, terreno, normativa y objetivos de inversión." },
      { title: "Anteproyecto", text: "Dos o tres alternativas comparadas con costo y superficie." },
      { title: "Proyecto", text: "Desarrollo técnico coordinado con todas las disciplinas." },
      { title: "Documentación", text: "Planos, pliegos y modelo listos para licitar y construir." },
    ],
    forWhom: ["Desarrolladores inmobiliarios", "Empresas con sede propia", "Instituciones educativas y culturales"],
    faqs: [
      { q: "¿Trabajan con proyectos de cualquier escala?", a: "Nuestro rango habitual va de 800 m² a 40.000 m². Para escalas menores evaluamos cada caso." },
      { q: "¿Pueden tomar un proyecto ya iniciado?", a: "Sí. Hacemos una auditoría técnica previa y proponemos un plan para continuar sin perder lo avanzado." },
      { q: "¿Cómo se define el honorario?", a: "Por etapas, en función de superficie y complejidad. Siempre entregamos una propuesta cerrada antes de empezar." },
    ],
    render: "tower",
  },
  {
    slug: "ingenieria-estructural",
    number: "02",
    title: "Ingeniería estructural",
    short: "Cálculo, diseño y verificación de estructuras de hormigón, acero y madera.",
    lead: "La estructura no es un costo oculto: bien pensada, libera planta, reduce materiales y acelera la obra.",
    body: [
      "Nuestro equipo de ingeniería trabaja junto a los arquitectos desde el inicio. Así la estructura acompaña la idea en lugar de corregirla.",
      "Modelamos, calculamos y documentamos estructuras para edificios en altura, naves industriales, refuerzos y ampliaciones de edificios existentes.",
    ],
    scope: [
      "Predimensionado y estudio de alternativas",
      "Cálculo estructural y verificación sísmica",
      "Estructuras mixtas y de madera laminada",
      "Refuerzo y rehabilitación de edificios existentes",
      "Fundaciones y estudios de suelo coordinados",
      "Inspección estructural en obra",
    ],
    deliverables: ["Memoria de cálculo", "Planos de estructura y detalles", "Planillas de armado", "Informe de verificación"],
    phases: [
      { title: "Concepto", text: "Comparación de sistemas estructurales por costo, peso y plazo." },
      { title: "Cálculo", text: "Modelado y verificación según normativa vigente." },
      { title: "Detalle", text: "Planos de armado y uniones listos para taller." },
      { title: "Obra", text: "Inspecciones y respuesta técnica durante la ejecución." },
    ],
    forWhom: ["Constructoras", "Estudios de arquitectura", "Industrias que amplían su planta"],
    faqs: [
      { q: "¿Hacen solo la ingeniería si ya tengo arquitecto?", a: "Sí. Trabajamos como consultores estructurales para otros estudios y constructoras." },
      { q: "¿Evalúan edificios existentes?", a: "Realizamos relevamientos, ensayos coordinados e informes de estado y refuerzo." },
    ],
    render: "sawtooth",
  },
  {
    slug: "direccion-de-obra",
    number: "03",
    title: "Dirección y gestión de obra",
    short: "Control de calidad, costos y plazos con reportes semanales y un único responsable.",
    lead: "Un proyecto bien documentado todavía necesita a alguien que lo defienda en obra, todos los días.",
    body: [
      "Asumimos la dirección técnica y la gestión del proyecto (project management) para que el cliente tenga un solo interlocutor frente a contratistas y proveedores.",
      "Reportamos avance físico y financiero cada semana, con indicadores claros y fotografías georreferenciadas de obra.",
    ],
    scope: [
      "Dirección técnica de obra",
      "Project management y planificación",
      "Licitación y comparación de ofertas",
      "Certificaciones y control de costos",
      "Control de calidad y ensayos",
      "Recepción provisoria y definitiva",
    ],
    deliverables: ["Plan maestro de obra", "Tablero de avance semanal", "Certificados mensuales", "Manual de uso y mantenimiento"],
    phases: [
      { title: "Licitación", text: "Pliegos, invitación y análisis comparativo de ofertas." },
      { title: "Planificación", text: "Cronograma, curva de inversión y plan de calidad." },
      { title: "Ejecución", text: "Inspección diaria, actas y reportes semanales." },
      { title: "Cierre", text: "Recepción, conforme a obra y manuales de mantenimiento." },
    ],
    forWhom: ["Inversores y fondos", "Empresas que construyen su sede", "Organismos e instituciones"],
    faqs: [
      { q: "¿Dirigen obras de proyectos de otros estudios?", a: "Sí, siempre que podamos revisar la documentación y acordar criterios con sus autores." },
      { q: "¿Qué herramientas usan para reportar?", a: "Un tablero compartido con avance, costos, pendientes y registro fotográfico, actualizado semanalmente." },
    ],
    render: "terraces",
  },
  {
    slug: "interiorismo-corporativo",
    number: "04",
    title: "Interiorismo corporativo",
    short: "Espacios de trabajo que reflejan la cultura de cada empresa y mejoran la forma de trabajar.",
    lead: "Diseñamos oficinas a partir de cómo trabaja realmente cada equipo, no de una tendencia.",
    body: [
      "Antes de dibujar, observamos: relevamos ocupación, entrevistamos equipos y medimos qué espacios se usan y cuáles no.",
      "Con esa información diseñamos plantas flexibles, acústica adecuada, iluminación eficiente y un lenguaje material coherente con la marca.",
    ],
    scope: [
      "Estudios de ocupación y workplace strategy",
      "Programa de necesidades y layout",
      "Diseño de interiores y mobiliario a medida",
      "Iluminación, acústica y señalética",
      "Llave en mano con contratistas coordinados",
      "Mudanza y puesta en marcha",
    ],
    deliverables: ["Informe de ocupación", "Layout y renders", "Documentación de interiores", "Plan de mudanza"],
    phases: [
      { title: "Escucha", text: "Entrevistas, encuestas y medición de uso real." },
      { title: "Estrategia", text: "Programa, densidad y escenarios de crecimiento." },
      { title: "Diseño", text: "Materialidad, mobiliario, luz y acústica." },
      { title: "Implementación", text: "Obra rápida, con la empresa funcionando." },
    ],
    forWhom: ["Empresas de tecnología y servicios", "Estudios profesionales", "Sedes regionales"],
    faqs: [
      { q: "¿Pueden trabajar con la oficina en funcionamiento?", a: "Sí. Planificamos la obra por etapas y en horarios que no interrumpan la operación." },
      { q: "¿Cuánto tarda un proyecto típico?", a: "Entre 10 y 20 semanas para 1.000 m², desde el relevamiento hasta la mudanza." },
    ],
    render: "cantilever",
  },
  {
    slug: "planeamiento-urbano",
    number: "05",
    title: "Planeamiento urbano y masterplan",
    short: "Planes directores, loteos y espacio público pensados a largo plazo.",
    lead: "La ciudad se construye por etapas. Diseñamos planes que funcionan en la primera y en la última.",
    body: [
      "Desarrollamos masterplans para predios, campus corporativos y frentes urbanos, integrando movilidad, infraestructura y paisaje.",
      "Cada plan incluye una estrategia de etapas para que la inversión acompañe la demanda real.",
    ],
    scope: [
      "Masterplans y planes directores",
      "Estudios de normativa y cabida urbana",
      "Diseño de espacio público y paisaje",
      "Movilidad e infraestructura",
      "Estrategia de etapas e inversión",
      "Procesos participativos",
    ],
    deliverables: ["Plan director", "Manual de diseño urbano", "Plan de etapas", "Visualizaciones"],
    phases: [
      { title: "Lectura", text: "Territorio, normativa, movilidad y mercado." },
      { title: "Escenarios", text: "Alternativas de ocupación con indicadores comparables." },
      { title: "Plan", text: "Trazado, usos, paisaje e infraestructura." },
      { title: "Etapas", text: "Secuencia de desarrollo e inversión." },
    ],
    forWhom: ["Desarrolladores de gran escala", "Municipios y organismos", "Campus corporativos"],
    faqs: [
      { q: "¿Trabajan con organismos públicos?", a: "Sí, presentamos propuestas en licitaciones y concursos, siempre en equipo con especialistas locales." },
    ],
    render: "landscape",
  },
  {
    slug: "sustentabilidad",
    number: "06",
    title: "Consultoría en sustentabilidad",
    short: "Modelado energético, análisis de ciclo de vida y estrategias pasivas medibles.",
    lead: "Un edificio eficiente se diseña con datos. Medimos antes de decidir y verificamos después de construir.",
    body: [
      "Simulamos el comportamiento energético, la luz natural y el confort térmico desde el anteproyecto, cuando las decisiones todavía son baratas.",
      "Acompañamos procesos de certificación ambiental y preparamos edificios existentes para reducir consumo y emisiones.",
    ],
    scope: [
      "Modelado energético y de luz natural",
      "Análisis de ciclo de vida de materiales",
      "Estrategias pasivas y envolvente",
      "Acompañamiento en certificaciones ambientales",
      "Auditorías energéticas de edificios existentes",
      "Plan de reducción de emisiones",
    ],
    deliverables: ["Informe de simulación", "Recomendaciones priorizadas", "Línea base de consumo", "Plan de mejoras"],
    phases: [
      { title: "Línea base", text: "Consumo actual o estimado y objetivos." },
      { title: "Simulación", text: "Escenarios de envolvente, sistemas y orientación." },
      { title: "Estrategia", text: "Medidas priorizadas por costo y retorno." },
      { title: "Verificación", text: "Medición posterior y ajuste." },
    ],
    forWhom: ["Empresas con metas ESG", "Desarrolladores", "Propietarios de edificios existentes"],
    faqs: [
      { q: "¿Sirve para edificios ya construidos?", a: "Sí. Una auditoría energética suele identificar mejoras con retorno en menos de tres años." },
    ],
    render: "pavilion",
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}
