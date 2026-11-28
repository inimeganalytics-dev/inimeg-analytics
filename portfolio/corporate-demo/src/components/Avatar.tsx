// Avatar abstracto (sin fotos): composición geométrica derivada del nombre.
function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

const tones = ["#d9d0bf", "#cfae98", "#bdbfae", "#b9b2a4", "#c9c0af"];

export function Avatar({ name, initials, className = "" }: { name: string; initials: string; className?: string }) {
  const h = hash(name);
  const bg = tones[h % tones.length];
  const variant = (h >>> 3) % 4;
  return (
    <svg viewBox="0 0 300 360" className={className} role="img" aria-label={`Avatar abstracto de ${name}`}>
      <rect width="300" height="360" fill={bg} />
      <g fill="#151513" fillOpacity="0.9">
        {variant === 0 && <rect x="40" y="200" width="220" height="160" />}
        {variant === 1 && <path d="M0 360 L0 220 L150 140 L300 220 L300 360 Z" />}
        {variant === 2 && <circle cx="150" cy="360" r="150" />}
        {variant === 3 && <rect x="0" y="230" width="300" height="130" />}
      </g>
      <rect x={60 + (h % 5) * 30} y="60" width="6" height={60 + (h % 3) * 40} fill="#a5432a" />
      <g stroke="#151513" strokeOpacity="0.18">
        {Array.from({ length: 6 }, (_, i) => (
          <line key={i} x1="0" y1={40 + i * 28} x2="300" y2={40 + i * 28} />
        ))}
      </g>
      <text x="24" y="44" fontSize="15" fill="#151513" fillOpacity="0.55" style={{ fontFamily: "var(--font-mono), monospace", letterSpacing: "0.1em" }}>
        {initials}
      </text>
    </svg>
  );
}
