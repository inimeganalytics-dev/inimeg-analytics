import { formatPrice } from "@/lib/format";

/** Gráfico de barras SVG (ventas por día), sin librerías. */
export function SalesChart({ series }: { series: { day: string; revenue: number; count: number }[] }) {
  const W = 720, H = 220, pad = { t: 16, r: 8, b: 26, l: 56 };
  const max = Math.max(1, ...series.map((s) => s.revenue));
  const nice = Math.ceil(max / 50000) * 50000;
  const bw = (W - pad.l - pad.r) / series.length;
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / nice);
  const ticks = [0, 0.5, 1].map((f) => Math.round(nice * f));
  const fmtDay = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Ventas por día de los últimos 30 días">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#d6cfbf" strokeDasharray={t ? "3 4" : undefined} />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="10" fill="#85837b" fontFamily="var(--font-jetbrains)">{t >= 1000 ? `${Math.round(t / 1000)}k` : t}</text>
          </g>
        ))}
        {series.map((s, i) => {
          const h = (H - pad.t - pad.b) * (s.revenue / nice);
          return (
            <g key={s.day}>
              <rect x={pad.l + i * bw + bw * 0.18} y={y(s.revenue)} width={bw * 0.64} height={Math.max(0, h)} rx={2} fill={i === series.length - 1 ? "#1c1c1a" : "#2b48d6"} opacity={s.revenue ? 1 : 0}>
                <title>{`${fmtDay(s.day)}: ${formatPrice(s.revenue)} · ${s.count} pedidos`}</title>
              </rect>
              {i % 5 === 0 || i === series.length - 1 ? (
                <text x={pad.l + i * bw + bw / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#85837b" fontFamily="var(--font-jetbrains)">{fmtDay(s.day)}</text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">
        {series.filter((s) => s.revenue).map((s) => `${fmtDay(s.day)}: ${formatPrice(s.revenue)}`).join("; ")}
      </figcaption>
    </figure>
  );
}
