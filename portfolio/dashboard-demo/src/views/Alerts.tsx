import type { Dataset } from "../data/seed";
import { alerts, type Alert } from "../lib/metrics";
import { Card } from "../components/ui";

const STYLE: Record<Alert["level"], { label: string; cls: string }> = {
  alta: { label: "Atención", cls: "bg-bad/10 text-bad" },
  media: { label: "Revisar", cls: "bg-mustard/20 text-[#8A6417]" },
  positiva: { label: "Oportunidad", cls: "bg-good/10 text-good" },
};

export function AlertItem({ alert, compact }: { alert: Alert; compact?: boolean }) {
  const s = STYLE[alert.level];
  return (
    <article className="rounded-xl border border-line bg-cream/60 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${s.cls}`}>{s.label}</span>
        {alert.branch && <span className="text-xs text-muted">{alert.branch}</span>}
      </div>
      <h3 className="mt-2 font-semibold leading-snug">{alert.title}</h3>
      {!compact && <p className="mt-1 text-sm text-muted">{alert.detail}</p>}
      <p className="mt-2 text-sm"><span className="font-medium">Sugerencia: </span>{alert.action}</p>
    </article>
  );
}

export function Alerts({ ds, targetFoodCost }: { ds: Dataset; targetFoodCost: number }) {
  const list = alerts(ds, targetFoodCost);
  return (
    <div className="space-y-4">
      <Card title="Alertas automáticas" subtitle="Se recalculan cada día con reglas simples y explicables. Siempre sobre las últimas semanas, sin importar el filtro de fechas.">
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((a) => <AlertItem key={a.id} alert={a} />)}
        </div>
      </Card>
      <Card title="Cómo funcionan">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted">
          <li><b className="text-ink">Caída por día de semana:</b> compara el promedio de tickets de las últimas 4 semanas con las 8 anteriores, por sucursal y día. Avisa si cae más de 12%.</li>
          <li><b className="text-ink">Costo de mercadería:</b> últimos 30 días contra el objetivo definido en Ajustes.</li>
          <li><b className="text-ink">Platos en alza o en baja:</b> unidades de los últimos 30 días contra los 30 anteriores.</li>
          <li><b className="text-ink">Sucursal destacada:</b> la de mayor crecimiento en ventas del último mes.</li>
          <li>En un proyecto real estas alertas se envían por email o WhatsApp cada mañana.</li>
        </ul>
      </Card>
    </div>
  );
}
