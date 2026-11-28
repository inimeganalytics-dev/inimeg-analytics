// Datos ficticios del estudio "Ríos & Asoc." generados de forma determinística.
import { cuitWithDv } from "../lib/cuit";

export type Regime = "RI" | "Mono";
export type Channel = "email" | "whatsapp";
export type Staff = { id: string; name: string; role: string; initials: string };
export type Client = {
  id: string; name: string; regime: Regime; cuit: string; contact: string; email: string; phone: string;
  channel: Channel; staffId: string; docsPending: number; since: string; obligations: string[];
};
export type Due = { id: string; clientId: string; obligation: string; date: string; done: boolean };
export type InboxDoc = { id: string; from: string; subject: string; file: string; receivedAt: string; cuit: string; type: string; number: string; date: string; total: number; readable: boolean };
export type DocRow = { id: string; clientId: string; type: string; number: string; date: string; total: number; book: "Compras" | "Ventas"; vat: string; path: string; addedAt: string };
export type Ledger = { id: string; date: string; desc: string; amount: number };
export type Task = { id: string; at: string; staffId: string; clientId?: string; text: string; done: boolean; runId?: string };

export type StepKind =
  | "buscar_vencimientos" | "leer_bandeja" | "extraer_datos" | "identificar_cliente" | "detectar_duplicado" | "clasificar"
  | "guardar_carpeta" | "cargar_planilla" | "filtro" | "enviar_email" | "enviar_whatsapp" | "crear_tarea" | "webhook"
  | "leer_extracto" | "conciliar" | "validar_cuit" | "crear_cliente" | "checklist" | "asignar_responsable";
export type Step = { id: string; kind: StepKind; label: string; enabled: boolean; config: Record<string, string> };
export type TriggerKind = "schedule" | "email" | "upload" | "form";
export type Flow = {
  id: string; name: string; description: string; active: boolean;
  trigger: { kind: TriggerKind; label: string };
  steps: Step[]; manualMinutes: number; ownerId: string;
};
export type StepLog = { stepId: string; label: string; kind: StepKind; status: "ok" | "warn" | "error" | "skipped"; ms: number; lines: string[] };
export type Run = { id: string; flowId: string; at: string; ms: number; status: "ok" | "partial" | "error"; trigger: "programado" | "manual" | "evento"; items: number; okItems: number; errItems: number; steps: StepLog[]; sample?: { to: string; subject?: string; body: string } };
export type Recon = { at: string; file: string; rows: ReconRow[] };
export type ReconRow = { date: string; desc: string; amount: number; status: "conciliado" | "fecha distinta" | "gasto bancario" | "sin identificar" | "pendiente en banco"; ledgerId?: string; note?: string };
export type Settings = { webhookUrl: string; studioEmail: string };
export type State = {
  seededOn: string; seq: number; staff: Staff[]; clients: Client[]; dues: Due[]; inbox: InboxDoc[]; docs: DocRow[];
  ledger: Ledger[]; tasks: Task[]; flows: Flow[]; runs: Run[]; recon: Recon | null; settings: Settings;
};

function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const startOfDay = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

export const STAFF: Staff[] = [
  { id: "s1", name: "Lucía Ríos", role: "Socia", initials: "LR" },
  { id: "s2", name: "Tomás Benítez", role: "Contador", initials: "TB" },
  { id: "s3", name: "Carla Medina", role: "Sueldos y cargas sociales", initials: "CM" },
  { id: "s4", name: "Joaquín Sosa", role: "Administración", initials: "JS" },
];

// Calendario SIMULADO: día base por obligación + corrimiento por terminación de CUIT.
export const OBLIGATIONS: Record<string, { base: number; label: string }> = {
  Sueldos: { base: 3, label: "Pago de sueldos" },
  "F.931": { base: 9, label: "Cargas sociales (F.931)" },
  Ganancias: { base: 13, label: "Anticipo de Ganancias" },
  IIBB: { base: 15, label: "Ingresos Brutos" },
  IVA: { base: 18, label: "IVA mensual" },
  Monotributo: { base: 20, label: "Cuota de Monotributo" },
};
export function dueDate(year: number, month: number, obligation: string, cuit: string) {
  const last = Number(cuit.slice(-1));
  const shift = obligation === "Monotributo" || obligation === "Sueldos" ? 0 : Math.floor(last / 2);
  const d = new Date(year, month, OBLIGATIONS[obligation].base + shift);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  return d;
}

const COMPANIES = [
  "Panificadora La Espiga SRL", "Transporte Los Aromos SA", "Ferretería El Tornillo SRL", "Clínica Veterinaria Patitas SRL", "Distribuidora Paraná Norte SA",
  "Estudio de Diseño Trama SRL", "Constructora Ribera SA", "Lavadero Industrial Blanco SRL", "Óptica Visión Clara SRL", "Taller Mecánico Bujía SRL",
  "Cervecería Artesanal Lúpulo SRL", "Agroinsumos Pampa SA", "Imprenta Tipos Móviles SRL", "Librería Papel y Tinta SRL",
];
const MONOS = [
  "Valentina Quiroga", "Martín Ledesma", "Sofía Albornoz", "Nicolás Ferreyra", "Camila Paz", "Ignacio Villalba", "Julieta Ponce",
  "Federico Aguirre", "Agustina Correa", "Bruno Maldonado", "Rocío Herrera", "Lautaro Giménez", "Milagros Ojeda", "Santiago Rey",
];
const ACTIVITIES = ["Diseño gráfico", "Kinesiología", "Desarrollo web", "Psicología", "Fotografía", "Arquitectura", "Clases particulares", "Electricidad", "Peluquería", "Nutrición", "Traducción", "Plomería", "Odontología", "Marketing"];
const CONTACTS = ["Gabriela", "Hernán", "Silvina", "Marcelo", "Paula", "Diego", "Verónica", "Raúl", "Andrea", "Pablo", "Mariela", "Gustavo", "Natalia", "Esteban"];

export function seed(): State {
  const r = mulberry32(31027);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const today = startOfDay();
  const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "").slice(0, 14);

  const clients: Client[] = [];
  COMPANIES.forEach((name, i) => {
    const contact = CONTACTS[i];
    clients.push({
      id: `c${i + 1}`, name, regime: "RI", cuit: cuitWithDv("30", 99100000 + Math.floor(r() * 899999), r), contact,
      email: i === 6 ? "" : `${slug(contact)}@${slug(name)}.example`, phone: `+54 9 341 ${String(4000000 + Math.floor(r() * 999999)).replace(/(\d{3})(\d{4})/, "$1-$2")}`,
      channel: r() < 0.65 ? "email" : "whatsapp", staffId: i % 3 === 0 ? "s1" : i % 3 === 1 ? "s2" : "s3", docsPending: Math.floor(r() * 4), since: iso(addDays(today, -200 - Math.floor(r() * 1500))),
      obligations: ["IVA", "Ganancias", "IIBB", ...(r() < 0.7 ? ["Sueldos", "F.931"] : [])],
    });
  });
  MONOS.forEach((name, i) => {
    clients.push({
      id: `c${COMPANIES.length + i + 1}`, name: `${name} · ${ACTIVITIES[i]}`, regime: "Mono", cuit: cuitWithDv(r() < 0.5 ? "20" : "27", 99100000 + Math.floor(r() * 899999), r), contact: name.split(" ")[0],
      email: `${slug(name)}@correo.example`, phone: `+54 9 341 ${String(5000000 + Math.floor(r() * 999999)).replace(/(\d{3})(\d{4})/, "$1-$2")}`,
      channel: r() < 0.4 ? "email" : "whatsapp", staffId: i % 2 === 0 ? "s2" : "s4", docsPending: r() < 0.6 ? 0 : 1 + Math.floor(r() * 2), since: iso(addDays(today, -60 - Math.floor(r() * 1200))),
      obligations: ["Monotributo", ...(r() < 0.5 ? ["IIBB"] : [])],
    });
  });

  // Vencimientos del mes actual y el siguiente
  const dues: Due[] = [];
  for (const offset of [0, 1]) {
    const y = today.getFullYear(), m = today.getMonth() + offset;
    for (const c of clients) for (const o of c.obligations) {
      const d = dueDate(y, m, o, c.cuit);
      dues.push({ id: `d${dues.length + 1}`, clientId: c.id, obligation: o, date: iso(d), done: d < today });
    }
  }

  // Comprobantes ya procesados este período
  const period = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  const docs: DocRow[] = [];
  for (let i = 0; i < 46; i++) {
    const c = pick(clients);
    const book = r() < 0.55 ? "Compras" : "Ventas";
    const d = addDays(today, -Math.floor(r() * today.getDate()));
    docs.push({
      id: `doc${i + 1}`, clientId: c.id, type: c.regime === "Mono" && book === "Ventas" ? "Factura C" : pick(["Factura A", "Factura A", "Factura B", "Nota de crédito A"]),
      number: `${String(1 + Math.floor(r() * 9)).padStart(5, "0")}-${String(Math.floor(r() * 99999)).padStart(8, "0")}`, date: iso(d), total: Math.round((15000 + r() * 1400000) / 10) * 10,
      book, vat: c.regime === "Mono" ? "—" : pick(["21 %", "21 %", "10,5 %"]), path: `Clientes/${c.name.split(" ·")[0]}/${period}/`, addedAt: addDays(d, 1).toISOString(),
    });
  }

  // Bandeja de entrada pendiente (lo que procesa el flujo "Recepción de comprobantes")
  const inbox: InboxDoc[] = [];
  const pendingFrom = clients.filter((c) => c.email).slice(0, 30);
  for (let i = 0; i < 9; i++) {
    const c = pendingFrom[(i * 7) % pendingFrom.length];
    const type = c.regime === "Mono" ? "Factura C" : pick(["Factura A", "Factura A", "Factura B"]);
    const num = `${String(1 + Math.floor(r() * 4)).padStart(5, "0")}-${String(Math.floor(r() * 99999)).padStart(8, "0")}`;
    inbox.push({
      id: `in${i + 1}`, from: c.email, subject: pick(["Facturas del mes", "Te paso comprobantes", "Compras de la semana", "Factura proveedor", "Adjunto factura"]),
      file: i === 4 ? "foto_ticket_borrosa.jpg" : `${type.replace(" ", "_")}_${num}.pdf`, receivedAt: addDays(today, -(i % 3)).toISOString().slice(0, 10) + `T${String(8 + i).padStart(2, "0")}:${String(Math.floor(r() * 59)).padStart(2, "0")}:00`,
      cuit: c.cuit, type, number: i === 7 ? docs.find((d) => d.clientId === c.id)?.number ?? num : num, date: iso(addDays(today, -Math.floor(r() * 10))),
      total: Math.round((20000 + r() * 900000) / 10) * 10, readable: i !== 4,
    });
  }
  // Duplicado intencional: mismo número que un comprobante ya cargado
  const dupBase = docs[3];
  const dupClient = clients.find((c) => c.id === dupBase.clientId)!;
  inbox[7] = { ...inbox[7], from: dupClient.email || inbox[7].from, cuit: dupClient.cuit, number: dupBase.number, type: dupBase.type, total: dupBase.total, file: `${dupBase.type.replace(/ /g, "_")}_${dupBase.number}.pdf` };

  // Libro de bancos de Distribuidora Paraná Norte (para la conciliación)
  const ledger: Ledger[] = [];
  const parties = ["Cobro Fact. A 0002-", "Pago proveedor Agroquímica Sur", "Cobro Fact. A 0002-", "Pago flete Transporte Los Aromos", "Cobro Fact. B 0002-", "Pago alquiler depósito", "Transferencia sueldos", "Pago AFIP VEP"];
  for (let i = 0; i < 28; i++) {
    const p = pick(parties);
    const inbound = p.startsWith("Cobro");
    ledger.push({ id: `lg${i + 1}`, date: iso(addDays(today, -30 + Math.floor(i * 1.05))), desc: inbound ? `${p}${String(1200 + i).padStart(8, "0")}` : p, amount: (inbound ? 1 : -1) * Math.round((80000 + r() * 2200000) / 100) * 100 });
  }

  const flows: Flow[] = [
    {
      id: "f1", name: "Aviso de vencimientos", ownerId: "s1", active: true, manualMinutes: 6,
      description: "Cada lunes busca los vencimientos de los próximos días, avisa a cada cliente por su canal preferido y crea una tarea si todavía falta documentación.",
      trigger: { kind: "schedule", label: "Todos los lunes a las 8:00" },
      steps: [
        { id: "f1s1", kind: "buscar_vencimientos", label: "Buscar vencimientos", enabled: true, config: { dias: "15" } },
        { id: "f1s2", kind: "enviar_email", label: "Email al cliente", enabled: true, config: { asunto: "Vencimientos de {{cliente}}", plantilla: "Hola {{contacto}}, te recordamos que se acercan: {{obligaciones}}. Si todavía no nos enviaste la documentación, respondé este correo con los comprobantes. Saludos, {{responsable}}." } },
        { id: "f1s3", kind: "enviar_whatsapp", label: "WhatsApp al cliente", enabled: true, config: { plantilla: "Hola {{contacto}} 👋 Te escribe {{responsable}} de Ríos & Asoc. Se acercan: {{obligaciones}}." } },
        { id: "f1s4", kind: "filtro", label: "¿Falta documentación?", enabled: true, config: { condicion: "docs_pendientes" } },
        { id: "f1s5", kind: "crear_tarea", label: "Tarea al responsable", enabled: true, config: { texto: "Reclamar documentación a {{cliente}} antes de {{fecha}}" } },
        { id: "f1s6", kind: "webhook", label: "Avisar a otro sistema", enabled: false, config: {} },
      ],
    },
    {
      id: "f2", name: "Recepción de comprobantes", ownerId: "s2", active: true, manualMinutes: 4,
      description: "Lee los adjuntos que llegan a comprobantes@, extrae los datos, identifica al cliente, descarta duplicados y carga cada comprobante en la carpeta y la planilla de IVA.",
      trigger: { kind: "email", label: "Cuando llega un correo a comprobantes@" },
      steps: [
        { id: "f2s1", kind: "leer_bandeja", label: "Leer adjuntos nuevos", enabled: true, config: {} },
        { id: "f2s2", kind: "extraer_datos", label: "Extraer datos del comprobante", enabled: true, config: {} },
        { id: "f2s3", kind: "identificar_cliente", label: "Identificar cliente", enabled: true, config: {} },
        { id: "f2s4", kind: "detectar_duplicado", label: "Descartar duplicados", enabled: true, config: {} },
        { id: "f2s5", kind: "clasificar", label: "Clasificar libro y alícuota", enabled: true, config: {} },
        { id: "f2s6", kind: "guardar_carpeta", label: "Guardar en carpeta del cliente", enabled: true, config: { ruta: "Clientes/{{cliente}}/{{periodo}}/" } },
        { id: "f2s7", kind: "cargar_planilla", label: "Cargar en planilla de IVA", enabled: true, config: {} },
      ],
    },
    {
      id: "f3", name: "Conciliación bancaria", ownerId: "s2", active: true, manualMinutes: 2,
      description: "Toma el extracto del banco en CSV, lo cruza contra el libro de bancos por importe y fecha, sugiere gastos bancarios y deja solo las diferencias para revisar.",
      trigger: { kind: "upload", label: "Al subir un extracto CSV" },
      steps: [
        { id: "f3s1", kind: "leer_extracto", label: "Leer extracto", enabled: true, config: {} },
        { id: "f3s2", kind: "conciliar", label: "Cruzar con libro de bancos", enabled: true, config: { tolerancia: "3" } },
        { id: "f3s3", kind: "crear_tarea", label: "Tarea por diferencias", enabled: true, config: { texto: "Revisar {{pendientes}} movimientos sin conciliar de {{cliente}}" } },
      ],
    },
    {
      id: "f4", name: "Alta de cliente nuevo", ownerId: "s4", active: true, manualMinutes: 35,
      description: "Cuando se completa el formulario de alta: valida el CUIT, crea la ficha y la carpeta, arma el checklist de documentación, asigna responsable y envía la bienvenida.",
      trigger: { kind: "form", label: "Al enviar el formulario de alta" },
      steps: [
        { id: "f4s1", kind: "validar_cuit", label: "Validar CUIT", enabled: true, config: {} },
        { id: "f4s2", kind: "crear_cliente", label: "Crear ficha y carpeta", enabled: true, config: {} },
        { id: "f4s3", kind: "asignar_responsable", label: "Asignar responsable", enabled: true, config: { regla: "menos_clientes" } },
        { id: "f4s4", kind: "checklist", label: "Checklist de documentación", enabled: true, config: {} },
        { id: "f4s5", kind: "enviar_email", label: "Email de bienvenida", enabled: true, config: { asunto: "Bienvenido/a a Ríos & Asoc.", plantilla: "Hola {{contacto}}, ya te dimos de alta. Tu responsable será {{responsable}}. Para empezar necesitamos: constancia de inscripción, clave fiscal delegada y últimas 3 DDJJ." } },
        { id: "f4s6", kind: "webhook", label: "Avisar a otro sistema", enabled: true, config: {} },
      ],
    },
  ];

  const tasks: Task[] = [
    { id: "t1", at: addDays(today, -2).toISOString(), staffId: "s2", clientId: "c5", text: "Reclamar documentación a Distribuidora Paraná Norte SA", done: false },
    { id: "t2", at: addDays(today, -1).toISOString(), staffId: "s3", clientId: "c3", text: "Revisar F.931 de Ferretería El Tornillo SRL", done: false },
    { id: "t3", at: addDays(today, -4).toISOString(), staffId: "s1", clientId: "c7", text: "Cargar email de contacto de Constructora Ribera SA", done: false },
  ];

  return {
    seededOn: new Date().toDateString(), seq: 100, staff: STAFF, clients, dues, inbox, docs, ledger, tasks, flows,
    runs: historicRuns(today, r, clients), recon: null, settings: { webhookUrl: "", studioEmail: "estudio@rios-asoc.example" },
  };
}

// Ejecuciones de los últimos 30 días (resumen; el detalle real lo genera el motor al ejecutar).
function historicRuns(today: Date, r: () => number, clients: Client[]): Run[] {
  const runs: Run[] = [];
  const mk = (flowId: string, at: Date, items: number, err: number, trigger: Run["trigger"], steps: [StepKind, string, string[]][]) => {
    const logs: StepLog[] = steps.map(([kind, label, lines], i) => ({ stepId: `${flowId}s${i + 1}`, label, kind, status: err && i === steps.length - 1 ? "warn" : "ok", ms: 80 + Math.floor(r() * 900), lines }));
    runs.push({ id: `r${runs.length + 1}`, flowId, at: at.toISOString(), ms: logs.reduce((s, l) => s + l.ms, 0), status: err ? (err >= items ? "error" : "partial") : "ok", trigger, items, okItems: items - err, errItems: err, steps: logs });
  };
  for (let d = 30; d >= 1; d--) {
    const day = addDays(today, -d);
    const wd = day.getDay();
    if (wd === 1) {
      const n = 14 + Math.floor(r() * 9);
      const at = new Date(day); at.setHours(8, 0, 4);
      mk("f1", at, n, r() < 0.5 ? 1 : 0, "programado", [
        ["buscar_vencimientos", "Buscar vencimientos", [`${n} clientes con vencimientos en los próximos 15 días`]],
        ["enviar_email", "Email al cliente", [`${Math.round(n * 0.55)} emails enviados`]],
        ["enviar_whatsapp", "WhatsApp al cliente", [`${n - Math.round(n * 0.55)} mensajes enviados`]],
        ["filtro", "¿Falta documentación?", [`${Math.round(n * 0.4)} de ${n} continúan`]],
        ["crear_tarea", "Tarea al responsable", [`${Math.round(n * 0.4)} tareas creadas`]],
      ]);
    }
    if (wd >= 1 && wd <= 5) {
      const n = 3 + Math.floor(r() * 11);
      const err = r() < 0.3 ? 1 : 0;
      const at = new Date(day); at.setHours(9 + Math.floor(r() * 8), Math.floor(r() * 59));
      mk("f2", at, n, err, "evento", [
        ["leer_bandeja", "Leer adjuntos nuevos", [`${n} adjuntos`]],
        ["extraer_datos", "Extraer datos del comprobante", [`${n - err} leídos${err ? ", 1 a revisión manual" : ""}`]],
        ["identificar_cliente", "Identificar cliente", [`${n - err} identificados`]],
        ["detectar_duplicado", "Descartar duplicados", ["0 duplicados"]],
        ["clasificar", "Clasificar libro y alícuota", [`${n - err} clasificados`]],
        ["guardar_carpeta", "Guardar en carpeta del cliente", [`${n - err} archivos guardados`]],
        ["cargar_planilla", "Cargar en planilla de IVA", [`${n - err} filas agregadas`]],
      ]);
    }
    if (wd === 3 || (wd === 5 && d > 14)) {
      const n = 40 + Math.floor(r() * 30);
      const at = new Date(day); at.setHours(11, 20);
      const p = 2 + Math.floor(r() * 4);
      mk("f3", at, n, 0, "manual", [
        ["leer_extracto", "Leer extracto", [`extracto_${iso(day)}.csv · ${n} movimientos`]],
        ["conciliar", "Cruzar con libro de bancos", [`${n - p} conciliados automáticamente`, `${p} para revisar`]],
        ["crear_tarea", "Tarea por diferencias", ["1 tarea creada"]],
      ]);
    }
    if (d === 22 || d === 9) {
      const c = clients[d === 22 ? 12 : 25];
      const at = new Date(day); at.setHours(16, 5);
      mk("f4", at, 1, 0, "evento", [
        ["validar_cuit", "Validar CUIT", [`${c.cuit} válido`]],
        ["crear_cliente", "Crear ficha y carpeta", [`Clientes/${c.name.split(" ·")[0]}/`]],
        ["asignar_responsable", "Asignar responsable", ["Asignado por menor carga"]],
        ["checklist", "Checklist de documentación", ["5 ítems creados"]],
        ["enviar_email", "Email de bienvenida", ["1 email enviado"]],
      ]);
    }
  }
  return runs.reverse();
}
