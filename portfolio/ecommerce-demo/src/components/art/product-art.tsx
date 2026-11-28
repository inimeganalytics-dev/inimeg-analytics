import type { ReactNode } from "react";

/**
 * Ilustraciones de producto generadas por código (sin fotos de stock ni licencias).
 * Cada tipo se dibuja una vez y se reutiliza en cuatro vistas:
 *  hero (producto aislado) · scene (en contexto) · detail (zoom) · plan (dibujo técnico).
 */
export type ArtView = "hero" | "scene" | "detail" | "plan";

type Palette = { main: string; dark: string; light: string; neutral: string; neutralDark: string; accent: string; plan: boolean };

function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const PLAN_INK = "#2B48D6";

function paint(p: Palette, fill: string, extra: Record<string, unknown> = {}) {
  return p.plan
    ? { fill: "none", stroke: PLAN_INK, strokeWidth: 1.4, strokeLinejoin: "round" as const, ...extra }
    : { fill, ...extra };
}

type Drawing = (p: Palette) => ReactNode;

const drawings: Record<string, { draw: Drawing; focus: [number, number, number, number]; dims: [string, string] }> = {
  mat: {
    focus: [210, 120, 140, 105],
    dims: ["90 cm", "40 cm"],
    draw: (p) => (
      <g>
        <path d="M60 190 L290 140 L345 172 L115 226 Z" {...paint(p, p.main)} />
        <path d="M115 226 L345 172 L345 180 L115 234 Z" {...paint(p, p.dark)} />
        <path d="M60 190 L115 226 L115 234 L60 198 Z" {...paint(p, shade(p.dark, -0.15))} />
        <path d="M78 190 L289 147 L328 171 L117 218 Z" fill="none" stroke={p.plan ? PLAN_INK : p.light} strokeWidth={1.2} strokeDasharray="3 4" opacity={0.8} />
        {!p.plan && <path d="M170 196 L250 178" stroke={p.light} strokeWidth={1} opacity={0.35} />}
      </g>
    ),
  },
  stand: {
    focus: [150, 140, 150, 110],
    dims: ["26 cm", "15 cm"],
    draw: (p) => (
      <g>
        <path d="M96 232 C150 232 175 210 205 168 L300 108 L312 116 L216 178 C186 222 156 242 96 242 Z" {...paint(p, p.main)} />
        <path d="M300 108 L312 116 L318 112 L306 104 Z" {...paint(p, p.dark)} />
        <path d="M140 150 L300 104 L306 108 L146 156 Z" {...paint(p, p.neutralDark)} />
        <path d="M150 142 L292 100 L300 104 L140 150 Z" {...paint(p, p.neutral)} />
        <path d="M96 238 L300 238" stroke={p.plan ? PLAN_INK : p.dark} strokeWidth={1} opacity={0.4} />
        <circle cx="204" cy="171" r="3" {...paint(p, p.dark)} />
      </g>
    ),
  },
  riser: {
    focus: [60, 140, 130, 100],
    dims: ["60 cm", "11 cm"],
    draw: (p) => (
      <g>
        <rect x="130" y="70" width="140" height="78" rx="6" {...paint(p, p.neutralDark)} />
        <rect x="138" y="77" width="124" height="62" rx="3" {...paint(p, p.neutral)} />
        <rect x="192" y="148" width="16" height="8" {...paint(p, p.neutralDark)} />
        <rect x="60" y="156" width="280" height="14" rx="3" {...paint(p, p.main)} />
        <rect x="60" y="170" width="280" height="5" {...paint(p, p.dark)} />
        <rect x="72" y="175" width="16" height="52" {...paint(p, p.dark)} />
        <rect x="312" y="175" width="16" height="52" {...paint(p, p.dark)} />
        {!p.plan && [0, 1, 2].map((i) => <path key={i} d={`M${80 + i * 90} 161 q 30 -3 60 1`} stroke={p.light} strokeWidth={1} fill="none" opacity={0.5} />)}
        <rect x="118" y="208" width="164" height="18" rx="4" {...paint(p, p.neutral)} opacity={p.plan ? 1 : 0.7} />
      </g>
    ),
  },
  dock: {
    focus: [160, 150, 120, 90],
    dims: ["9 cm", "12 cm"],
    draw: (p) => (
      <g>
        <ellipse cx="200" cy="222" rx="70" ry="14" {...paint(p, p.dark)} />
        <ellipse cx="200" cy="216" rx="70" ry="14" {...paint(p, p.main)} />
        <path d="M188 214 L212 214 L236 120 L222 116 Z" {...paint(p, p.dark)} />
        <rect x="200" y="62" width="62" height="118" rx="10" transform="rotate(14 231 121)" {...paint(p, "#1d1d1b")} />
        <rect x="206" y="70" width="50" height="102" rx="6" transform="rotate(14 231 121)" {...paint(p, p.accent)} opacity={p.plan ? 1 : 0.85} />
      </g>
    ),
  },
  keyboard: {
    focus: [250, 100, 110, 85],
    dims: ["32 cm", "13 cm"],
    draw: (p) => {
      const keys: ReactNode[] = [];
      const rows = 5;
      for (let r = 0; r < rows; r++) {
        const count = r === 4 ? 0 : 13;
        for (let c = 0; c < count; c++) keys.push(<rect key={`${r}-${c}`} x={74 + c * 19.5} y={112 + r * 21} width="16" height="16" rx="3" {...paint(p, r === 0 && c === 0 ? p.accent : p.light)} />);
      }
      keys.push(<rect key="space" x={152} y={196} width="110" height="16" rx="3" {...paint(p, p.light)} />);
      [74, 94, 114, 270, 290, 310, 330].forEach((x, i) => keys.push(<rect key={`m${i}`} x={x} y={196} width="16" height="16" rx="3" {...paint(p, p.light)} />));
      return (
        <g>
          <rect x="62" y="104" width="300" height="122" rx="14" {...paint(p, p.dark)} transform="translate(0 6)" />
          <rect x="62" y="100" width="300" height="122" rx="14" {...paint(p, p.main)} />
          {keys}
          <circle cx="342" cy="88" r="11" {...paint(p, p.dark)} />
          <circle cx="342" cy="88" r="7" {...paint(p, p.light)} />
        </g>
      );
    },
  },
  wristrest: {
    focus: [80, 150, 120, 80],
    dims: ["32 cm", "8 cm"],
    draw: (p) => (
      <g>
        <rect x="70" y="164" width="260" height="46" rx="23" {...paint(p, p.dark)} transform="translate(0 6)" />
        <rect x="70" y="160" width="260" height="46" rx="23" {...paint(p, p.main)} />
        {!p.plan && [0, 1, 2, 3].map((i) => <path key={i} d={`M${96 + i * 8} ${172 + i * 6} C 160 ${166 + i * 6}, 240 ${180 + i * 5}, ${306 - i * 6} ${172 + i * 6}`} stroke={p.light} strokeWidth={1} fill="none" opacity={0.45} />)}
        <rect x="70" y="100" width="260" height="46" rx="10" {...paint(p, p.neutral)} opacity={p.plan ? 1 : 0.6} />
      </g>
    ),
  },
  lamp: {
    focus: [210, 40, 130, 110],
    dims: ["Ø 16 cm", "45 cm"],
    draw: (p) => (
      <g>
        {!p.plan && <path d="M270 92 L330 230 L190 230 Z" fill="#F6D57A" opacity={0.22} />}
        <ellipse cx="140" cy="226" rx="48" ry="9" {...paint(p, p.dark)} />
        <rect x="96" y="214" width="88" height="12" rx="6" {...paint(p, p.main)} />
        <path d="M140 214 L170 120" stroke={p.plan ? PLAN_INK : p.main} strokeWidth={p.plan ? 1.4 : 8} strokeLinecap="round" />
        <path d="M170 120 L252 80" stroke={p.plan ? PLAN_INK : p.main} strokeWidth={p.plan ? 1.4 : 8} strokeLinecap="round" />
        <circle cx="170" cy="120" r="8" {...paint(p, p.dark)} />
        <path d="M244 68 L288 86 L278 110 L232 92 Z" {...paint(p, p.main)} />
        <path d="M232 92 L278 110 L274 116 L230 98 Z" {...paint(p, "#FFF4C9")} />
      </g>
    ),
  },
  lightbar: {
    focus: [110, 50, 180, 100],
    dims: ["45 cm", "Ø 2,5 cm"],
    draw: (p) => (
      <g>
        {!p.plan && <path d="M120 78 L280 78 L330 230 L70 230 Z" fill="#F6D57A" opacity={0.18} />}
        <rect x="90" y="78" width="220" height="120" rx="8" {...paint(p, p.neutralDark)} />
        <rect x="98" y="86" width="204" height="104" rx="4" {...paint(p, p.neutral)} />
        <rect x="190" y="198" width="20" height="22" {...paint(p, p.neutralDark)} />
        <rect x="160" y="220" width="80" height="8" rx="4" {...paint(p, p.neutralDark)} />
        <rect x="110" y="64" width="180" height="12" rx="6" {...paint(p, p.main)} />
        <rect x="190" y="72" width="20" height="14" rx="2" {...paint(p, p.dark)} />
      </g>
    ),
  },
  tray: {
    focus: [150, 130, 130, 90],
    dims: ["20 cm", "30 cm"],
    draw: (p) => (
      <g>
        <path d="M70 180 L250 130 L340 170 L160 226 Z" {...paint(p, p.main)} />
        <path d="M160 226 L340 170 L340 184 L160 240 Z" {...paint(p, p.dark)} />
        <path d="M70 180 L160 226 L160 240 L70 194 Z" {...paint(p, shade(p.dark, -0.15))} />
        <path d="M92 180 L250 137 L318 169 L160 216 Z" {...paint(p, p.plan ? "none" : "#C79A69")} />
        {!p.plan && <circle cx="190" cy="178" r="12" fill="none" stroke="#9AA0A6" strokeWidth={3} />}
        <rect x="222" y="160" width="40" height="12" rx="6" transform="rotate(-16 242 166)" {...paint(p, p.neutral)} />
      </g>
    ),
  },
  pencup: {
    focus: [150, 50, 110, 90],
    dims: ["Ø 8 cm", "11 cm"],
    draw: (p) => (
      <g>
        <rect x="176" y="40" width="7" height="110" rx="2" transform="rotate(-10 180 95)" {...paint(p, "#E2B44C")} />
        <rect x="200" y="30" width="7" height="120" rx="2" transform="rotate(6 203 90)" {...paint(p, p.accent)} />
        <rect x="222" y="52" width="6" height="100" rx="2" transform="rotate(14 225 100)" {...paint(p, p.neutralDark)} />
        <path d="M150 110 L150 220 A55 14 0 0 0 260 220 L260 110 Z" {...paint(p, p.main)} />
        <ellipse cx="205" cy="110" rx="55" ry="14" {...paint(p, p.dark)} />
        <ellipse cx="205" cy="110" rx="47" ry="10" {...paint(p, shade(p.dark, -0.3))} />
        {!p.plan && <path d="M166 124 L166 214" stroke={p.light} strokeWidth={6} strokeLinecap="round" opacity={0.35} />}
      </g>
    ),
  },
  drawer: {
    focus: [230, 120, 120, 90],
    dims: ["30 cm", "6 cm"],
    draw: (p) => (
      <g>
        <rect x="40" y="96" width="320" height="22" {...paint(p, p.neutral)} />
        <rect x="40" y="118" width="320" height="6" {...paint(p, p.neutralDark)} />
        <rect x="110" y="124" width="200" height="46" rx="3" {...paint(p, p.dark)} />
        <rect x="150" y="140" width="190" height="48" rx="3" {...paint(p, p.main)} />
        <rect x="222" y="158" width="46" height="8" rx="4" {...paint(p, p.dark)} />
      </g>
    ),
  },
  clips: {
    focus: [140, 90, 130, 100],
    dims: ["2 cm", "Ø 6 mm"],
    draw: (p) => (
      <g>
        <rect x="40" y="96" width="320" height="26" {...paint(p, p.neutral)} />
        <rect x="40" y="122" width="320" height="6" {...paint(p, p.neutralDark)} />
        {[120, 200, 280].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 104 C ${x - 4} 170, ${x + 30 - i * 25} 190, ${x + 10 - i * 15} 250`} stroke={p.plan ? PLAN_INK : ["#E9E6DF", p.accent, "#2E2F2C"][i]} strokeWidth={p.plan ? 1.4 : 5} fill="none" strokeLinecap="round" />
            <rect x={x - 14} y="88" width="28" height="24" rx="8" {...paint(p, p.main)} />
            <rect x={x - 14} y="106" width="28" height="6" rx="3" {...paint(p, p.dark)} />
          </g>
        ))}
      </g>
    ),
  },
  cable: {
    focus: [220, 140, 130, 100],
    dims: ["1 m", "100 W"],
    draw: (p) => (
      <g>
        <path d="M110 190 C 60 150, 120 90, 200 110 S 330 170, 280 200 S 160 220, 170 160 S 280 110, 300 140" stroke={p.plan ? PLAN_INK : p.dark} strokeWidth={p.plan ? 1.4 : 12} fill="none" strokeLinecap="round" />
        <path d="M110 190 C 60 150, 120 90, 200 110 S 330 170, 280 200 S 160 220, 170 160 S 280 110, 300 140" stroke={p.plan ? "none" : p.main} strokeWidth={8} fill="none" strokeLinecap="round" />
        {!p.plan && <path d="M110 190 C 60 150, 120 90, 200 110 S 330 170, 280 200 S 160 220, 170 160 S 280 110, 300 140" stroke={p.light} strokeWidth={1.4} strokeDasharray="2 5" fill="none" opacity={0.6} />}
        <rect x="294" y="128" width="34" height="16" rx="5" transform="rotate(30 311 136)" {...paint(p, "#BFC3C7")} />
        <rect x="88" y="186" width="34" height="16" rx="5" transform="rotate(40 105 194)" {...paint(p, "#BFC3C7")} />
      </g>
    ),
  },
  raceway: {
    focus: [120, 110, 150, 100],
    dims: ["60 cm", "11 cm"],
    draw: (p) => (
      <g>
        <rect x="40" y="80" width="320" height="22" {...paint(p, p.neutral)} />
        <rect x="40" y="102" width="320" height="6" {...paint(p, p.neutralDark)} />
        <path d="M80 112 L320 112 L320 170 Q320 178 312 178 L88 178 Q80 178 80 170 Z" {...paint(p, p.main)} />
        {!p.plan && Array.from({ length: 22 }, (_, i) => <circle key={i} cx={96 + (i % 11) * 21} cy={i < 11 ? 140 : 160} r="3" fill={p.dark} />)}
        <rect x="120" y="100" width="150" height="26" rx="5" {...paint(p, "#EDEBE6")} />
        {[140, 170, 200, 230].map((x) => <circle key={x} cx={x + 6} cy="113" r="5" {...paint(p, "#C9C6BF")} />)}
        <path d="M270 113 C 300 113, 300 200, 330 240" stroke={p.plan ? PLAN_INK : "#2E2F2C"} strokeWidth={p.plan ? 1.4 : 4} fill="none" />
      </g>
    ),
  },
};

export function ProductArt({
  kind,
  color,
  view = "hero",
  className,
  title,
}: {
  kind: string;
  color: string;
  view?: ArtView;
  className?: string;
  title?: string;
}) {
  const d = drawings[kind] ?? drawings.mat;
  const plan = view === "plan";
  const palette: Palette = {
    main: color,
    dark: shade(color, -0.28),
    light: shade(color, 0.45),
    neutral: "#D9D4C9",
    neutralDark: "#8E8A80",
    accent: "#2B48D6",
    plan,
  };
  const [fx, fy, fw, fh] = d.focus;
  const viewBox = view === "detail" ? `${fx} ${fy} ${fw} ${fh * 1}` : "0 0 400 300";
  const bg = plan ? "#F4F2EC" : view === "scene" ? "#E7E1D4" : shade(color, 0.82);
  const id = `${kind}-${view}-${color.slice(1)}`;

  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label={title ?? `Ilustración del producto (${view})`} preserveAspectRatio="xMidYMid slice">
      {view === "detail" ? (
        <rect x={fx} y={fy} width={fw} height={fh} fill={bg} />
      ) : (
        <rect width="400" height="300" fill={bg} />
      )}
      {plan && (
        <g>
          <defs>
            <pattern id={`grid-${id}`} width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M20 0 L0 0 0 20" fill="none" stroke={PLAN_INK} strokeWidth="0.4" opacity="0.18" />
            </pattern>
          </defs>
          <rect width="400" height="300" fill={`url(#grid-${id})`} />
        </g>
      )}
      {view === "scene" && (
        <g>
          <rect y="236" width="400" height="64" fill="#B99470" />
          <rect y="236" width="400" height="4" fill="#A27E5C" />
          <g transform="translate(352 170)">
            <path d="M-14 66 L-10 30 L10 30 L14 66 Z" fill="#CFC6B5" />
            <path d="M0 30 C -22 10 -18 -14 -2 -24 C 4 -6 6 8 0 30 Z" fill="#7F9A78" />
            <path d="M0 30 C 18 6 26 -4 22 -20 C 8 -10 2 6 0 30 Z" fill="#6C8766" />
          </g>
          <rect x="18" y="200" width="30" height="36" rx="4" fill="#F2EFE8" />
          <path d="M48 208 q 12 0 12 10 q 0 10 -12 10" stroke="#F2EFE8" strokeWidth="4" fill="none" />
        </g>
      )}
      {!plan && view !== "scene" && view !== "detail" && <ellipse cx="200" cy="248" rx="150" ry="10" fill="#000" opacity="0.07" />}
      <g transform={view === "scene" ? "translate(40 12) scale(0.8)" : undefined}>{d.draw(palette)}</g>
      {plan && (
        <g fontFamily="ui-monospace, monospace" fontSize="9" fill={PLAN_INK} stroke="none">
          <path d="M60 262 L340 262 M60 256 L60 268 M340 256 L340 268" stroke={PLAN_INK} strokeWidth="0.8" />
          <text x="200" y="278" textAnchor="middle">{d.dims[0]}</text>
          <path d="M370 60 L370 236 M364 60 L376 60 M364 236 L376 236" stroke={PLAN_INK} strokeWidth="0.8" />
          <text x="384" y="152" textAnchor="middle" transform="rotate(90 384 152)">{d.dims[1]}</text>
          <text x="16" y="24">PLANO · {kind.toUpperCase()} · ESC 1:5</text>
        </g>
      )}
    </svg>
  );
}

/** Renderiza la imagen guardada en product_images: "art:<vista>" o una URL. */
export function ProductImage({ src, kind, color, alt, className }: { src: string; kind: string; color: string; alt: string; className?: string }) {
  if (src.startsWith("art:")) {
    return <ProductArt kind={kind} color={color} view={src.slice(4) as ArtView} className={className} title={alt} />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading="lazy" />;
}
