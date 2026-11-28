import { useEffect, useRef, useState } from "react";

import "../lib/scanner";


// Lector de códigos de barras con la cámara (API BarcodeDetector: Chrome/Edge en Android y desktop).
export function Scanner({ onCode, onClose }: { onCode: (code: string) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let stream: MediaStream | null = null, stop = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (!video.current) return;
        video.current.srcObject = stream;
        await video.current.play();
        const det = new window.BarcodeDetector!({ formats: ["ean_13", "code_128", "ean_8"] });
        const loop = async () => {
          if (stop || !video.current) return;
          const codes = await det.detect(video.current).catch(() => []);
          if (codes[0]) { onCode(codes[0].rawValue); return; }
          requestAnimationFrame(loop);
        };
        loop();
      } catch { setError("No se pudo acceder a la cámara. Revisá los permisos del navegador."); }
    })();
    return () => { stop = true; stream?.getTracks().forEach((t) => t.stop()); };
  }, [onCode]);
  return (
    <div className="rounded-lg border border-line bg-ink p-2">
      {error ? <p className="p-3 text-sm text-white">{error}</p> : <video ref={video} className="aspect-video w-full rounded" muted playsInline />}
      <div className="flex items-center justify-between p-2 text-xs text-white/80"><span>Apuntá al código de barras del producto</span><button onClick={onClose} className="font-semibold text-white underline">Cerrar cámara</button></div>
    </div>
  );
}
