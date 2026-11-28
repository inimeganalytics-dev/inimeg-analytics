// Capturas para el portfolio + chequeo de errores de consola.
// Uso: npm run build && npm run preview (en otra terminal) && npm run screenshots
const { chromium } = require("playwright");
const path = require("path");
const BASE = process.env.BASE_URL || "http://localhost:3006";
const OUT = process.env.OUT_DIR || path.resolve(__dirname, "../../../documentation/screenshots/realestate-demo");
const ROUTES = [["inicio", ""], ["listado", "propiedades?op=venta"], ["ficha", "propiedad/p3"], ["crm", "crm"], ["crm-propiedades", "crm/propiedades"], ["crm-metricas", "crm/metricas"]];

(async () => {
  const fs = require("fs");
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const errors = [];
  for (const [kind, viewport] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    for (const [i, [name, r]] of ROUTES.entries()) {
      await page.goto(`${BASE}/#/${r}`);
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${OUT}/${kind}-${String(i + 1).padStart(2, "0")}-${name}.png`, fullPage: kind === "desktop" });
    }
    if (kind === "desktop") {
      await page.setViewportSize({ width: 1600, height: 1000 });
      await page.goto(`${BASE}/#/`);
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${OUT}/cover-1600x1000.png` });
      await page.setViewportSize({ width: 1200, height: 630 });
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.resolve(__dirname, "../public/og.png"), scale: "css" });
    }
    await page.close();
  }
  await browser.close();
  if (errors.length) { console.error("Errores de consola:", errors); process.exit(1); }
  console.log("Capturas en", OUT);
})();
