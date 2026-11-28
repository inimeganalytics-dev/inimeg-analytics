import { useEffect, useRef, type ReactNode } from "react";
export function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); prev?.focus(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 bg-ink/35" aria-label="Cerrar" onClick={onClose} />
      <div ref={ref} tabIndex={-1} className="anim-in relative h-full w-full max-w-lg overflow-y-auto bg-white p-5 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3"><h2 className="text-lg font-semibold">{title}</h2><button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-sand" aria-label="Cerrar">✕</button></div>
        {children}
      </div>
    </div>
  );
}
