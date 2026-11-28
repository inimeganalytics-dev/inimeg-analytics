import { useEffect, useRef, useState } from "react";
import type { OStatus } from "../data/seed";
import { STATUS } from "../lib/format";

export function Pill({ s }: { s: OStatus }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ${STATUS[s].cls}`}><span className={`size-1.5 rounded-full ${STATUS[s].dot}`} />{s}</span>;
}

/** Panel de firma con el dedo o el mouse. Devuelve la firma como imagen PNG. */
export function SignaturePad({ onChange }: { onChange: (dataUrl: string | null) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const ink = useRef(false);
  const [empty, setEmpty] = useState(true);
  useEffect(() => {
    const c = ref.current!; const ratio = window.devicePixelRatio || 1;
    c.width = c.offsetWidth * ratio; c.height = c.offsetHeight * ratio;
    const ctx = c.getContext("2d")!; ctx.scale(ratio, ratio); ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#0B2545";
  }, []);
  const pos = (e: React.PointerEvent) => { const r = ref.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
  const down = (e: React.PointerEvent) => { drawing.current = true; ref.current!.setPointerCapture(e.pointerId); const ctx = ref.current!.getContext("2d")!; const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); };
  const move = (e: React.PointerEvent) => { if (!drawing.current) return; const ctx = ref.current!.getContext("2d")!; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); if (!ink.current) { ink.current = true; setEmpty(false); } };
  const up = () => { if (!drawing.current) return; drawing.current = false; if (ink.current) onChange(ref.current!.toDataURL("image/png")); };
  const clear = () => { const c = ref.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); ink.current = false; setEmpty(true); onChange(null); };
  return (
    <div>
      <div className="relative">
        <canvas ref={ref} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} className="h-36 w-full touch-none rounded-xl border-2 border-dashed border-line bg-white" aria-label="Recuadro para firmar" role="img" />
        {empty && <span className="pointer-events-none absolute inset-0 grid place-items-center text-sm text-muted">Firme aquí</span>}
      </div>
      <button type="button" onClick={clear} className="mt-1 text-xs font-semibold text-muted hover:text-ink">Borrar firma</button>
    </div>
  );
}
