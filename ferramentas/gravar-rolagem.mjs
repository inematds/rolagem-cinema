// gravar-rolagem.mjs — grava um exemplo sendo rolado devagar (para o guia). Interno.
//   node ferramentas/gravar-rolagem.mjs <url> <saida-sem-extensao> [largura altura segundos]
import { createRequire } from "node:module";
import fs from "node:fs"; import path from "node:path";
const require = createRequire(new URL("../skill/rolagem-cinema/package.json", import.meta.url));
const { chromium } = require("playwright-core");
const [url, saida, L = "1280", A = "800", S = "16"] = process.argv.slice(2);
const exe = fs.readdirSync(path.join(process.env.HOME, ".cache/ms-playwright")).filter(d => d.startsWith("chromium_headless_shell")).sort().pop();
const browser = await chromium.launch({ executablePath: path.join(process.env.HOME, ".cache/ms-playwright", exe, "chrome-headless-shell-linux-arm64/chrome-headless-shell") });
const dir = saida + "-tmp"; fs.mkdirSync(dir, { recursive: true });
const ctx = await browser.newContext({ viewport: { width: +L, height: +A }, recordVideo: { dir, size: { width: +L, height: +A } } });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: "networkidle" }); await page.waitForTimeout(1200);
const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const ms = +S * 1000, passo = 1000 / 30;
for (let t = 0; t <= ms; t += passo) {
  const f = t / ms, e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
  await page.evaluate(y => scrollTo(0, y), Math.round(total * e));
  await page.waitForTimeout(passo);
}
await page.waitForTimeout(800);
const v = await page.video().path(); await ctx.close(); await browser.close();
fs.renameSync(v, saida + ".webm"); fs.rmSync(dir, { recursive: true, force: true });
console.log("ok", saida + ".webm", total, "px");
