import { site } from "@/content/site";

export function DemoRibbon() {
  return (
    <div
      role="note"
      aria-label="Aviso de proyecto demostrativo"
      className="fixed inset-x-0 top-0 z-50 flex h-[var(--ribbon-h)] items-center justify-center gap-2 bg-ink px-4 text-center font-mono text-[0.66rem] uppercase tracking-[0.12em] text-paper/80 sm:text-[0.7rem]"
    >
      <span className="hidden h-1.5 w-1.5 rounded-full bg-oxide sm:inline-block" aria-hidden />
      <span className="truncate">
        <span className="sm:hidden">Demo ficticia · INIMEG ANALYTICS</span>
        <span className="hidden sm:inline">Proyecto demostrativo de INIMEG ANALYTICS · Empresa y contenido ficticios</span>
      </span>
      <a href={site.studioUrl} className="shrink-0 text-paper underline decoration-oxide underline-offset-4 hover:text-oxide-soft">
        Ver estudio
      </a>
    </div>
  );
}
