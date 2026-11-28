// Capturas del demo con Playwright (desktop 1440px y móvil 390px).
// Uso: npm run build && npm run start   (en otra terminal)  →  npm run screenshots
// Variables: BASE_URL (por defecto http://localhost:3001)
//            SCREENSHOT_DIR (por defecto ../../documentation/screenshots/corporate-demo)
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const BASE = process.env.BASE_URL ?? "http://localhost:3001";
const OUT = path.resolve(process.env.SCREENSHOT_DIR ?? "../../documentation/screenshots/corporate-demo");

const pages = [
  ["home", "/"],
  ["estudio", "/estudio"],
  ["servicios", "/servicios"],
  ["servicio-detalle", "/servicios/arquitectura"],
  ["proyectos", "/proyectos"],
  ["proyecto-detalle", "/proyectos/casa-tres-patios"],
  ["equipo", "/equipo"],
  ["contacto", "/contacto"],
  ["404", "/pagina-inexistente"],
];

const devices = [
  { name: "desktop", viewport: { width: 1440, height: 900 } },
  { name: "mobile", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

for (const d of devices) {
  for (const scale of [2, 1]) {
    const ctx = await browser.newContext({ viewport: d.viewport, deviceScaleFactor: scale, isMobile: d.isMobile, hasTouch: d.hasTouch });
    const page = await ctx.newPage();
    for (const [name, url] of pages) {
      await page.goto(BASE + url, { waitUntil: "networkidle" });
      // recorrer la página para disparar las animaciones de entrada
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 500) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 50));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(1000);
      if (scale === 2) {
        // primera pantalla en alta densidad (portada / tarjetas)
        await page.screenshot({ path: path.join(OUT, `${name}-${d.name}.png`) });
      } else {
        await page.screenshot({ path: path.join(OUT, `${name}-${d.name}-full.png`), fullPage: true });
      }
    }
    await ctx.close();
  }
  console.log(`✓ ${d.name}`);
}

await browser.close();
console.log(`Capturas en ${OUT}`);
