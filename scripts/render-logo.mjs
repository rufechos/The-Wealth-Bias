// Convierte brand/logo.svg en out/logo.png (800x800) y brand/logo.png.
// Requiere Playwright (ya instalado en la nube).
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const load = () => {
  const local = createRequire(import.meta.url);
  try {
    return local("playwright");
  } catch {
    return local(join(execFileSync("npm", ["root", "-g"]).toString().trim(), "playwright"));
  }
};

const browser = await load().chromium.launch();
const page = await browser.newPage({ viewport: { width: 800, height: 800 } });
await page.setContent(`<body style="margin:0">${readFileSync("brand/logo.svg", "utf8")}</body>`);
mkdirSync("out", { recursive: true });
await page.screenshot({ path: "out/logo.png" });
await browser.close();
copyFileSync("out/logo.png", "brand/logo.png");
