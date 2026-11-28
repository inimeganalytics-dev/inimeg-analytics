export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  // Isotipo: una "planta" de escritorio vista desde arriba (superficie + mat + objeto).
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect x="1.5" y="1.5" width="29" height="29" rx="7" fill="currentColor" />
      <rect x="6" y="15" width="20" height="10" rx="2.5" fill="var(--color-paper)" />
      <rect x="19" y="7" width="7" height="5" rx="1.5" fill="var(--color-plan)" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark />
      <span className="text-[1.35rem] font-semibold tracking-[-0.04em]">
        plano<span className="text-plan">.</span>
      </span>
    </span>
  );
}
