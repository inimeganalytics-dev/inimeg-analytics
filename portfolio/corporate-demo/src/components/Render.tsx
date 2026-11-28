// Renders arquitectónicos generados por código (SVG).
// Proyección oblicua (caballera) estilo lámina técnica: sin fotos de stock,
// sin obras reales, livianos y nítidos en cualquier pantalla.
import type { ReactNode } from "react";
import type { Palette } from "@/content/projects";
import type { Service } from "@/content/services";

export type RenderKind = Service["render"];
export type RenderView = "axon" | "elevation" | "plan" | "detail";

const W = 1200;
const H = 800;
const G = 640; // línea de suelo
const INK = "#1a1915";

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const pts = (arr: [number, number][]) => arr.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" ");

type Ctx = { k: number; pal: Palette; rand: () => number; night: boolean; shadows: ReactNode[] };

type Facade = { floor?: number; cols?: number; glass?: number; glow?: number };

/** Caja en proyección oblicua: (x, base) esquina inferior izquierda del frente. */
function box(
  c: Ctx,
  key: string,
  x: number,
  base: number,
  w: number,
  h: number,
  d: number,
  f: Facade = {},
  tone: "light" | "mid" = "light",
): ReactNode {
  const dx = d * 0.55 * c.k;
  const dy = -d * 0.32 * c.k;
  const top = base - h;
  const front = tone === "light" ? c.pal.light : c.pal.mid;
  const side = tone === "light" ? c.pal.mid : c.pal.dark;
  const lines: ReactNode[] = [];

  if (f.floor) {
    const n = Math.floor(h / f.floor);
    for (let i = 1; i < n; i++) {
      const y = base - i * f.floor;
      lines.push(<line key={`ff${i}`} x1={x} y1={y} x2={x + w} y2={y} />);
      if (c.k > 0) lines.push(<line key={`fs${i}`} x1={x + w} y1={y} x2={x + w + dx} y2={y + dy} />);
    }
    // bandas de vidrio
    if (f.glass) {
      for (let i = 0; i < n; i++) {
        const y = base - (i + 1) * f.floor;
        const lit = c.night && c.rand() < (f.glow ?? 0.35);
        lines.push(
          <rect
            key={`g${i}`}
            x={x + 2}
            y={y + f.floor * 0.22}
            width={w - 4}
            height={f.floor * f.glass}
            fill={lit ? c.pal.glass : c.night ? "#2c2c29" : c.pal.glass}
            fillOpacity={lit ? 0.85 : c.night ? 0.9 : 0.28}
            stroke="none"
          />,
        );
      }
    }
  }
  if (f.cols) {
    const step = w / f.cols;
    for (let i = 1; i < f.cols; i++) {
      lines.push(<line key={`c${i}`} x1={x + i * step} y1={top} x2={x + i * step} y2={base} strokeOpacity={0.55} />);
    }
  }

  if (c.k > 0) {
    const L = Math.min(h * 0.8 + 40, 300);
    c.shadows.push(
      <polygon key={`sh-${key}`} points={pts([[x + w, G], [x + w + L, G], [x + w + L + dx, G + dy], [x + w + dx, G + dy]])} fill={INK} fillOpacity={0.06} />,
    );
  }
  return (
    <g key={key}>
      {c.k > 0 && (
        <>
          <polygon points={pts([[x, top], [x + dx, top + dy], [x + w + dx, top + dy], [x + w, top]])} fill={c.pal.light} stroke={INK} strokeWidth={1} strokeOpacity={0.7} />
          <polygon points={pts([[x + w, top], [x + w + dx, top + dy], [x + w + dx, base + dy], [x + w, base]])} fill={side} stroke={INK} strokeWidth={1} strokeOpacity={0.7} />
        </>
      )}
      <rect x={x} y={top} width={w} height={h} fill={front} stroke={INK} strokeWidth={1} strokeOpacity={0.75} />
      <g stroke={INK} strokeWidth={0.7} strokeOpacity={0.35}>
        {lines}
      </g>
    </g>
  );
}

function person(key: string, x: number, base: number, s = 1, color = INK) {
  return (
    <g key={key} fill={color} fillOpacity={0.72}>
      <circle cx={x} cy={base - 25 * s} r={3.6 * s} />
      <rect x={x - 3.4 * s} y={base - 20 * s} width={6.8 * s} height={20 * s} rx={3 * s} />
    </g>
  );
}

function tree(key: string, x: number, base: number, r: number, c: Ctx) {
  return (
    <g key={key}>
      <line x1={x} y1={base} x2={x} y2={base - r * 1.6} stroke={INK} strokeOpacity={0.5} strokeWidth={1.2} />
      <circle cx={x} cy={base - r * 1.7} r={r} fill={c.night ? "#4f5248" : "#a3a893"} fillOpacity={0.55} stroke={INK} strokeOpacity={0.35} strokeWidth={0.8} />
      <circle cx={x - r * 0.35} cy={base - r * 1.85} r={r * 0.55} fill="#fff" fillOpacity={c.night ? 0.03 : 0.12} />
    </g>
  );
}

function ghost(key: string, x: number, base: number, w: number, h: number, d: number, c: Ctx) {
  const dx = d * 0.55 * c.k;
  const dy = -d * 0.32 * c.k;
  return (
    <g key={key} fill="none" stroke={INK} strokeOpacity={0.18} strokeWidth={0.8} strokeDasharray="3 4">
      <rect x={x} y={base - h} width={w} height={h} />
      {c.k > 0 && <polyline points={pts([[x, base - h], [x + dx, base - h + dy], [x + w + dx, base - h + dy], [x + w + dx, base + dy], [x + w, base]])} />}
    </g>
  );
}

function scenery(kind: RenderKind, c: Ctx): ReactNode[] {
  const k = c.k;
  const out: ReactNode[] = [];
  switch (kind) {
    case "tower": {
      out.push(ghost("g1", 120, G - 20, 200, 240, 140, c), ghost("g2", 930, G - 30, 170, 300, 140, c));
      out.push(box(c, "t", 470, G - 40, 270, 500, 150, { floor: 22, glass: 0.62, cols: 9, glow: 0.4 }));
      // parasoles verticales
      out.push(
        <g key="fins" stroke={INK} strokeOpacity={0.55} strokeWidth={1.4}>
          {Array.from({ length: 18 }, (_, i) => (
            <line key={i} x1={470 + 7.5 + i * 15} y1={G - 540} x2={470 + 7.5 + i * 15} y2={G - 112} />
          ))}
        </g>,
      );
      out.push(box(c, "p", 380, G, 470, 72, 210, { floor: 36, glass: 0.6, cols: 14 }, "light"));
      out.push(box(c, "crown", 520, G - 540, 170, 26, 90, {}, "mid"));
      break;
    }
    case "pavilion": {
      const cols = Array.from({ length: 9 }, (_, i) => 250 + i * 85);
      out.push(
        <g key="pilb" stroke={INK} strokeOpacity={0.5} strokeWidth={3}>
          {cols.map((x, i) => (
            <line key={i} x1={x + 200 * 0.55 * k} y1={G - 200 * 0.32 * k} x2={x + 200 * 0.55 * k} y2={G - 70 - 200 * 0.32 * k} />
          ))}
        </g>,
      );
      out.push(box(c, "body", 260, G - 70, 640, 120, 200, { floor: 60, glass: 0.7, cols: 16 }));
      out.push(box(c, "roof", 170, G - 205, 860, 16, 270, {}, "light"));
      out.push(
        <g key="pilf" stroke={INK} strokeOpacity={0.75} strokeWidth={3}>
          {cols.map((x, i) => (
            <line key={i} x1={x} y1={G} x2={x} y2={G - 70} />
          ))}
        </g>,
      );
      for (let i = 0; i < 7; i++) out.push(person(`pp${i}`, 300 + c.rand() * 620, G - c.rand() * 30 * k, 0.9));
      out.push(tree("tr1", 110, G + 10, 34, c), tree("tr2", 1080, G - 10, 40, c), tree("tr3", 1010, G + 30, 28, c));
      break;
    }
    case "courtyard": {
      out.push(box(c, "back", 240, G - 70, 380, 125, 170, { floor: 125, cols: 6 }, "mid"));
      // piscina / espejo de agua
      out.push(
        <polygon key="pool" points={pts([[640, G - 10], [900, G - 10], [900 + 90 * 0.55 * k, G - 10 - 90 * 0.32 * k], [640 + 90 * 0.55 * k, G - 10 - 90 * 0.32 * k]])} fill={c.pal.glass} fillOpacity={0.35} stroke={INK} strokeOpacity={0.4} />,
      );
      out.push(box(c, "front", 180, G, 470, 112, 120, { floor: 112, glass: 0.6, cols: 8 }));
      // voladizo
      out.push(box(c, "slab", 600, G - 128, 360, 16, 160, {}, "light"));
      out.push(
        <g key="wall" stroke={INK} strokeOpacity={0.5} strokeWidth={1.2}>
          {Array.from({ length: 14 }, (_, i) => (
            <line key={i} x1={180} y1={G - 8 - i * 8} x2={650} y2={G - 8 - i * 8} strokeOpacity={0.12} />
          ))}
        </g>,
      );
      out.push(tree("tr1", 1040, G + 20, 44, c), tree("tr2", 980, G - 40, 30, c), tree("tr3", 120, G + 10, 30, c));
      out.push(person("pc1", 700, G - 30 * k, 1), person("pc2", 560, G + 10, 1));
      break;
    }
    case "sawtooth": {
      const x = 140;
      const w = 900;
      const h = 150;
      const d = 240;
      const top = G - h;
      const dx = d * 0.55 * k;
      const dy = -d * 0.32 * k;
      out.push(ghost("g1", 1000, G - 40, 160, 120, 160, c));
      out.push(box(c, "nave", x, G, w, h, d, { floor: 50, cols: 30 }, "light"));
      // banda de portones
      out.push(
        <g key="docks">
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={x + 40 + i * 84} y={G - 62} width={52} height={62} fill={c.pal.dark} fillOpacity={0.55} stroke={INK} strokeOpacity={0.5} />
          ))}
        </g>,
      );
      const t = w / 9;
      const th = 54;
      for (let i = 0; i < 9; i++) {
        const x0 = x + i * t;
        const x1 = x0 + t;
        out.push(
          <g key={`tooth${i}`} stroke={INK} strokeOpacity={0.7} strokeWidth={1}>
            {k > 0 && <polygon points={pts([[x0, top], [x1, top - th], [x1 + dx, top - th + dy], [x0 + dx, top + dy]])} fill={c.pal.light} />}
            {k > 0 && <polygon points={pts([[x1, top - th], [x1, top], [x1 + dx, top + dy], [x1 + dx, top - th + dy]])} fill={c.pal.glass} fillOpacity={0.55} />}
            <polygon points={pts([[x0, top], [x1, top - th], [x1, top]])} fill={c.pal.mid} />
          </g>,
        );
      }
      for (let i = 0; i < 3; i++) out.push(person(`ps${i}`, 220 + i * 260 + c.rand() * 60, G + 12, 1));
      // camión simplificado
      out.push(
        <g key="truck" fill={INK} fillOpacity={0.6}>
          <rect x={860} y={G - 20} width={140} height={46} rx={2} fillOpacity={0.18} stroke={INK} strokeOpacity={0.5} />
          <rect x={1000} y={G - 4} width={40} height={30} rx={3} fillOpacity={0.4} />
          <circle cx={890} cy={G + 30} r={8} />
          <circle cx={1020} cy={G + 30} r={8} />
        </g>,
      );
      break;
    }
    case "terraces": {
      const steps = [
        { s: 220, x: 300, w: 640 },
        { s: 110, x: 240, w: 720 },
        { s: 0, x: 180, w: 820 },
      ];
      steps.forEach((st, i) => {
        const level = 2 - i;
        const bx = st.x + st.s * 0.55 * k;
        const base = G - level * 92 - st.s * 0.32 * k;
        out.push(box(c, `b${i}`, bx, base, st.w, 92, 120, { floor: 92, glass: 0.55, cols: Math.round(st.w / 40) }));
        // barandas y macetas
        out.push(
          <g key={`rail${i}`} stroke={INK} strokeOpacity={0.45}>
            <line x1={bx} y1={base - 92 - 14} x2={bx + st.w} y2={base - 92 - 14} />
            {Array.from({ length: Math.round(st.w / 60) }, (_, j) => (
              <line key={j} x1={bx + j * 60} y1={base - 92} x2={bx + j * 60} y2={base - 106} />
            ))}
          </g>,
        );
        if (i < 2) {
          for (let j = 0; j < 4; j++) {
            const px = bx + 60 + j * (st.w / 4);
            out.push(<circle key={`pl${i}${j}`} cx={px} cy={base - 104} r={10} fill="#a3a893" fillOpacity={0.6} stroke={INK} strokeOpacity={0.3} />);
          }
        }
      });
      out.push(tree("tr1", 100, G + 20, 40, c), tree("tr2", 1100, G - 20, 36, c));
      for (let i = 0; i < 5; i++) out.push(person(`pt${i}`, 240 + c.rand() * 700, G + 14, 1));
      break;
    }
    case "landscape": {
      // agua en el horizonte
      out.push(<rect key="water" x={0} y={430} width={W} height={60} fill={c.pal.glass} fillOpacity={0.25} />);
      out.push(
        <g key="waves" stroke={INK} strokeOpacity={0.15}>
          {Array.from({ length: 6 }, (_, i) => (
            <line key={i} x1={60 + i * 190} y1={450 + (i % 3) * 12} x2={140 + i * 190} y2={450 + (i % 3) * 12} />
          ))}
        </g>,
      );
      out.push(<path key="path" d={`M -20 ${G + 90} C 300 ${G - 10}, 600 ${G + 60}, 1220 ${G - 60}`} fill="none" stroke={c.pal.light} strokeWidth={46} />);
      out.push(<path key="path2" d={`M -20 ${G + 90} C 300 ${G - 10}, 600 ${G + 60}, 1220 ${G - 60}`} fill="none" stroke={INK} strokeOpacity={0.25} strokeDasharray="2 10" />);
      // pérgolas modulares
      const d = 110;
      const dx = d * 0.55 * k;
      const dy = -d * 0.32 * k;
      for (let m = 0; m < 3; m++) {
        const x0 = 150 + m * 330;
        const base = G - 40 - m * 26;
        out.push(
          <g key={`perg${m}`} stroke={INK} strokeOpacity={0.7}>
            {Array.from({ length: 5 }, (_, i) => {
              const x = x0 + i * 55;
              return (
                <g key={i}>
                  <line x1={x + dx} y1={base + dy} x2={x + dx} y2={base + dy - 120} strokeWidth={2.4} strokeOpacity={0.45} />
                  <line x1={x} y1={base} x2={x} y2={base - 120} strokeWidth={2.4} />
                  <line x1={x} y1={base - 120} x2={x + dx} y2={base - 120 + dy} />
                </g>
              );
            })}
            <polygon points={pts([[x0 - 10, base - 120], [x0 + 230, base - 120], [x0 + 230 + dx, base - 120 + dy], [x0 - 10 + dx, base - 120 + dy]])} fill={c.pal.mid} fillOpacity={0.55} />
            {Array.from({ length: 12 }, (_, i) => (
              <line key={`s${i}`} x1={x0 - 10 + i * 20} y1={base - 120} x2={x0 - 10 + i * 20 + dx} y2={base - 120 + dy} strokeOpacity={0.35} />
            ))}
          </g>,
        );
        out.push(person(`pl${m}a`, x0 + 60, base + 4, 1), person(`pl${m}b`, x0 + 150, base + 10, 0.95));
      }
      for (let i = 0; i < 6; i++) out.push(tree(`tl${i}`, 80 + i * 210 + c.rand() * 40, G + 70 - c.rand() * 30, 22 + c.rand() * 16, c));
      // luminarias
      for (let i = 0; i < 6; i++) {
        const x = 120 + i * 190;
        out.push(
          <g key={`lamp${i}`} stroke={INK} strokeOpacity={0.6}>
            <line x1={x} y1={G + 40} x2={x} y2={G - 50} />
            <line x1={x} y1={G - 50} x2={x + 16} y2={G - 50} />
          </g>,
        );
      }
      break;
    }
    case "slab": {
      out.push(ghost("g1", 150, G - 20, 220, 200, 120, c), ghost("g2", 880, G - 30, 220, 260, 120, c));
      const x = 430;
      const w = 340;
      const h = 476;
      out.push(box(c, "slab", x, G, w, h, 160, { floor: 34, glass: 0.58, cols: 6, glow: 0.45 }));
      // balcones alternados
      for (let i = 1; i < 14; i++) {
        const y = G - i * 34;
        const left = i % 2 === 0;
        const bx = left ? x - 24 : x + w / 2;
        out.push(
          <g key={`bal${i}`}>
            <rect x={bx} y={y - 4} width={w / 2 + 24} height={6} fill={c.pal.light} stroke={INK} strokeOpacity={0.7} />
            <line x1={bx} y1={y - 16} x2={bx + w / 2 + 24} y2={y - 16} stroke={c.night ? c.pal.light : INK} strokeOpacity={0.4} />
          </g>,
        );
      }
      out.push(tree("tr1", 350, G + 20, 34, c), tree("tr2", 860, G + 26, 30, c));
      for (let i = 0; i < 4; i++) out.push(person(`ps${i}`, 420 + c.rand() * 380, G + 18, 1, c.night ? "#d8d2c5" : INK));
      break;
    }
    case "cantilever": {
      out.push(ghost("g1", 1010, G - 50, 140, 160, 120, c));
      out.push(box(c, "low", 340, G, 460, 120, 220, { floor: 120, glass: 0.7, cols: 12 }, "light"));
      out.push(box(c, "up", 180, G - 120, 820, 126, 150, { floor: 42, glass: 0.45, cols: 20 }, "light"));
      // reticulado del voladizo
      out.push(
        <g key="truss" stroke={INK} strokeOpacity={0.4}>
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1={800 + i * 25} y1={G - 120} x2={800 + (i + 1) * 25} y2={G - 246} />
          ))}
        </g>,
      );
      out.push(<rect key="plaza" x={0} y={G} width={W} height={4} fill={INK} fillOpacity={0.05} />);
      for (let i = 0; i < 6; i++) out.push(person(`pc${i}`, 820 + c.rand() * 160, G + 10 - c.rand() * 40 * k, 1));
      out.push(tree("tr1", 120, G + 20, 38, c), tree("tr2", 1100, G + 30, 32, c));
      break;
    }
  }
  return out;
}

function annotations(c: Ctx, label: string, kind: RenderKind, mode: "full" | "minimal") {
  const heights: Record<RenderKind, string> = {
    tower: "+84.30",
    pavilion: "+14.20",
    courtyard: "+7.60",
    sawtooth: "+13.80",
    terraces: "+11.10",
    landscape: "+3.50",
    slab: "+44.60",
    cantilever: "+16.40",
  };
  const ink = c.night ? "#e8e2d4" : INK;
  return (
    <g style={{ fontFamily: "var(--font-mono), monospace" }} fontSize={13} fill={ink} fillOpacity={0.62}>
      {/* cota inferior */}
      <g stroke={ink} strokeOpacity={0.45}>
        <line x1={80} y1={G + 110} x2={W - 80} y2={G + 110} />
        <line x1={80} y1={G + 102} x2={80} y2={G + 118} />
        <line x1={W - 80} y1={G + 102} x2={W - 80} y2={G + 118} />
        {Array.from({ length: 11 }, (_, i) => (
          <line key={i} x1={80 + i * 104} y1={G + 106} x2={80 + i * 104} y2={G + 114} />
        ))}
      </g>
      <text x={80} y={G + 138}>N ±0.00</text>
      <text x={W - 80} y={G + 138} textAnchor="end">
        {label}
      </text>
      {mode === "full" && (
        <text x={W - 80} y={88} textAnchor="end">
          {heights[kind]}
        </text>
      )}
      {/* norte */}
      {mode === "full" && (
      <>
      <g transform="translate(96 96)" stroke={ink} strokeOpacity={0.6} fill="none">
        <circle r={20} />
        <polygon points="0,-16 6,8 0,3 -6,8" fill={ink} fillOpacity={0.6} stroke="none" />
      </g>
      <text x={90} y={140}>
        N
      </text>
      </>
      )}
    </g>
  );
}

function plan(c: Ctx, seed: number) {
  const rand = rng(seed + 7);
  const ox = 180;
  const oy = 140;
  const pw = 840;
  const ph = 460;
  const cols = 3 + Math.floor(rand() * 3);
  const rows = 2 + Math.floor(rand() * 2);
  const xs = [0];
  const ys = [0];
  for (let i = 1; i < cols; i++) xs.push(Math.round((pw / cols) * i + (rand() - 0.5) * 60));
  for (let i = 1; i < rows; i++) ys.push(Math.round((ph / rows) * i + (rand() - 0.5) * 50));
  xs.push(pw);
  ys.push(ph);
  const walls: ReactNode[] = [];
  xs.slice(1, -1).forEach((x, i) =>
    walls.push(<line key={`vx${i}`} x1={ox + x} y1={oy} x2={ox + x} y2={oy + ph * (0.55 + rand() * 0.45)} />),
  );
  ys.slice(1, -1).forEach((y, i) =>
    walls.push(<line key={`hy${i}`} x1={ox + pw * rand() * 0.3} y1={oy + y} x2={ox + pw * (0.7 + rand() * 0.3)} y2={oy + y} />),
  );
  const ink = c.night ? "#e8e2d4" : INK;
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill={c.night ? "#22221f" : "#f4f1ea"} />
      <g stroke={ink} strokeOpacity={0.07}>
        {Array.from({ length: 22 }, (_, i) => (
          <line key={`gx${i}`} x1={i * 56} y1={0} x2={i * 56} y2={H} />
        ))}
        {Array.from({ length: 15 }, (_, i) => (
          <line key={`gy${i}`} x1={0} y1={i * 56} x2={W} y2={i * 56} />
        ))}
      </g>
      {/* ejes estructurales */}
      <g stroke="#a5432a" strokeOpacity={0.55} strokeDasharray="14 4 2 4">
        {xs.map((x, i) => (
          <line key={`ax${i}`} x1={ox + x} y1={oy - 50} x2={ox + x} y2={oy + ph + 50} />
        ))}
      </g>
      <g style={{ fontFamily: "var(--font-mono), monospace" }} fontSize={13} fill="#a5432a" textAnchor="middle">
        {xs.map((x, i) => (
          <g key={`al${i}`}>
            <circle cx={ox + x} cy={oy - 66} r={13} fill="none" stroke="#a5432a" strokeOpacity={0.7} />
            <text x={ox + x} y={oy - 62}>
              {String.fromCharCode(65 + i)}
            </text>
          </g>
        ))}
      </g>
      <rect x={ox} y={oy} width={pw} height={ph} fill={c.night ? "#34332f" : c.pal.light} fillOpacity={0.6} stroke={ink} strokeWidth={7} />
      <g stroke={ink} strokeWidth={3.5}>{walls}</g>
      {/* aberturas */}
      <g stroke={c.night ? "#22221f" : "#f4f1ea"} strokeWidth={9}>
        {Array.from({ length: 6 }, (_, i) => (
          <line key={`op${i}`} x1={ox + 60 + i * 135} y1={oy} x2={ox + 120 + i * 135} y2={oy} />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <line key={`ob${i}`} x1={ox + 40 + i * 135} y1={oy + ph} x2={ox + 110 + i * 135} y2={oy + ph} />
        ))}
      </g>
      <g stroke={ink} strokeOpacity={0.6} strokeWidth={1}>
        {Array.from({ length: 6 }, (_, i) => (
          <line key={`gl${i}`} x1={ox + 60 + i * 135} y1={oy} x2={ox + 120 + i * 135} y2={oy} />
        ))}
      </g>
      {/* columnas */}
      <g fill={ink}>
        {xs.flatMap((x, i) => ys.map((y, j) => <rect key={`col${i}-${j}`} x={ox + x - 6} y={oy + y - 6} width={12} height={12} />))}
      </g>
      {/* escalera */}
      <g stroke={ink} strokeOpacity={0.6}>
        {Array.from({ length: 10 }, (_, i) => (
          <line key={`st${i}`} x1={ox + xs[1] - 70} y1={oy + 30 + i * 9} x2={ox + xs[1] - 10} y2={oy + 30 + i * 9} />
        ))}
      </g>
      <g style={{ fontFamily: "var(--font-mono), monospace" }} fontSize={13} fill={ink} fillOpacity={0.6}>
        <text x={ox} y={oy + ph + 90}>PLANTA TIPO · ESC 1:200</text>
        <text x={ox + pw} y={oy + ph + 90} textAnchor="end">
          {`${(pw / 20).toFixed(2)} m`}
        </text>
      </g>
    </g>
  );
}

const DETAIL: Record<RenderKind, string> = {
  tower: "560 190 480 320",
  pavilion: "560 380 480 320",
  courtyard: "430 380 480 320",
  sawtooth: "580 380 480 320",
  terraces: "560 300 480 320",
  landscape: "360 420 480 320",
  slab: "560 230 480 320",
  cantilever: "640 380 480 320",
};

export function Render({
  kind,
  palette,
  seed,
  view = "axon",
  label = "",
  className,
  title,
  animate = false,
  annotate = "full",
}: {
  kind: RenderKind;
  palette: Palette;
  seed: string;
  view?: RenderView;
  label?: string;
  className?: string;
  title: string;
  animate?: boolean;
  annotate?: "full" | "minimal" | "none";
}) {
  const s = hash(seed + view);
  const night = palette.sky[0].startsWith("#2");
  const c: Ctx = { k: view === "elevation" ? 0 : 1, pal: palette, rand: rng(s), night, shadows: [] };
  const scene = view === "plan" ? null : scenery(kind, c);
  const id = `r${hash(seed + kind + view).toString(36)}`;
  const viewBox = view === "detail" ? DETAIL[kind] : `0 0 ${W} ${H}`;

  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label={title} preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <title>{title}</title>
      {view === "plan" ? (
        plan(c, s)
      ) : (
        <>
          <defs>
            <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={palette.sky[0]} />
              <stop offset="1" stopColor={palette.sky[1]} />
            </linearGradient>
          </defs>
          <rect x={0} y={0} width={W} height={H} fill={`url(#${id}-sky)`} />
          <circle cx={view === "elevation" ? 930 : 860} cy={190} r={74} fill={night ? "#e8dcc0" : "#fff"} fillOpacity={night ? 0.16 : 0.45} />
          <rect x={0} y={G} width={W} height={H - G} fill={palette.ground} />
          <line x1={0} y1={G} x2={W} y2={G} stroke={INK} strokeOpacity={0.5} />
          <g>{c.shadows}</g>
          <g>{scene}</g>
          {animate && (
            <path
              d={`M 80 ${G} L ${W - 80} ${G}`}
              stroke="#a5432a"
              strokeWidth={2}
              fill="none"
              pathLength={1}
              className="draw-line"
            />
          )}
          {annotate !== "none" && annotations(c, label, kind, annotate)}
        </>
      )}
    </svg>
  );
}
