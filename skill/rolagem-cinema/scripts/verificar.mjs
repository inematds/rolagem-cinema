#!/usr/bin/env node
// verificar.mjs — rola a página inteira num navegador sem tela e procura os defeitos que só aparecem entre duas posições.
//
//   node verificar.mjs --url http://127.0.0.1:4600/ --saida conferencia/desktop
//   node verificar.mjs --url ... --saida conferencia/celular --largura 390 --altura 844
//   node verificar.mjs --url ... --saida conferencia/sem-movimento --sem-movimento
//
// Relata (e sai com código 1 se achar algum):
//   rolagem morta ........ trechos de 1 tela ou mais em que rolar não muda nada (exceto data-rc-silencio)
//   contraste abaixo ..... texto que, em algum quadro, fica com contraste menor que 4,5:1 (3:1 se grande)
//   janela incompleta .... texto de cena que nunca chega a aparecer inteiro
//   filme parado ......... vídeo data-rc-filme que não decodificou ou não andou com a rolagem
//   vaza para o lado ..... página mais larga que a tela (barra de rolagem horizontal no celular)
// Gera folha.png (folha de contato com todas as posições) e relatorio.json.
// A folha é para você OLHAR: o script prova que a página funciona, não que ela é boa.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : d; };
const tem = (n) => process.argv.includes(n);

const url = arg("--url");
if (!url) { console.error("uso: node verificar.mjs --url <endereço> [--saida pasta] [--largura 1440 --altura 900] [--sem-movimento] [--passos 4]"); process.exit(2); }
const saida = path.resolve(arg("--saida", "conferencia"));
const largura = parseInt(arg("--largura", "1440"), 10);
const altura = parseInt(arg("--altura", "900"), 10);
const semMov = tem("--sem-movimento");
const passos = parseInt(arg("--passos", "4"), 10);       // fotos por altura de tela
const esperaMax = parseInt(arg("--espera", "1800"), 10);

let chromium, PNG;
try {
  ({ chromium } = await import("playwright-core"));
  ({ PNG } = await import("pngjs"));
} catch {
  console.error(`faltam dependências: rode  cd ${path.dirname(aqui)} && npm install`);
  process.exit(2);
}

function achaChrome() {
  if (arg("--chrome")) return arg("--chrome");
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const cache = path.join(os.homedir(), ".cache", "ms-playwright");
  try {
    const pastas = fs.readdirSync(cache).filter((d) => /^chromium(_headless_shell)?-\d+$/.test(d))
      .sort((a, b) => parseInt(b.split("-").pop()) - parseInt(a.split("-").pop()));
    for (const d of pastas) {
      for (const rel of ["chrome-headless-shell-linux64/chrome-headless-shell", "chrome-headless-shell-linux-arm64/chrome-headless-shell",
        "chrome-linux-arm64/chrome", "chrome-linux/headless_shell",
        "chrome-linux64/chrome", "chrome-linux/chrome", "chrome-mac/Chromium.app/Contents/MacOS/Chromium",
        "chrome-win/chrome.exe"]) {
        const p = path.join(cache, d, rel);
        if (fs.existsSync(p)) return p;
      }
    }
  } catch {}
  for (const p of ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]) if (fs.existsSync(p)) return p;
  return undefined;   // deixa o playwright procurar o dele
}

fs.mkdirSync(path.join(saida, "posicoes"), { recursive: true });
const navegador = await chromium.launch({ executablePath: achaChrome(), args: ["--autoplay-policy=no-user-gesture-required"] });
const contexto = await navegador.newContext({
  viewport: { width: largura, height: altura }, deviceScaleFactor: 1,
  reducedMotion: semMov ? "reduce" : "no-preference",
  hasTouch: largura < 700, isMobile: largura < 700,
});
const pagina = await contexto.newPage();
const errosJs = [];
pagina.on("pageerror", (e) => errosJs.push(String(e)));

await pagina.goto(url, { waitUntil: "load", timeout: 60000 });
await pagina.evaluate(() => document.fonts && document.fonts.ready);
await pagina.waitForTimeout(400);

const titulo = await pagina.title();
const temMotor = await pagina.evaluate(() => !!window.Rolagem);
console.log(`página: "${titulo}"  ${largura}x${altura}${semMov ? "  sem movimento" : ""}`);
if (!temMotor) console.log("FALHA: window.Rolagem não existe (o motor não carregou, ou a porta é de outro site: confira o título acima)");

const alturaTotal = await pagina.evaluate(() => document.documentElement.scrollHeight);
const passo = Math.max(40, Math.round(altura / passos));
const posicoes = [];
for (let y = 0; y < alturaTotal - altura + passo; y += passo) posicoes.push(Math.min(y, alturaTotal - altura));
const unicas = [...new Set(posicoes)];

// ---------- ferramentas de imagem ----------
function decodifica(buf) { return PNG.sync.read(buf); }
function miniatura(png, w = 72, h = 45) {
  const out = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = Math.floor((i + 0.5) * png.width / w), y = Math.floor((j + 0.5) * png.height / h);
    const k = (y * png.width + x) * 4;
    out[j * w + i] = 0.2126 * png.data[k] + 0.7152 * png.data[k + 1] + 0.0722 * png.data[k + 2];
  }
  return out;
}
function diferenca(a, b) { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; }
function lumRel(r, g, b) {
  const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function razao(l1, l2) { const a = Math.max(l1, l2), b = Math.min(l1, l2); return (a + 0.05) / (b + 0.05); }

// ---------- coleta de texto visível (roda na página) ----------
const coletaTexto = () => {
  const itens = [];
  const andar = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
  let el;
  while ((el = andar.nextNode())) {
    const direto = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!direto) continue;
    if (el.closest("[data-rc-decorativo],script,style,noscript")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    let op = 1, misturado = false;
    for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
      const cs = getComputedStyle(a);
      op *= parseFloat(cs.opacity);
      if (cs.mixBlendMode !== "normal" || (cs.filter && cs.filter !== "none")) misturado = true;
      if (cs.visibility === "hidden" || cs.display === "none") op = 0;
    }
    if (op < 0.9 || misturado) continue;
    const cs = getComputedStyle(el);
    const m = cs.color.match(/[\d.]+/g).map(Number);
    if (m.length > 3 && m[3] < 0.5) continue;          // texto vazado (contorno) não se mede aqui
    const tam = parseFloat(cs.fontSize), peso = parseInt(cs.fontWeight, 10) || 400;
    const grande = tam >= 24 || (tam >= 18.66 && peso >= 700);
    // caixas das linhas reais do texto
    const rg = document.createRange(); rg.selectNodeContents(el);
    const cs0 = getComputedStyle(el);
    // recorta pelas caixas dos pais com overflow (texto cortado por um painel não está visível)
    let vis = { l: 0, t: 0, r: innerWidth, b: innerHeight };
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const o = getComputedStyle(a);
      if (o.overflow !== "visible" || o.overflowX !== "visible" || o.overflowY !== "visible") {
        const ra = a.getBoundingClientRect();
        vis = { l: Math.max(vis.l, ra.left), t: Math.max(vis.t, ra.top), r: Math.min(vis.r, ra.right), b: Math.min(vis.b, ra.bottom) };
      }
    }
    const caixas = [...rg.getClientRects()].map((c) => {
      const l = Math.max(c.left, vis.l), t = Math.max(c.top, vis.t), r = Math.min(c.right, vis.r), b = Math.min(c.bottom, vis.b);
      return [l, t, r - l, b - t];
    }).filter((c) => c[2] > 2 && c[3] > 2).slice(0, 12).map((c) => {
      // pontos de amostra da linha; os cobertos por outro elemento (barra fixa, botão) ficam fora da medida
      const pts = [];
      for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) {
        const px = c[0] + (i + 0.5) * c[2] / 9, py = c[1] + (j + 0.5) * c[3] / 5;
        if (px < 0 || py < 0 || px >= innerWidth || py >= innerHeight) continue;   // fora da tela: não aparece
        if (cs0.pointerEvents !== "none") {
          const topo = document.elementFromPoint(px, py);
          if (!topo) continue;
          if (topo && topo !== el && !el.contains(topo) && !topo.contains(el)) continue;
        }
        pts.push([Math.round(px), Math.round(py)]);
      }
      return pts;
    }).filter((pts) => pts.length);
    if (!caixas.length) continue;
    const id = el.tagName.toLowerCase() + ":" + el.textContent.trim().replace(/\s+/g, " ").slice(0, 50);
    itens.push({ id, cor: m.slice(0, 3), grande, caixas });
  }
  return itens;
};

// ---------- passeio ----------
const registros = [];
const piorContraste = new Map();
let anterior = null;
const fotosFolha = [];
const estiloSemTexto = `*{color:transparent!important;-webkit-text-stroke-color:transparent!important;text-shadow:none!important;caret-color:transparent!important;text-decoration-color:transparent!important}`;

for (let n = 0; n < unicas.length; n++) {
  const y = unicas[n];
  await pagina.evaluate((y) => window.scrollTo(0, y), y);
  const t0 = Date.now();
  await pagina.waitForTimeout(60);
  while (Date.now() - t0 < esperaMax) {
    const ok = await pagina.evaluate(() => !window.Rolagem || window.Rolagem.parado());
    if (ok) break;
    await pagina.waitForTimeout(50);
  }
  await pagina.waitForTimeout(90);

  const buf = await pagina.screenshot({ type: "png" });
  const png = decodifica(buf);
  const mini = miniatura(png);
  const silencio = await pagina.evaluate(() => {
    const m = innerHeight / 2;
    return [...document.querySelectorAll("[data-rc-silencio]")].some((e) => { const r = e.getBoundingClientRect(); return r.top <= m && r.bottom >= m; });
  });
  const dif = anterior ? diferenca(mini, anterior) : 99;
  anterior = mini;

  const nomeFoto = `p${String(n).padStart(3, "0")}.jpg`;
  await pagina.screenshot({ type: "jpeg", quality: 70, path: path.join(saida, "posicoes", nomeFoto) });
  fotosFolha.push({ arq: nomeFoto, y });

  // contraste: mede o fundo com o texto apagado, nas caixas das linhas
  const textos = await pagina.evaluate(coletaTexto);
  if (textos.length) {
    const h = await pagina.addStyleTag({ content: estiloSemTexto });
    const fundoPng = decodifica(await pagina.screenshot({ type: "png" }));
    await h.evaluate((e) => e.remove());
    for (const t of textos) {
      const lt = lumRel(...t.cor);
      const razoes = [];
      for (const pts of t.caixas) {
        for (const [x0, y0] of pts) {
          const px = Math.min(fundoPng.width - 1, Math.max(0, x0)), py = Math.min(fundoPng.height - 1, Math.max(0, y0));
          const k = (py * fundoPng.width + px) * 4;
          razoes.push(razao(lt, lumRel(fundoPng.data[k], fundoPng.data[k + 1], fundoPng.data[k + 2])));
        }
      }
      if (razoes.length < 4) continue;
      razoes.sort((a, b) => a - b);
      const r10 = razoes[Math.floor(razoes.length * 0.1)];    // pior 10% do fundo atrás da linha
      const minimo = t.grande ? 3 : 4.5;
      const atual = piorContraste.get(t.id);
      if (!atual || r10 < atual.razao) piorContraste.set(t.id, { razao: +r10.toFixed(2), minimo, y });
    }
  }
  registros.push({ y, dif: +dif.toFixed(2), silencio });
  if (process.stdout.isTTY) process.stdout.write(`\r${n + 1}/${unicas.length}`);
}
if (process.stdout.isTTY) process.stdout.write("\n");

// ---------- rolagem morta: sequências paradas que somam 1 tela ----------
const mortas = [];
let ini = null;
for (let i = 1; i < registros.length; i++) {
  const parado = registros[i].dif < 0.6 && !registros[i].silencio;
  if (parado && ini === null) ini = i - 1;
  if ((!parado || i === registros.length - 1) && ini !== null) {
    const fim = parado ? i : i - 1;
    const px = registros[fim].y - registros[ini].y;
    if (px >= altura) mortas.push({ de: registros[ini].y, ate: registros[fim].y, px });
    ini = null;
  }
}

// ---------- janelas, filmes, largura ----------
const final = await pagina.evaluate(() => ({
  janelas: window.Rolagem ? window.Rolagem.relatorio() : [],
  filmes: [...document.querySelectorAll("video[data-rc-filme]")].map((v) => ({
    src: v.currentSrc.split("/").pop(), pronto: v.readyState, duracao: v.duration,
  })),
  vaza: document.documentElement.scrollWidth > innerWidth + 1,
  larguraPagina: document.documentElement.scrollWidth,
}));
const janelasIncompletas = final.janelas.filter((j) => j.maxV < 0.98);

// o filme andou? rola de novo pelas cenas com vídeo e lê o tempo
const filmesParados = [];
const tempos = await pagina.evaluate(async () => {
  const out = [];
  for (const v of document.querySelectorAll("video[data-rc-filme]")) {
    const dono = v.closest('[data-rc="cena"],[data-rc="bloco"]');
    if (!dono) continue;
    const topo = dono.getBoundingClientRect().top + scrollY;
    const vistos = [];
    for (const f of [0.15, 0.5, 0.85]) {
      scrollTo(0, topo + (dono.offsetHeight - innerHeight) * f);
      await new Promise((r) => setTimeout(r, 900));
      vistos.push(+v.currentTime.toFixed(2));
    }
    out.push({ src: v.currentSrc.split("/").pop(), vistos, pronto: v.readyState });
  }
  return out;
});
for (const t of tempos) {
  const andou = new Set(t.vistos).size > 1;
  if (t.pronto < 2 || (!andou && !semMov)) filmesParados.push(t);
}

const contrasteBaixo = [...piorContraste.entries()].filter(([, v]) => v.razao < v.minimo)
  .map(([id, v]) => ({ texto: id, ...v }));

// ---------- sem movimento: nenhum título pode ficar invisível ----------
const titulosSumidos = semMov ? await pagina.evaluate(() => [...document.querySelectorAll("h1, h2")].filter((h) => {
  let op = 1; for (let e = h; e && e.nodeType === 1; e = e.parentElement) op *= parseFloat(getComputedStyle(e).opacity);
  const cs = getComputedStyle(h);
  return h.textContent.trim() && (op < 0.15 || cs.visibility === "hidden");
}).map((h) => h.tagName.toLowerCase() + ": " + h.textContent.trim().slice(0, 60))) : [];

// ---------- folha de contato ----------
const colunas = largura < 700 ? 8 : 5;
const larguraMini = largura < 700 ? 180 : 300;
const html = `<html><body style="margin:0;background:#111;font:12px system-ui;color:#ccc">
<div style="display:grid;grid-template-columns:repeat(${colunas},${larguraMini}px);gap:6px;padding:6px">
${fotosFolha.map((f) => `<figure style="margin:0"><img src="posicoes/${f.arq}" style="width:${larguraMini}px;display:block"><figcaption>y=${f.y}</figcaption></figure>`).join("")}
</div></body></html>`;
fs.writeFileSync(path.join(saida, "folha.html"), html);
const folha = await contexto.newPage();
await folha.setViewportSize({ width: colunas * (larguraMini + 6) + 6, height: 600 });
await folha.goto("file://" + path.join(saida, "folha.html"));
await folha.waitForTimeout(300);
await folha.screenshot({ path: path.join(saida, "folha.png"), fullPage: true });
await navegador.close();

const relatorio = {
  url, titulo, largura, altura, semMovimento: semMov, alturaTotal, posicoes: unicas.length,
  rolagemMorta: mortas, contrasteBaixo, janelasIncompletas, filmesParados, vaza: final.vaza,
  larguraPagina: final.larguraPagina, errosJs, titulosSumidos, filmes: tempos,
};
fs.writeFileSync(path.join(saida, "relatorio.json"), JSON.stringify(relatorio, null, 2));

console.log(`rolagem morta: ${mortas.length}${mortas.map((m) => `\n  y ${m.de}→${m.ate} (${m.px}px)`).join("")}`);
console.log(`contraste abaixo: ${contrasteBaixo.length}${contrasteBaixo.map((c) => `\n  ${c.razao}:1 (mín ${c.minimo}) em y=${c.y}  ${c.texto}`).join("")}`);
console.log(`janela incompleta: ${janelasIncompletas.length}${janelasIncompletas.map((j) => `\n  ${j.maxV}  ${j.texto}`).join("")}`);
console.log(`filme parado: ${filmesParados.length}${filmesParados.map((f) => `\n  ${f.src} tempos ${f.vistos} pronto=${f.pronto}`).join("")}`);
console.log(`vaza para o lado: ${final.vaza ? "sim (" + final.larguraPagina + "px)" : "não"}`);
console.log(`erros de JavaScript: ${errosJs.length}${errosJs.map((e) => "\n  " + e).join("")}`);
if (semMov) console.log(`título invisível sem movimento: ${titulosSumidos.length}${titulosSumidos.map((t) => "\n  " + t).join("")}`);
console.log(`folha: ${path.join(saida, "folha.png")}`);
const falhou = !temMotor || mortas.length || contrasteBaixo.length || janelasIncompletas.length || filmesParados.length || final.vaza || errosJs.length || titulosSumidos.length;
console.log(falhou ? "resultado: CORRIGIR" : "resultado: ok (agora olhe a folha)");
process.exit(falhou ? 1 : 0);
