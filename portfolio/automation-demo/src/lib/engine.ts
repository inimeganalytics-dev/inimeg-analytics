// Motor de ejecución de flujos. Recorre los pasos en orden y deja un registro por paso.
// Los envíos de email/WhatsApp son simulados; la conciliación, la validación de CUIT y el webhook son reales.
import { OBLIGATIONS, addDays, iso, startOfDay, type Client, type DocRow, type Flow, type Recon, type Run, type State, type Step, type StepLog, type Task } from "../data/seed";
import { validCuit, formatCuit } from "./cuit";
import { reconcile, type BankRow } from "./recon";

export type NewClient = { name: string; cuit: string; regime: Client["regime"]; contact: string; email: string; phone: string; channel: Client["channel"] };
export type RunInput = { trigger: Run["trigger"]; bank?: { file: string; rows: BankRow[]; errors: string[] }; newClient?: NewClient };
export type Effects = { tasks: Task[]; docs: DocRow[]; clearInbox: string[]; newClient?: Client; recon?: Recon };
type Item = { key: string; label: string; client?: Client; vars: Record<string, string>; error?: string; data?: Record<string, string | number> };

export const STEP_INFO: Record<Step["kind"], { icon: string; group: "Datos" | "Lógica" | "Acción" | "Integración"; help: string; addable?: boolean }> = {
  buscar_vencimientos: { icon: "📅", group: "Datos", help: "Toma del calendario los vencimientos de los próximos días y los agrupa por cliente." },
  leer_bandeja: { icon: "📥", group: "Datos", help: "Lee los adjuntos nuevos del buzón de comprobantes." },
  extraer_datos: { icon: "🔎", group: "Datos", help: "Extrae CUIT, tipo, número, fecha y total. En producción: lectura del QR fiscal y OCR." },
  identificar_cliente: { icon: "🪪", group: "Lógica", help: "Busca al cliente por CUIT del comprobante o por el remitente." },
  detectar_duplicado: { icon: "♻️", group: "Lógica", help: "Descarta comprobantes que ya están cargados (mismo cliente y número)." },
  clasificar: { icon: "🏷️", group: "Lógica", help: "Decide libro (compras o ventas) y alícuota de IVA." },
  guardar_carpeta: { icon: "🗂️", group: "Acción", help: "Guarda el archivo en la carpeta del cliente y período.", addable: true },
  cargar_planilla: { icon: "📊", group: "Acción", help: "Agrega una fila por comprobante a la planilla de IVA del período." },
  filtro: { icon: "⑂", group: "Lógica", help: "Solo continúan los casos que cumplen la condición.", addable: true },
  enviar_email: { icon: "✉️", group: "Acción", help: "Envía un email con plantilla. Si el flujo también tiene WhatsApp, respeta el canal preferido del cliente.", addable: true },
  enviar_whatsapp: { icon: "💬", group: "Acción", help: "Envía un WhatsApp con plantilla (en producción: WhatsApp Business API).", addable: true },
  crear_tarea: { icon: "✅", group: "Acción", help: "Crea una tarea para el responsable del cliente.", addable: true },
  webhook: { icon: "🔗", group: "Integración", help: "Envía un POST con el resumen de la ejecución a la URL configurada en Integraciones. Este paso es real.", addable: true },
  leer_extracto: { icon: "🏦", group: "Datos", help: "Lee el extracto CSV del banco (fecha, descripción, importe)." },
  conciliar: { icon: "⚖️", group: "Lógica", help: "Cruza cada movimiento con el libro de bancos por importe y fecha dentro de la tolerancia." },
  validar_cuit: { icon: "🧮", group: "Lógica", help: "Verifica formato y dígito verificador del CUIT." },
  crear_cliente: { icon: "➕", group: "Acción", help: "Crea la ficha del cliente y su carpeta." },
  asignar_responsable: { icon: "👤", group: "Lógica", help: "Asigna al integrante del equipo con menos clientes." },
  checklist: { icon: "📋", group: "Acción", help: "Crea el checklist de documentación inicial." },
};
export const FILTERS: Record<string, { label: string; test: (i: Item) => boolean }> = {
  docs_pendientes: { label: "Tiene documentación pendiente", test: (i) => (i.client?.docsPending ?? 0) > 0 },
  canal_email: { label: "Prefiere email", test: (i) => i.client?.channel === "email" },
  canal_whatsapp: { label: "Prefiere WhatsApp", test: (i) => i.client?.channel === "whatsapp" },
  ri: { label: "Es Responsable Inscripto", test: (i) => i.client?.regime === "RI" },
  mono: { label: "Es Monotributista", test: (i) => i.client?.regime === "Mono" },
  monto_alto: { label: "Total mayor a $ 500.000", test: (i) => Number(i.data?.total ?? 0) > 500000 },
};
export const VARS = ["cliente", "contacto", "responsable", "obligaciones", "fecha", "periodo", "comprobante", "total", "pendientes"];

export const money = (n: number) => n.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
export const render = (t: string, v: Record<string, string>) => t.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k: string) => v[k] ?? "");
const dm = (s: string) => new Date(s + "T12:00:00").toLocaleDateString("es-AR", { day: "numeric", month: "numeric" });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const MAX_LINES = 8;
const cap = (lines: string[]) => (lines.length > MAX_LINES ? [...lines.slice(0, MAX_LINES), `… y ${lines.length - MAX_LINES} más`] : lines);

export async function runFlow(flow: Flow, state: State, input: RunInput, onStep?: (i: number, log: StepLog | null) => void, delay = 0): Promise<{ run: Run; effects: Effects }> {
  const started = Date.now();
  const today = startOfDay();
  const period = iso(today).slice(0, 7);
  const staffName = (id: string) => state.staff.find((s) => s.id === id)?.name ?? "";
  const effects: Effects = { tasks: [], docs: [], clearInbox: [] };
  const logs: StepLog[] = [];
  let items: Item[] = [];
  const all: Item[] = [];
  let fatal = false;
  let sample: Run["sample"];
  const hasEnabled = (k: Step["kind"]) => flow.steps.some((s) => s.enabled && s.kind === k);
  const baseVars = (c: Client): Record<string, string> => ({ cliente: c.name.split(" ·")[0], contacto: c.contact, responsable: staffName(c.staffId), periodo: period });
  const runId = `r${Date.now().toString(36)}`;

  for (const [idx, step] of flow.steps.entries()) {
    onStep?.(idx, null);
    if (delay) await wait(delay);
    const t0 = performance.now();
    const log: StepLog = { stepId: step.id, label: step.label, kind: step.kind, status: "ok", ms: 0, lines: [] };
    const L = (s: string) => log.lines.push(s);
    const alive = () => items.filter((i) => !i.error || step.kind === "webhook");
    const needsItems = !["buscar_vencimientos", "leer_bandeja", "leer_extracto", "validar_cuit", "webhook"].includes(step.kind);

    if (!step.enabled) { log.status = "skipped"; L("Paso desactivado"); }
    else if (fatal) { log.status = "skipped"; L("No se ejecuta: un paso anterior falló"); }
    else if (needsItems && alive().length === 0 && step.kind !== "conciliar" && step.kind !== "crear_cliente") { log.status = "skipped"; L("Sin casos para procesar"); }
    else {
      switch (step.kind) {
        case "buscar_vencimientos": {
          const days = Math.max(1, Number(step.config.dias) || 7);
          const until = iso(addDays(today, days));
          const due = state.dues.filter((d) => !d.done && d.date >= iso(today) && d.date <= until);
          const by = new Map<string, typeof due>();
          due.forEach((d) => by.set(d.clientId, [...(by.get(d.clientId) ?? []), d]));
          items = [...by.entries()].map(([cid, ds]) => {
            const c = state.clients.find((x) => x.id === cid)!;
            ds.sort((a, b) => a.date.localeCompare(b.date));
            return { key: cid, label: c.name, client: c, vars: { ...baseVars(c), obligaciones: ds.map((d) => `${OBLIGATIONS[d.obligation].label} (${dm(d.date)})`).join(", "), fecha: dm(ds[0].date) } };
          });
          all.push(...items);
          L(`${due.length} vencimientos entre hoy y el ${dm(until)} → ${items.length} clientes`);
          items.slice(0, MAX_LINES).forEach((i) => L(`${i.vars.cliente}: ${i.vars.obligaciones}`));
          if (items.length > MAX_LINES) L(`… y ${items.length - MAX_LINES} más`);
          break;
        }
        case "enviar_email":
        case "enviar_whatsapp": {
          const isMail = step.kind === "enviar_email";
          const other = hasEnabled(isMail ? "enviar_whatsapp" : "enviar_email");
          const targets = alive().filter((i) => !other || i.client?.channel === (isMail ? "email" : "whatsapp"));
          const lines: string[] = []; let sent = 0;
          for (const i of targets) {
            const to = isMail ? i.client?.email : i.client?.phone;
            if (!to) { i.error = `Sin ${isMail ? "email" : "teléfono"} cargado`; lines.push(`✕ ${i.vars.cliente}: ${i.error}`); continue; }
            const body = render(step.config.plantilla ?? "", i.vars);
            if (!sample) sample = { to, subject: isMail ? render(step.config.asunto ?? "", i.vars) : undefined, body };
            lines.push(`→ ${to}${isMail ? ` · “${render(step.config.asunto ?? "", i.vars)}”` : ""}`); sent++;
          }
          L(`${sent} ${isMail ? (sent === 1 ? "email enviado" : "emails enviados") : sent === 1 ? "mensaje enviado" : "mensajes enviados"}${other ? ` (clientes que prefieren ${isMail ? "email" : "WhatsApp"})` : ""}`);
          log.lines.push(...cap(lines));
          if (sent < targets.length) log.status = sent ? "warn" : "error";
          break;
        }
        case "filtro": {
          const f = FILTERS[step.config.condicion] ?? FILTERS.docs_pendientes;
          const before = alive().length;
          items = items.filter((i) => i.error || f.test(i));
          L(`Condición: ${f.label}`);
          L(`${alive().length} de ${before} continúan`);
          break;
        }
        case "crear_tarea": {
          const targets = flow.id === "f3" ? alive().slice(0, 1) : alive();
          for (const i of targets) {
            const text = render(step.config.texto || "Revisar {{cliente}}", i.vars);
            effects.tasks.push({ id: `t${runId}${effects.tasks.length}`, at: new Date().toISOString(), staffId: i.client?.staffId ?? flow.ownerId, clientId: i.client?.id, text, done: false, runId });
          }
          L(`${targets.length} ${targets.length === 1 ? "tarea creada" : "tareas creadas"}`);
          log.lines.push(...cap(effects.tasks.slice(-targets.length).map((t) => `${staffName(t.staffId)}: ${t.text}`)));
          break;
        }
        case "webhook": {
          const url = state.settings.webhookUrl.trim();
          if (!url) { log.status = "skipped"; L("Sin URL configurada. Cargala en Integraciones para probar un envío real."); break; }
          const payload = { origen: "Ríos & Asoc. (demo INIMEG ANALYTICS)", flujo: flow.name, ejecucion: runId, fecha: new Date().toISOString(), casos: all.length, con_error: all.filter((i) => i.error).length, detalle: all.slice(0, 20).map((i) => ({ caso: i.vars.cliente ?? i.label, error: i.error ?? null })) };
          const res = await postWebhook(url, payload);
          log.status = res.ok ? "ok" : "error";
          L(res.ok ? `POST ${url} → ${res.detail}` : `POST ${url} falló: ${res.detail}`);
          L(`Cuerpo: ${JSON.stringify(payload).slice(0, 140)}…`);
          break;
        }
        case "leer_bandeja": {
          items = state.inbox.map((d) => ({ key: d.id, label: d.file, vars: { comprobante: d.file, periodo: period }, data: { ...d, readable: d.readable ? 1 : 0 } }));
          all.push(...items);
          L(`${items.length} adjuntos sin procesar`);
          log.lines.push(...cap(state.inbox.map((d) => `${d.file} · de ${d.from}`)));
          if (!items.length) L("Bandeja vacía");
          break;
        }
        case "extraer_datos": {
          const lines: string[] = [];
          for (const i of alive()) {
            const d = i.data!;
            if (!d.readable) { i.error = "No se pudo leer el archivo: queda en la bandeja para revisión manual"; lines.push(`✕ ${i.label}: imagen ilegible`); continue; }
            i.vars.comprobante = `${d.type} ${d.number}`; i.vars.total = money(Number(d.total));
            lines.push(`${d.type} ${d.number} · CUIT ${d.cuit} · ${money(Number(d.total))} · ${dm(String(d.date))}`);
          }
          log.lines.push(...cap(lines));
          if (lines.some((l) => l.startsWith("✕"))) log.status = "warn";
          break;
        }
        case "identificar_cliente": {
          const lines: string[] = [];
          for (const i of alive()) {
            const c = state.clients.find((x) => x.cuit === i.data?.cuit) ?? state.clients.find((x) => x.email && x.email === i.data?.from);
            if (!c) { i.error = "Cliente no identificado"; lines.push(`✕ ${i.label}: CUIT sin cliente`); continue; }
            i.client = c; Object.assign(i.vars, baseVars(c));
            lines.push(`${i.vars.comprobante} → ${c.name}`);
          }
          log.lines.push(...cap(lines));
          break;
        }
        case "detectar_duplicado": {
          const dups = alive().filter((i) => state.docs.some((d) => d.clientId === i.client?.id && d.number === i.data?.number));
          dups.forEach((i) => effects.clearInbox.push(i.key));
          items = items.filter((i) => !dups.includes(i));
          L(dups.length ? `${dups.length} duplicado${dups.length > 1 ? "s" : ""} descartado${dups.length > 1 ? "s" : ""}` : "Sin duplicados");
          dups.forEach((i) => L(`♻ ${i.vars.comprobante} de ${i.vars.cliente} ya estaba cargado`));
          if (dups.length) log.status = "warn";
          break;
        }
        case "clasificar": {
          for (const i of alive()) {
            const t = String(i.data?.type);
            i.data!.book = t === "Factura C" && i.client?.regime === "Mono" ? "Ventas" : "Compras";
            i.data!.vat = t.endsWith("A") ? "21 %" : t.endsWith("B") ? "IVA incluido" : "—";
          }
          L(`${alive().filter((i) => i.data?.book === "Compras").length} a Libro de Compras, ${alive().filter((i) => i.data?.book === "Ventas").length} a Libro de Ventas`);
          break;
        }
        case "guardar_carpeta": {
          for (const i of alive()) i.vars.ruta = render(step.config.ruta || "Clientes/{{cliente}}/{{periodo}}/", i.vars);
          log.lines.push(...cap(alive().map((i) => `${i.vars.ruta}${i.label}`)));
          break;
        }
        case "cargar_planilla": {
          for (const i of alive()) {
            const d = i.data!;
            effects.docs.push({ id: `doc${runId}${effects.docs.length}`, clientId: i.client!.id, type: String(d.type), number: String(d.number), date: String(d.date), total: Number(d.total), book: d.book === "Ventas" ? "Ventas" : "Compras", vat: String(d.vat ?? "—"), path: i.vars.ruta ?? `Clientes/${i.vars.cliente}/${period}/`, addedAt: new Date().toISOString() });
            effects.clearInbox.push(i.key);
          }
          L(`${alive().length} filas agregadas a “IVA ${period}”`);
          break;
        }
        case "leer_extracto": {
          if (!input.bank) { log.status = "error"; fatal = true; L("Este flujo se dispara al subir un extracto. Usá la pantalla Conciliación."); break; }
          L(`${input.bank.file} · ${input.bank.rows.length} movimientos leídos`);
          input.bank.errors.slice(0, 4).forEach((e) => L(`⚠ ${e}`));
          if (input.bank.errors.length) log.status = "warn";
          if (!input.bank.rows.length) { log.status = "error"; fatal = true; }
          break;
        }
        case "conciliar": {
          if (!input.bank?.rows.length) { log.status = "skipped"; L("Sin movimientos"); break; }
          const tol = Math.max(0, Number(step.config.tolerancia) || 0);
          const rows = reconcile(input.bank.rows, state.ledger, tol);
          effects.recon = { at: new Date().toISOString(), file: input.bank.file, rows };
          const count = (s: string) => rows.filter((r) => r.status === s).length;
          const pend = count("sin identificar") + count("pendiente en banco");
          L(`Tolerancia de fecha: ${tol} días`);
          L(`${count("conciliado")} conciliados · ${count("fecha distinta")} con fecha distinta · ${count("gasto bancario")} gastos bancarios sugeridos`);
          L(`${pend} para revisar (${count("sin identificar")} sin identificar en el banco, ${count("pendiente en banco")} pendientes en el libro)`);
          const c = state.clients.find((x) => x.id === "c5")!;
          items = pend ? [{ key: "recon", label: input.bank.file, client: c, vars: { ...baseVars(c), pendientes: String(pend) } }] : [];
          all.push({ key: "recon-all", label: input.bank.file, vars: { cliente: c.name } });
          if (pend) log.status = "warn";
          break;
        }
        case "validar_cuit": {
          const n = input.newClient;
          if (!n) { log.status = "error"; fatal = true; L("Este flujo se dispara desde el formulario de alta (Clientes → Nuevo cliente)."); break; }
          if (!validCuit(n.cuit)) { log.status = "error"; fatal = true; L(`✕ ${n.cuit}: dígito verificador incorrecto`); break; }
          if (state.clients.some((c) => c.cuit === formatCuit(n.cuit))) { log.status = "error"; fatal = true; L(`✕ ${formatCuit(n.cuit)} ya es cliente del estudio`); break; }
          L(`${formatCuit(n.cuit)} válido (dígito verificador correcto)`);
          break;
        }
        case "crear_cliente": {
          const n = input.newClient!;
          const c: Client = { id: `c${runId}`, name: n.name, regime: n.regime, cuit: formatCuit(n.cuit), contact: n.contact, email: n.email, phone: n.phone, channel: n.channel, staffId: flow.ownerId, docsPending: 3, since: iso(today), obligations: n.regime === "RI" ? ["IVA", "Ganancias", "IIBB"] : ["Monotributo"] };
          effects.newClient = c;
          items = [{ key: c.id, label: c.name, client: c, vars: baseVars(c) }];
          all.push(...items);
          L(`Ficha creada: ${c.name} (${c.regime === "RI" ? "Responsable Inscripto" : "Monotributo"})`);
          L(`Carpeta: Clientes/${c.name}/`);
          L(`Obligaciones: ${c.obligations.join(", ")}`);
          break;
        }
        case "asignar_responsable": {
          const load = state.staff.filter((s) => s.id === "s2" || s.id === "s4").map((s) => ({ s, n: state.clients.filter((c) => c.staffId === s.id).length })).sort((a, b) => a.n - b.n);
          for (const i of alive()) { i.client!.staffId = load[0].s.id; i.vars.responsable = load[0].s.name; }
          L(`${load[0].s.name} (${load[0].n} clientes, la menor carga del equipo)`);
          break;
        }
        case "checklist": {
          const list = ["Constancia de inscripción", "Clave fiscal delegada al estudio", "Últimas 3 declaraciones juradas", "Estatuto o contrato social", "Datos bancarios"];
          for (const i of alive()) effects.tasks.push({ id: `t${runId}c`, at: new Date().toISOString(), staffId: i.client!.staffId, clientId: i.client!.id, text: `Checklist de alta de ${i.vars.cliente}: ${list.length} documentos`, done: false, runId });
          list.forEach((x) => L(`☐ ${x}`));
          break;
        }
      }
    }
    log.ms = Math.round(performance.now() - t0) + (log.status === "skipped" ? 0 : 40 + log.lines.length * 25);
    logs.push(log);
    onStep?.(idx, log);
  }
  const err = all.filter((i) => i.error).length;
  const status: Run["status"] = fatal ? "error" : err ? (err >= all.length ? "error" : "partial") : logs.some((l) => l.status === "error") ? "partial" : "ok";
  return {
    effects,
    run: { id: runId, flowId: flow.id, at: new Date(started).toISOString(), ms: Math.max(Date.now() - started - delay * flow.steps.length, logs.reduce((s, l) => s + l.ms, 0)), status, trigger: input.trigger, items: all.length, okItems: all.length - err, errItems: err, steps: logs, sample },
  };
}

export async function postWebhook(url: string, payload: unknown): Promise<{ ok: boolean; detail: string }> {
  try { new URL(url); } catch { return { ok: false, detail: "URL inválida" }; }
  if (!/^https:\/\//.test(url)) return { ok: false, detail: "La URL debe empezar con https://" };
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), 8000);
  try {
    // text/plain evita el preflight CORS, así funciona con webhook.site, n8n, Make o Zapier.
    const res = await fetch(url, { method: "POST", body: JSON.stringify(payload), headers: { "Content-Type": "text/plain;charset=UTF-8" }, signal: ctrl.signal, mode: "no-cors" });
    return { ok: true, detail: res.type === "opaque" ? "enviado (el servidor no expone la respuesta por CORS)" : `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, detail: (e as Error).name === "AbortError" ? "tiempo de espera agotado" : "no se pudo conectar" };
  } finally { clearTimeout(to); }
}
