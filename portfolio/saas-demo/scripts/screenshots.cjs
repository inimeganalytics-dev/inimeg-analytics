// Capturas para el portfolio + chequeo de errores de consola.
// Uso: npm run build && npm run preview (en otra terminal) && npm run screenshots
const { chromium } = require("playwright");
const path = require("path");
const BASE = process.env.BASE_URL || "http://localhost:3008";
const OUT = process.env.OUT_DIR || path.resolve(__dirname, "../../../documentation/screenshots/saas-demo");
const ROUTES = [["inicio", ""], ["consola", "consola"], ["gimnasio", "g/atlas"], ["clases", "g/atlas/clases"], ["socios", "g/atlas/socios"], ["pagos", "g/fuego/pagos"], ["app-socio", "g/prana/app"], ["ajustes", "g/fuego/ajustes"]];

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
      // Recepción: acceso denegado por cuota vencida
      await page.goto(`${BASE}/#/g/atlas/recepcion`);
      await page.locator("form p button").first().click();
      await page.locator("form ul button").first().click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/desktop-09-recepcion.png` });
      await page.setViewportSize({ width: 1600, height: 1000 });
      await page.goto(`${BASE}/#/g/atlas`);
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${OUT}/cover-1600x1000.png` });
      await page.setViewportSize({ width: 1200, height: 630 });
      await page.goto(`${BASE}/#/`);
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.resolve(__dirname, "../public/og.png"), scale: "css" });
    }
    await page.close();
  }
  await browser.close();
  if (errors.length) { console.error("Errores de consola:", errors); process.exit(1); }
  console.log("Capturas en", OUT);
})();
