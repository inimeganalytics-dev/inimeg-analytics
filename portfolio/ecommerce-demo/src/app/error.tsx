"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="contenido" className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <p className="label-mono">Algo salió mal</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">No pudimos cargar esta página.</h1>
      <p className="mt-3 text-ink-2">Puede ser un problema momentáneo. Probá de nuevo en unos segundos.</p>
      <div className="mt-6 flex gap-3">
        <button onClick={reset} className="btn btn-primary">Reintentar</button>
        <Link href="/" className="btn btn-ghost">Volver al inicio</Link>
      </div>
    </main>
  );
}
