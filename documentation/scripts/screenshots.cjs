// Capturas de pantalla con Playwright.
// Uso: node documentation/scripts/screenshots.cjs <baseUrl> <outDir> <ruta1> [ruta2...]
// Genera <nombre>-desktop.png (1440px) y <nombre>-mobile.png (390px) por ruta.
const { chromium, devices } = require("playwright");
const fs = require("fs");
const path = require("path");

(async () => {
  const [base, outDir, ...routes] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const full = process.env.FULL !== "0";
  for (const [kind, opts] of [
    ["desktop", { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }],
    ["mobile", { ...devices["iPhone 13"] }],
  ]) {
    const ctx = await browser.newContext({ ...opts, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    for (const r of routes) {
      await page.goto(base + r, { waitUntil: "networkidle" });
      await page.evaluate(() => document.querySelectorAll("[data-reveal]").forEach((e) => e.classList.add("is-visible")));
      await page.waitForTimeout(300);
      const name = (r.replace(/^\//, "").replace(/[\/?=&]+/g, "_") || "home");
      await page.screenshot({ path: path.join(outDir, `${name}-${kind}.png`), fullPage: full });
    }
    await ctx.close();
  }
  await browser.close();
})();
