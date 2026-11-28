// Isotipo "Signal Path" en línea para controlar color con currentColor.
export function Isotype({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="7" height="32" fill="currentColor" />
      <polygon points="11,32 18,32 31,0 24,0" fill="currentColor" />
      <rect x="25" y="25" width="7" height="7" fill="var(--color-signal)" />
    </svg>
  );
}

export function Logo({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  // tone="light": para fondos claros (tinta grafito) · tone="dark": para fondos oscuros
  return (
    <span className={`inline-flex items-center gap-3 ${tone === "light" ? "text-ink" : "text-paper"} ${className}`}>
      <Isotype size={26} />
      <span className="flex items-baseline gap-2 leading-none">
        <span className="text-[1.05rem] font-semibold tracking-[0.02em]">INIMEG</span>
        <span className={`hidden min-[360px]:inline font-mono text-[0.72rem] font-medium tracking-[0.16em] ${tone === "light" ? "text-mute-600" : "text-mute-300"}`}>
          ANALYTICS
        </span>
      </span>
    </span>
  );
}
