"use client";

export function QtyStepper({ value, max, onChange, label, size = "md" }: { value: number; max: number; onChange: (n: number) => void; label: string; size?: "sm" | "md" }) {
  const h = size === "sm" ? "h-8" : "h-11";
  const w = size === "sm" ? "w-8" : "w-10";
  return (
    <div className={`inline-flex ${h} items-center rounded-full border border-line bg-white`} role="group" aria-label={`Cantidad de ${label}`}>
      <button type="button" className={`${h} ${w} rounded-full text-lg leading-none hover:bg-paper-2 disabled:opacity-30`} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Restar uno">
        −
      </button>
      <span className="min-w-6 text-center text-sm font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={`${h} ${w} rounded-full text-lg leading-none hover:bg-paper-2 disabled:opacity-30`} onClick={() => onChange(value + 1)} disabled={value >= Math.min(10, max)} aria-label="Sumar uno">
        +
      </button>
    </div>
  );
}
