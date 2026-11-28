import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { Project } from "@/content";

// Si existe la captura real en /public (ver README → "Capturas del portfolio"), se usa.
// Si no, se muestra una portada gráfica generada con la paleta de cada proyecto.
const hasFile = (p: string) => fs.existsSync(path.join(process.cwd(), "public", p));

export function ProjectCover({ project, priority = false }: { project: Project; priority?: boolean }) {
  const frame = "relative aspect-[16/10] w-full overflow-hidden";
  if (hasFile(project.cover)) {
    return (
      <div className={`${frame} bg-paper-2`}>
        <Image
          src={project.cover}
          alt={`${project.name} — ${project.category}`}
          fill
          sizes="(min-width: 1024px) 640px, 100vw"
          className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.02]"
          priority={priority}
        />
      </div>
    );
  }
  if (project.demo === "corporate") {
    return (
      <div className={`${frame} bg-[#E9E4DA] text-[#1E2A24]`} aria-hidden="true">
        <svg viewBox="0 0 640 400" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
          <g fill="none" stroke="currentColor" strokeOpacity="0.25">
            {Array.from({ length: 9 }, (_, i) => (
              <line key={i} x1={i * 80} y1="0" x2={i * 80} y2="400" />
            ))}
          </g>
          <g fill="currentColor">
            <rect x="340" y="120" width="180" height="230" opacity="0.9" />
            <rect x="380" y="70" width="140" height="50" opacity="0.6" />
            <rect x="300" y="250" width="40" height="100" opacity="0.4" />
          </g>
          <g fill="#E9E4DA">
            {Array.from({ length: 5 }, (_, r) =>
              Array.from({ length: 4 }, (_, c) => <rect key={`${r}-${c}`} x={356 + c * 40} y={140 + r * 40} width="24" height="22" />),
            )}
          </g>
          <text x="48" y="300" fontSize="64" fontWeight="600" fill="currentColor" letterSpacing="-3">Halden</text>
          <text x="50" y="332" fontSize="13" fill="currentColor" opacity="0.7" letterSpacing="2">ARQUITECTURA E INGENIERÍA</text>
        </svg>
      </div>
    );
  }
  return (
    <div className={`${frame} bg-[#E7ECEF] text-[#14181B]`} aria-hidden="true">
      <svg viewBox="0 0 640 400" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
        {[
          ["#2F5D8A", 300],
          ["#D9A441", 420],
          ["#14181B", 540],
        ].map(([c, x], i) => (
          <g key={i} transform={`translate(${x as number - 50} ${110 + (i % 2) * 30})`}>
            <rect width="100" height="160" rx="10" fill="#FFFFFF" />
            <rect x="14" y="14" width="72" height="90" rx="6" fill={c as string} />
            <rect x="14" y="116" width="50" height="8" rx="4" fill="#14181B" opacity="0.8" />
            <rect x="14" y="132" width="30" height="8" rx="4" fill="#14181B" opacity="0.35" />
          </g>
        ))}
        <text x="48" y="300" fontSize="64" fontWeight="600" fill="currentColor" letterSpacing="-3">Plano</text>
        <text x="50" y="332" fontSize="13" fill="currentColor" opacity="0.7" letterSpacing="2">DESK GOODS · E-COMMERCE</text>
      </svg>
    </div>
  );
}
