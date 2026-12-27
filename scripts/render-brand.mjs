// Genera el logo (800x800) y el banner (2560x1440) en brand/ y los copia a out/.
// Requiere Playwright (ya instalado en la nube).
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const load = () => {
  const local = createRequire(import.meta.url);
  try {
    return local("playwright");
  } catch {
    return local(join(execFileSync("npm", ["root", "-g"]).toString().trim(), "playwright"));
  }
};

const browser = await load().chromium.launch();
mkdirSync("out", { recursive: true });

for (const [source, name, width, height] of [
  ["brand/logo.svg", "logo.png", 800, 800],
  ["brand/banner.html", "banner.png", 2560, 1440],
]) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(pathToFileURL(source).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `brand/${name}` });
  copyFileSync(`brand/${name}`, `out/${name}`);
}
await browser.close();
