// Capturas para el portfolio + chequeo de errores de consola.
// Uso: npm run build && npm run preview (en otra terminal) && npm run screenshots
const { chromium } = require("playwright");
const path = require("path");
const BASE = process.env.BASE_URL || "http://localhost:3009";
const OUT = process.env.OUT_DIR || path.resolve(__dirname, "../../../documentation/screenshots/field-demo");
const ROUTES = [["despacho", "oficina"], ["ordenes", "oficina/ordenes"], ["tecnico", "tecnico/t1"]];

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
    // Orden en curso cargada sin conexión, con firma
    await page.goto(`${BASE}/#/tecnico/t1`);
    await page.locator("a[href^='#/tecnico/t1/']").filter({ hasText: "asignada" }).first().click();
    await page.getByRole("button", { name: "▶ Iniciar trabajo" }).click();
    if (kind === "desktop") await page.getByRole("switch", { name: "Simular sin conexión" }).click();
    for (const cb of (await page.locator("input[type=checkbox]").all()).slice(0, 5)) await cb.check();
    await page.getByPlaceholder("Qué encontraste y qué hiciste").fill("Pérdida de gas en abocardado de la unidad exterior. Se rehízo la unión, prueba de estanqueidad y recarga.");
    await page.getByLabel("Material").selectOption("gas410"); await page.getByRole("button", { name: "Agregar", exact: true }).click();
    const signer = page.getByLabel("Nombre de quien firma"); if (!(await signer.inputValue())) await signer.fill("Mariela Sosa (encargada)");
    await page.locator("canvas").scrollIntoViewIfNeeded();
    const box = await page.locator("canvas").boundingBox();
    await page.mouse.move(box.x + 30, box.y + 90); await page.mouse.down();
    for (let i = 0; i < 14; i++) await page.mouse.move(box.x + 40 + i * 17, box.y + 35 + ((i * 37) % 70));
    await page.mouse.up();
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/${kind}-04-orden-en-curso.png` });
    if (kind === "desktop") {
      await page.goto(`${BASE}/#/oficina/ordenes?estado=finalizada`);
      await page.locator("tbody tr").first().click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/desktop-05-detalle-orden.png` });
      await page.goto(`${BASE}/#/oficina/ordenes?estado=finalizada`);
      await page.locator("a", { hasText: "PDF" }).first().click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}/desktop-06-informe-pdf.png`, fullPage: true });
      await page.setViewportSize({ width: 1600, height: 1000 });
      await page.goto(`${BASE}/#/oficina`);
      await page.waitForTimeout(600);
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
