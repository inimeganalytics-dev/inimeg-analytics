import { SITE } from "@/lib/site";

// Franja fija en todas las páginas (alto fijo h-7: el header se ubica en top-7).
export function DemoRibbon() {
  return (
    <div className="sticky top-0 z-50 flex h-7 items-center bg-ink text-paper/85">
      <p className="mx-auto flex max-w-7xl items-center justify-center gap-2 truncate px-4 text-center text-[11px] sm:text-xs">
        <span aria-hidden className="hidden h-1.5 w-1.5 shrink-0 rounded-full bg-plan sm:inline-block" />
        <span className="truncate">
          <span className="sm:hidden">Demo de </span>
          <span className="hidden sm:inline">Proyecto demostrativo de </span>
          <a href={SITE.studioUrl} className="font-semibold text-paper underline-offset-2 hover:underline">
            INIMEG ANALYTICS
          </a>
          <span> · Empresa y contenido ficticios</span>
          <span className="hidden md:inline"> · Pagos de prueba, sin dinero real</span>
        </span>
      </p>
    </div>
  );
}
