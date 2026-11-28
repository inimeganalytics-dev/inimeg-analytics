// Marca ficticia Halden: isotipo "dintel" (dos pilares y una viga desplazada)
// + logotipo tipográfico espaciado.
export function HaldenMark({ className = "h-7 w-7", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden={title ? undefined : true} role={title ? "img" : undefined}>
      {title && <title>{title}</title>}
      <rect x="5" y="4" width="5" height="24" fill="currentColor" />
      <rect x="22" y="4" width="5" height="24" fill="currentColor" />
      <rect x="5" y="11" width="22" height="4" fill="currentColor" />
      <rect x="10" y="15" width="12" height="13" fill="var(--oxide)" opacity="0.9" />
    </svg>
  );
}

export function HaldenLogo({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-3 ${light ? "text-paper" : "text-ink"} ${className}`}>
      <HaldenMark />
      <span className="flex flex-col leading-none">
        <span className="text-[1.05rem] font-semibold tracking-[0.32em]">HALDEN</span>
        <span className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.2em] opacity-60">Arquitectura · Ingeniería</span>
      </span>
    </span>
  );
}
