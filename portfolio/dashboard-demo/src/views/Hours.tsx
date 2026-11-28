import { HOURS, type Dataset } from "../data/seed";
import { heatmap, num, type Filter } from "../lib/metrics";
import { Card } from "../components/ui";

const DAY_NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const ORDER = [1, 2, 3, 4, 5, 6, 0];

export function Hours({ ds, filter }: { ds: Dataset; filter: Filter }) {
  const grid = heatmap(ds, filter);
  const max = Math.max(...grid.flat());
  // Personal sugerido: 1 mozo cada 9 tickets por hora, mínimo 2
  const n = filter.branches.length;
  const staff = (t: number) => Math.max(2, Math.ceil(t / n / 9));
  const peak = ORDER.flatMap((d) => grid[d].map((v, h) => ({ d, h, v }))).sort((a, b) => b.v - a.v)[0];
  const quiet = ORDER.flatMap((d) => grid[d].map((v, h) => ({ d, h, v }))).filter((x) => x.h >= 1 && x.h <= 12).sort((a, b) => a.v - b.v)[0];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Card><p className="text-xs font-medium tracking-wide text-muted uppercase">Hora pico</p><p className="mt-2 font-display text-2xl font-semibold">{DAY_NAMES[peak.d]} {HOURS[peak.h] % 24}:00</p><p className="text-sm text-muted">{num(peak.v)} tickets promedio en esa hora ({n === 1 ? "1 local" : `${n} locales`})</p></Card>
        <Card><p className="text-xs font-medium tracking-wide text-muted uppercase">Franja más tranquila</p><p className="mt-2 font-display text-2xl font-semibold">{DAY_NAMES[quiet.d]} {HOURS[quiet.h] % 24}:00</p><p className="text-sm text-muted">Buena franja para un happy hour o menú ejecutivo</p></Card>
        <Card><p className="text-xs font-medium tracking-wide text-muted uppercase">Mozos por local en el pico</p><p className="mt-2 font-display text-2xl font-semibold">{staff(peak.v)} por local</p><p className="text-sm text-muted">Regla: 1 mozo cada 9 tickets por hora y local</p></Card>
      </div>

      <Card title="Tickets promedio por día y hora" subtitle="Cuanto más oscuro, más movimiento. Pasá el cursor o tocá una celda para ver el valor.">
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[640px] border-separate border-spacing-1 text-xs" role="grid">
            <thead>
              <tr>
                <th className="w-20" />
                {HOURS.map((h) => <th key={h} className="tabular font-medium text-muted">{h % 24}h</th>)}
              </tr>
            </thead>
            <tbody>
              {ORDER.map((d) => (
                <tr key={d}>
                  <th className="pr-2 text-left font-medium">{DAY_NAMES[d].slice(0, 3)}</th>
                  {grid[d].map((v, h) => {
                    const t = v / (max || 1);
                    return (
                      <td key={h} title={`${DAY_NAMES[d]} ${HOURS[h] % 24}:00 · ${num(v)} tickets · ${staff(v)} mozos por local`} className="tabular h-9 rounded-md text-center"
                        style={{ background: `rgba(30,58,47,${0.06 + t * 0.94})`, color: t > 0.5 ? "#F6F1E7" : "#1A1A17" }}>
                        {num(v)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
