// Genera todos los logotipos vectoriales de INIMEG ANALYTICS.
// El texto se convierte a trazos (paths) para que los SVG no dependan de fuentes instaladas.
// Uso: npm run build  (desde /brand)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";
import sharp from "sharp";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out = (...p) => path.join(root, ...p);
for (const d of ["logo/svg", "logo/png", "social", "favicon"]) fs.mkdirSync(out(d), { recursive: true });

const load = (f) => opentype.parse(fs.readFileSync(out(f)).buffer);
const sans = load("fonts/Geist-SemiBold.ttf");
const mono = load("fonts/GeistMono-Medium.ttf");
const tokens = JSON.parse(fs.readFileSync(out("tokens.json"), "utf8"));
const C = tokens.color;

// ---------- Isotipo "Signal Path": barra (I / cursor), barra oblicua (avance), punto (resultado)
// Retícula 32×32.
function isotype(x, y, size, { ink, accent }) {
  const s = size / 32;
  const P = (px, py) => `${(x + px * s).toFixed(2)},${(y + py * s).toFixed(2)}`;
  return [
    `<rect x="${x}" y="${y}" width="${7 * s}" height="${32 * s}" fill="${ink}"/>`,
    `<polygon points="${P(11, 32)} ${P(18, 32)} ${P(31, 0)} ${P(24, 0)}" fill="${ink}"/>`,
    `<rect x="${x + 25 * s}" y="${y + 25 * s}" width="${7 * s}" height="${7 * s}" fill="${accent}"/>`,
  ].join("");
}

// ---------- Texto a trazos con tracking manual
function textPath(font, text, capHeight, tracking = 0) {
  const capUnits = font.tables.os2.sCapHeight || font.unitsPerEm * 0.7;
  const fontSize = (capHeight * font.unitsPerEm) / capUnits;
  const scale = fontSize / font.unitsPerEm;
  const glyphs = font.stringToGlyphs(text);
  let cursor = 0;
  const parts = [];
  glyphs.forEach((g, i) => {
    parts.push({ g, x: cursor });
    cursor += g.advanceWidth * scale;
    if (i < glyphs.length - 1) {
      cursor += font.getKerningValue(g, glyphs[i + 1]) * scale + tracking * fontSize;
    }
  });
  // ancho visual: desde el inicio del primer glifo hasta el final de la tinta del último
  const last = parts[parts.length - 1];
  const lb = last.g.getBoundingBox();
  const first = parts[0].g.getBoundingBox();
  const left = first.x1 * scale;
  const width = last.x + lb.x2 * scale - left;
  return {
    width,
    render: (x, baseline, fill) => {
      const d = parts.map((p) => p.g.getPath(x - left + p.x, baseline, fontSize).toPathData({ decimalPlaces: 2, optimize: true, flipY: false })).join("").replace(/NaN/g, "0");
      return `<path d="${d}" fill="${fill}"/>`;
    },
  };
}

const svg = (w, h, body, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" role="img" aria-label="INIMEG ANALYTICS">${bg ? `<rect width="100%" height="100%" fill="${bg}"/>` : ""}${body}</svg>\n`;

const themes = {
  dark: { ink: C.paper, sub: C.grey300, accent: C.signal, bg: C.graphite950 }, // para fondos oscuros
  light: { ink: C.graphite950, sub: C.grey600, accent: C.signal, bg: C.paper }, // para fondos claros
  mono_black: { ink: "#000000", sub: "#000000", accent: "#000000", bg: "#FFFFFF" },
  mono_white: { ink: "#FFFFFF", sub: "#FFFFFF", accent: "#FFFFFF", bg: "#000000" },
};

const files = {};

for (const [name, t] of Object.entries(themes)) {
  // Isotipo
  files[`isotype-${name}`] = svg(32, 32, isotype(0, 0, 32, t));

  // Horizontal: isotipo + bloque de dos líneas alineado a la altura del símbolo
  {
    const H = 32;
    const main = textPath(sans, "INIMEG", 15.5, 0.02);
    // ANALYTICS ajustado al ancho de INIMEG
    let tr = 0.1;
    let sub = textPath(mono, "ANALYTICS", 6.6, tr);
    for (let i = 0; i < 30; i++) {
      tr += (main.width - sub.width) / (sub.width * 9);
      sub = textPath(mono, "ANALYTICS", 6.6, tr);
    }
    const gx = 32 + 11;
    const w = gx + main.width + 1;
    const body =
      isotype(0, 0, H, t) + main.render(gx, 15.5, t.ink) + sub.render(gx, H, t.sub);
    files[`logo-horizontal-${name}`] = svg(w, H, body);
  }

  // Vertical: isotipo arriba, texto centrado
  {
    const mark = 44;
    const main = textPath(sans, "INIMEG", 15.5, 0.02);
    let tr = 0.1;
    let sub = textPath(mono, "ANALYTICS", 6.6, tr);
    for (let i = 0; i < 30; i++) {
      tr += (main.width - sub.width) / (sub.width * 9);
      sub = textPath(mono, "ANALYTICS", 6.6, tr);
    }
    const w = Math.max(main.width, mark);
    const mx = (w - mark) / 2;
    const tx = (w - main.width) / 2;
    const y1 = mark + 16 + 15.5;
    const y2 = y1 + 9 + 6.6;
    const body = isotype(mx, 0, mark, t) + main.render(tx, y1, t.ink) + sub.render(tx, y2, t.sub);
    files[`logo-vertical-${name}`] = svg(w, y2, body);
  }

  // Wordmark en una línea (navegación, firmas)
  {
    const a = textPath(sans, "INIMEG", 12, 0.02);
    const b = textPath(mono, "ANALYTICS", 8.4, 0.16);
    const gap = 8;
    const body = a.render(0, 12, t.ink) + b.render(a.width + gap, 12, t.sub);
    files[`wordmark-${name}`] = svg(a.width + gap + b.width + 0.5, 12, body);
  }
}

for (const [name, content] of Object.entries(files)) {
  fs.writeFileSync(out("logo/svg", `${name}.svg`), content);
}

// ---------- Favicon y avatares (isotipo sobre plato)
const tile = (size, t, pad) => svg(size, size, isotype(pad, pad, size - pad * 2, t), t.bg);
fs.writeFileSync(out("favicon/icon.svg"), tile(32, themes.dark, 6));
fs.writeFileSync(out("social/avatar-dark.svg"), tile(1080, themes.dark, 300));
fs.writeFileSync(out("social/avatar-light.svg"), tile(1080, themes.light, 300));

// ---------- Portada para LinkedIn / Open Graph
function cover(w, h, t, headline, kicker) {
  const k = textPath(mono, kicker, 15, 0.12);
  const lines = headline.map((l) => textPath(sans, l, 44, -0.01));
  let body = `<rect width="${w}" height="${h}" fill="${t.bg}"/>`;
  // retícula editorial
  for (let x = 80; x < w; x += 80) body += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="${t.ink}" stroke-opacity="0.05"/>`;
  body += isotype(80, 80, 56, t);
  body += k.render(80, h - 80 - lines.length * 66 - 24, t.sub);
  lines.forEach((l, i) => (body += l.render(80, h - 80 - (lines.length - 1 - i) * 66, t.ink)));
  body += `<rect x="${w - 80 - 12}" y="${h - 80 - 12}" width="12" height="12" fill="${t.accent}"/>`;
  return svg(w, h, body);
}
fs.writeFileSync(
  out("social/og-cover-en.svg"),
  cover(1200, 630, themes.dark, ["We build digital products", "that move businesses forward."], "INIMEG ANALYTICS — DIGITAL STUDIO"),
);
fs.writeFileSync(
  out("social/og-cover-es.svg"),
  cover(1200, 630, themes.dark, ["Construimos productos digitales", "que hacen avanzar empresas."], "INIMEG ANALYTICS — ESTUDIO DIGITAL"),
);
fs.writeFileSync(
  out("social/linkedin-banner.svg"),
  cover(1584, 396, themes.dark, ["Software, web y automatización para empresas."], "INIMEG ANALYTICS"),
);

// ---------- PNG
const pngJobs = [
  ...Object.keys(files).filter((n) => !n.startsWith("mono")).map((n) => [`logo/svg/${n}.svg`, `logo/png/${n}.png`, 1200]),
  ["social/avatar-dark.svg", "social/avatar-dark.png", 1080],
  ["social/avatar-light.svg", "social/avatar-light.png", 1080],
  ["social/og-cover-en.svg", "social/og-cover-en.png", 1200],
  ["social/og-cover-es.svg", "social/og-cover-es.png", 1200],
  ["social/linkedin-banner.svg", "social/linkedin-banner.png", 1584],
  ["favicon/icon.svg", "favicon/icon-512.png", 512],
  ["favicon/icon.svg", "favicon/apple-touch-icon.png", 180],
];
for (const [src, dst, width] of pngJobs) {
  await sharp(out(src), { density: 600 }).resize({ width }).png().toFile(out(dst));
}
console.log(`OK: ${Object.keys(files).length} logos + social + favicon`);
