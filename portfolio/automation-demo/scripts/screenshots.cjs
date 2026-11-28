// Capturas para el portfolio + chequeo de errores de consola.
// Uso: npm run build && npm run preview (en otra terminal) && npm run screenshots
const { chromium } = require("playwright");
const path = require("path");
const BASE = process.env.BASE_URL || "http://localhost:3007";
const OUT = process.env.OUT_DIR || path.resolve(__dirname, "../../../documentation/screenshots/automation-demo");
const ROUTES = [["panel", ""], ["flujos", "flujos"], ["editor", "flujos/f1"], ["ejecuciones", "ejecuciones"], ["comprobantes", "comprobantes"], ["vencimientos", "vencimientos"], ["clientes", "clientes"], ["integraciones", "integraciones"]];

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
      // Flujo ejecutándose y su registro
      await page.goto(`${BASE}/#/flujos/f1`);
      await page.getByRole("button", { name: "▶ Ejecutar ahora" }).click();
      await page.getByText("Ejecución terminada").waitFor({ timeout: 15000 });
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/desktop-09-ejecucion.png` });
      await page.getByRole("button", { name: "Ver registro completo" }).click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/desktop-10-registro.png` });
      await page.keyboard.press("Escape");
      // Conciliación real con el extracto de ejemplo
      await page.goto(`${BASE}/#/conciliacion`);
      await page.getByRole("button", { name: /Conciliar con el extracto/ }).click();
      await page.getByText("Ejecución terminada").waitFor({ timeout: 15000 });
      await page.waitForTimeout(400);
      await page.getByRole("button", { name: "Cerrar" }).first().click();
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${OUT}/desktop-11-conciliacion.png`, fullPage: true });
      await page.setViewportSize({ width: 1600, height: 1000 });
      await page.goto(`${BASE}/#/flujos/f1`);
      await page.getByRole("button", { name: "▶ Ejecutar ahora" }).click();
      await page.getByText("Ejecución terminada").waitFor({ timeout: 15000 });
      await page.waitForTimeout(400);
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
