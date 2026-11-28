import type { Property } from "../data/seed";

// Ilustraciones generadas por código (sin fotos reales): fachada, interior y plano.
export function Art({ p, variant = "facade", className = "" }: { p: Property; variant?: "facade" | "interior" | "plan"; className?: string }) {
  const h = p.hue, sky = `hsl(${(h + 200) % 360} 45% 86%)`, wall = `hsl(${h} 28% 78%)`, wall2 = `hsl(${h} 25% 66%)`, accent = `hsl(${(h + 30) % 360} 45% 42%)`;
  const label = `${variant === "facade" ? "Fachada" : variant === "interior" ? "Interior" : "Plano"} ilustrado de ${p.title}`;
  if (variant === "plan") {
    const rooms = Math.max(1, Math.min(p.rooms, 6));
    const cells = Array.from({ length: rooms }, (_, i) => i);
    return (
      <svg viewBox="0 0 400 260" className={className} role="img" aria-label={label}>
        <rect width="400" height="260" fill="#FBF8F3" />
        <g stroke="#2A2520" strokeWidth="5" fill="none">
          <rect x="40" y="30" width="320" height="200" />
          {cells.slice(1).map((i) => <line key={i} x1={40 + (320 / rooms) * i} y1={i % 2 ? 30 : 110} x2={40 + (320 / rooms) * i} y2={i % 2 ? 150 : 230} />)}
          <line x1="40" y1="140" x2={rooms > 2 ? 200 : 140} y2="140" />
        </g>
        {cells.map((i) => <text key={i} x={40 + (320 / rooms) * (i + 0.5)} y={i % 2 ? 200 : 80} textAnchor="middle" fontSize="12" fill="#6F665B" fontFamily="Inter">{i === 0 ? "Living" : i === rooms - 1 && p.bedrooms ? "Dormitorio" : i === 1 ? "Cocina" : p.bedrooms ? "Dorm." : "Ambiente"}</text>)}
        {p.balcony && <><rect x="150" y="230" width="120" height="18" fill="none" stroke="#2A2520" strokeWidth="2" strokeDasharray="4 3" /><text x="210" y="243" textAnchor="middle" fontSize="10" fill="#6F665B">Balcón</text></>}
        <text x="360" y="22" textAnchor="end" fontSize="11" fill="#6F665B">{p.m2} m² cubiertos</text>
      </svg>
    );
  }
  if (variant === "interior") {
    return (
      <svg viewBox="0 0 400 260" className={className} role="img" aria-label={label}>
        <rect width="400" height="260" fill={`hsl(${h} 30% 93%)`} />
        <polygon points="0,200 400,200 400,260 0,260" fill={`hsl(${(h + 20) % 360} 30% 62%)`} />
        <rect x="230" y="40" width="130" height="120" fill={sky} stroke="#fff" strokeWidth="6" />
        <line x1="295" y1="40" x2="295" y2="160" stroke="#fff" strokeWidth="5" />
        <rect x="40" y="140" width="150" height="50" rx="10" fill={accent} />
        <rect x="40" y="120" width="40" height="40" rx="8" fill={accent} opacity=".85" />
        <rect x="150" y="120" width="40" height="40" rx="8" fill={accent} opacity=".85" />
        <rect x="60" y="205" width="110" height="10" rx="5" fill="#2A2520" opacity=".15" />
        <circle cx="330" cy="200" r="0" />
        <rect x="250" y="175" width="10" height="25" fill="#5D4A3A" /><circle cx="255" cy="165" r="18" fill="#5E8C6A" />
        <line x1="120" y1="0" x2="120" y2="50" stroke="#2A2520" strokeWidth="2" /><path d="M100 50h40l-8 18h-24z" fill="#F2C14E" />
      </svg>
    );
  }
  const floors = Math.min(p.floors, 10), fw = p.kind === "Casa" || p.kind === "PH" ? 220 : 170, x0 = (400 - fw) / 2, fh = Math.min(22, 190 / floors);
  return (
    <svg viewBox="0 0 400 260" className={className} role="img" aria-label={label}>
      <rect width="400" height="260" fill={sky} />
      <circle cx="330" cy="50" r="22" fill="#FFF3D1" />
      <rect x="0" y="230" width="400" height="30" fill="#CFC6B8" />
      <rect x="20" y={230 - 120} width="60" height="120" fill={wall2} opacity=".5" />
      <rect x="320" y={230 - 90} width="70" height="90" fill={wall2} opacity=".5" />
      <rect x={x0} y={230 - floors * fh - 10} width={fw} height={floors * fh + 10} fill={wall} />
      {Array.from({ length: floors }, (_, f) => Array.from({ length: Math.floor(fw / 38) }, (_, w) => (
        <rect key={`${f}-${w}`} x={x0 + 12 + w * 38} y={230 - (f + 1) * fh + 3} width="24" height={fh - 8} fill={(f + w + h) % 5 === 0 ? "#FFE6A8" : "#3C4A57"} opacity=".85" />
      )))}
      {p.balcony && Array.from({ length: floors - 1 }, (_, f) => <rect key={f} x={x0 + 6} y={230 - (f + 2) * fh + fh - 6} width={fw - 12} height="3" fill={accent} />)}
      <rect x={200 - 14} y={230 - 30} width="28" height="30" fill={accent} />
      <rect x={x0 - 6} y={230 - floors * fh - 16} width={fw + 12} height="8" fill={wall2} />
      <circle cx={x0 - 25} cy="205" r="20" fill="#6E9A73" /><rect x={x0 - 28} y="205" width="6" height="25" fill="#5D4A3A" />
    </svg>
  );
}
