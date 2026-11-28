// Capturas para el portfolio + chequeo de errores de consola.
// Uso: npm run build && npm run preview (en otra terminal) && npm run screenshots
const { chromium } = require("playwright");
const path = require("path");
const BASE = process.env.BASE_URL || "http://localhost:3010";
const OUT = process.env.OUT_DIR || path.resolve(__dirname, "../../../documentation/screenshots/modernization-demo");
const ROUTES = [["panel", ""], ["importar", "importar"], ["plan", "plan"], ["ordenes", "pedidos"], ["planta", "planta"], ["panel-despues", ""]];

(async () => {
  const fs = require("fs");
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const errors = [];
  for (const [kind, viewport] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(`${BASE}/#/`); await page.evaluate(() => localStorage.clear()); await page.reload();
    for (const [i, [name, r]] of ROUTES.entries()) {
      await page.goto(`${BASE}/#/${r}`);
      await page.waitForTimeout(500);
      if (name === "importar") {
        await page.getByText("Usar la planilla de ejemplo").click();
        await page.waitForTimeout(700);
      }
      await page.screenshot({ path: `${OUT}/${kind}-${String(i + 1).padStart(2, "0")}-${name}.png`, fullPage: kind === "desktop" });
      if (name === "importar") {
        // Completa la fila sin producto conocido y crea las órdenes
        const rows = page.locator("tbody tr"); const n = await rows.count();
        for (let k = 0; k < n; k++) {
          const r2 = rows.nth(k); if (!(await r2.locator("input[type=checkbox]").isChecked()) && (await r2.locator("select").inputValue())) continue;
          const sel = r2.locator("select"); if (!(await sel.inputValue())) await sel.selectOption({ index: 5 });
          const q = r2.locator("input[type=number]"); if (!(await q.inputValue())) await q.fill("30");
          const d = r2.locator("input[type=date]"); if (!(await d.inputValue())) await d.fill("2026-12-18");
        }
        await page.locator("button", { hasText: "órdenes de producción" }).click();
        await page.waitForTimeout(500);
      }
    }
    if (kind === "desktop") {
      // Detalle de una orden importada
      await page.goto(`${BASE}/#/pedidos`); await page.waitForTimeout(400);
      await page.locator("tbody tr", { hasText: "planilla" }).first().click(); await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/desktop-07-orden.png` });
      await page.setViewportSize({ width: 1600, height: 1000 });
      await page.goto(`${BASE}/#/plan`);
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${OUT}/cover-1600x1000.png` });
      await page.setViewportSize({ width: 1200, height: 630 });
      await page.goto(`${BASE}/#/plan`);
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.resolve(__dirname, "../public/og.png"), scale: "css" });
    }
    await page.close();
  }
  await browser.close();
  if (errors.length) { console.error("Errores de consola:", errors); process.exit(1); }
  console.log("Capturas en", OUT);
})();
