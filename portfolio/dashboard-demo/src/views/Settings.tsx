import { BRANCHES } from "../data/seed";
import { arsCompact } from "../lib/metrics";
import type { Settings as S } from "../lib/settings";
import { Button, Card } from "../components/ui";

export function Settings({ settings, setSettings, reset }: { settings: S; setSettings: (s: S) => void; reset: () => void }) {
  return (
    <div className="space-y-4">
      <Card title="Objetivos" subtitle="Se guardan en este navegador. En un proyecto real los define cada gerente con su usuario.">
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium">Costo de mercadería objetivo</span>
            <div className="mt-2 flex items-center gap-3">
              <input type="range" min={25} max={40} step={0.5} value={settings.targetFoodCost * 100}
                onChange={(e) => setSettings({ ...settings, targetFoodCost: Number(e.target.value) / 100 })} className="w-full accent-[#1E3A2F]" />
              <span className="tabular w-16 text-right font-semibold">{(settings.targetFoodCost * 100).toFixed(1)} %</span>
            </div>
            <span className="mt-1 block text-xs text-muted">Si el último mes lo supera, aparece una alerta.</span>
          </label>
          <div>
            <span className="text-sm font-medium">Objetivo de ventas mensual por sucursal</span>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {BRANCHES.map((b) => (
                <label key={b.id} className="block text-sm">
                  <span className="text-muted">{b.name}</span>
                  <input type="number" min={0} step={1_000_000} value={settings.monthlyGoal[b.id]}
                    onChange={(e) => setSettings({ ...settings, monthlyGoal: { ...settings.monthlyGoal, [b.id]: Number(e.target.value) } })}
                    className="tabular mt-1 w-full rounded-lg border border-line bg-cream/50 px-2.5 py-2" aria-describedby={`goal-${b.id}`} />
                  <span id={`goal-${b.id}`} className="text-xs text-muted">{arsCompact(settings.monthlyGoal[b.id])}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-5 border-t border-line pt-4"><Button onClick={reset}>Restaurar valores de ejemplo</Button></div>
      </Card>
      <Card title="De dónde salen los datos">
        <div className="space-y-2 text-sm text-muted">
          <p>En este demo los datos se generan en tu navegador: dos años de ventas ficticias de 4 sucursales, 29 productos y 14 franjas horarias. Incluyen historias para que el análisis tenga algo que encontrar (una sucursal con un día flojo, un plato que crece, un aumento de costos).</p>
          <p>En un proyecto real el tablero se conecta al sistema de punto de venta que ya use el negocio (por API o exportaciones), a la facturación electrónica o a sus planillas, y se actualiza solo cada noche.</p>
        </div>
      </Card>
    </div>
  );
}
