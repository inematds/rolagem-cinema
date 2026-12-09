#!/usr/bin/env node
// escolher.mjs — a conversa de começo, no terminal. Para quem tem dúvida: cada pergunta mostra as opções
// numeradas e aceita "não sei" (enter vazio = a sugestão). No fim cria a pasta do site com BRIEF.md,
// plano.json, o motor e a página modelo.
//
//   node escolher.mjs                          (pergunta tudo)
//   node escolher.mjs --respostas resp.json    (sem perguntar: lê as respostas de um arquivo)
//   node escolher.mjs --cardapio               (só mostra as opções)
//   opções: --pasta <onde criar>  (padrão: ./sites)   --so-brief (não copia motor nem modelo)
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raizSkill = path.dirname(aqui);
const C = JSON.parse(fs.readFileSync(path.join(raizSkill, "cardapio", "cardapio.json"), "utf8"));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : d; };
const tem = (n) => process.argv.includes(n);
const acha = (lista, id) => lista.find((x) => x.id === id);

if (tem("--cardapio")) {
  const bloco = (t, l, f) => { console.log(`\n${t}`); l.forEach((x, i) => console.log(`  ${i + 1}. ${f(x)}`)); };
  bloco("FORMATOS (o que você quer fazer)", C.formatos, (x) => `${x.nome}  → ${acha(C.estruturas, x.estrutura).nome}`);
  bloco("ESTRUTURAS", C.estruturas, (x) => `${x.nome}: ${x.serve}${x.exemplo ? `  [exemplo: exemplos/${x.exemplo}]` : ""}`);
  bloco("MUNDOS VISUAIS", C.mundos, (x) => x.nome);
  bloco("ESTÉTICAS", C.esteticas, (x) => x.nome);
  bloco("GERADORES", C.geradores, (x) => x.nome);
  bloco("FONTES", C.fontes, (x) => `${x.clima}: ${x.titulo} + ${x.texto}`);
  process.exit(0);
}

let R = {};
const arqResp = arg("--respostas");
if (arqResp) R = JSON.parse(fs.readFileSync(arqResp, "utf8"));
// fila de linhas: funciona digitando no terminal e também com respostas vindas por pipe
let rl = null;
if (!arqResp) {
  const fila = [], esperando = [];
  let fechado = false;
  const leitor = readline.createInterface({ input: process.stdin, terminal: false });
  leitor.on("line", (l) => (esperando.length ? esperando.shift()(l) : fila.push(l)));
  leitor.on("close", () => { fechado = true; while (esperando.length) esperando.shift()(""); });
  rl = {
    question(t) {
      process.stdout.write(t);
      if (fila.length) return Promise.resolve(fila.shift());
      if (fechado) return Promise.resolve("");
      return new Promise((r) => esperando.push(r));
    },
    close() { leitor.close(); },
  };
}

async function texto(chave, pergunta, padrao = "") {
  if (rl) {
    const r = (await rl.question(`\n${pergunta}${padrao ? ` [${padrao}]` : ""}\n> `)).trim();
    R[chave] = r || padrao;
  } else R[chave] = R[chave] || padrao;
  return R[chave];
}
async function menu(chave, pergunta, lista, nome, sugestao) {
  if (rl) {
    console.log(`\n${pergunta}`);
    lista.forEach((x, i) => console.log(`  ${i + 1}. ${nome(x)}${x.id === sugestao ? "   ← sugestão" : ""}`));
    console.log("  (enter ou \"não sei\" = sugestão)");
    const r = (await rl.question("> ")).trim().toLowerCase();
    const n = parseInt(r, 10);
    R[chave] = n >= 1 && n <= lista.length ? lista[n - 1].id : sugestao;
  } else R[chave] = R[chave] || sugestao;
  if (!acha(lista, R[chave])) { console.error(`resposta inválida para ${chave}: ${R[chave]}\nopções aceitas: ${lista.map((o) => o.id).join(", ")} (cardapio/cardapio.json)`); process.exit(2); }
  return acha(lista, R[chave]);
}

console.log("rolagem-cinema · conversa de começo. Responda com as suas palavras; nas listas, o número.");
const oque = await texto("oque", "1. O que é e para quem? (uma ou duas frases suas)");
const crer = await texto("crer", "2. O que a pessoa precisa acreditar quando chegar no fim? (uma frase)");
const acao = await texto("acao", "3. Qual é a UMA ação que ela faz no fim? (o texto do botão)", "Falar com a gente");
const formato = await menu("formato", "4. Qual é o formato?", C.formatos, (x) => x.nome, "produto");
const estrutura = await menu("estrutura", "5. Estrutura da página:", C.estruturas, (x) => `${x.nome} — ${x.serve}`, formato.estrutura);
const sugereMundo = estrutura.midia === "nenhuma" ? "nenhum" : formato.mundo;
const mundo = await menu("mundo", "6. Mundo visual (como as imagens parecem):", C.mundos, (x) => x.nome, sugereMundo);
const estetica = await menu("estetica", "7. Estética (o quanto fugir do premium mínimo):", C.esteticas, (x) => x.nome, estrutura.id === "poster-tipografico" ? "brutalista" : "premium-minimo");
const vibe = await texto("vibe", "8. O clima em 3 a 5 palavras e até 3 referências de qualquer meio (filme, disco, revista, loja). Não vale citar site.", "");
const momento = await texto("momento", "9. Qual é o UM momento que a pessoa deve lembrar e contar para alguém? (vira o pico)", "");
const nunca = await texto("nunca", "10. Uma coisa que este site deveria fazer e você nunca viu em outro site (vira a assinatura). Pode deixar em branco.", "");
const sugereGerador = mundo.id === "nenhum" ? "codigo" : "codex";
const gerador = await menu("gerador", "11. De onde vêm as imagens e vídeos?", C.geradores, (x) => x.nome, sugereGerador);
const ativos = await texto("ativos", "12. O que você já tem? (logo, cores, fotos, vídeos, guia de marca, ou \"nada\")", "nada");
const nome = await texto("nome", "13. Nome da pasta do site (sem espaço):", (oque.split(/[ ,.]/)[0] || "meu-site").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9-]/g, "") || "meu-site");
if (rl) rl.close();

const pasta = path.resolve(arg("--pasta", "sites"), nome);
if (fs.existsSync(path.join(pasta, "BRIEF.md"))) { console.error(`já existe ${pasta}/BRIEF.md (não sobrescrevo; apague ou escolha outro nome)`); process.exit(1); }
fs.mkdirSync(path.join(pasta, "ativos"), { recursive: true });

const curto = (p) => { const r = path.relative(process.cwd(), p); return r.startsWith("../..") ? p : r; };
const hoje = new Date().toISOString().slice(0, 10);
const brief = `# BRIEF — ${nome}

> Gerado pela conversa de começo em ${hoje}. As respostas estão como a pessoa escreveu.
> O que ainda falta escolher está marcado como pendente abaixo; a skill completa no passo 2, antes de qualquer imagem.

## A conversa
1. **O que é e para quem:** ${oque || "(a decidir)"}
2. **O que precisa acreditar no fim:** ${crer || "(a decidir)"}
3. **A ação:** ${acao}
4. **Formato:** ${formato.nome}
5. **Estrutura:** ${estrutura.nome} (${estrutura.serve})${estrutura.exemplo ? ` · veja exemplos/${estrutura.exemplo}` : ""}
6. **Mundo visual:** ${mundo.nome}${mundo.estilo ? `\n   - Frase de estilo (igual em todo pedido ao gerador): "${mundo.estilo}"` : ""}
7. **Estética:** ${estetica.nome}
8. **Clima e referências:** ${vibe || "(a decidir)"}
9. **O momento para lembrar (pico):** ${momento || "(a decidir)"}
10. **O que nunca viu em outro site (semente da assinatura):** ${nunca || "(a decidir)"}
11. **Gerador:** ${gerador.nome}
12. **O que já existe:** ${ativos}

## Jornada (4 a 7 passos: o que a pessoa sabe ou sente em cada um)
1. (a decidir)

## Curva de sentimento (uma linha por seção: emoção, e o que na tela causa)
1. (a decidir)

## O pico
- Frase que a pessoa diria a um amigo: ${momento || "(a decidir)"}
- Em qual seção: (a decidir)

## "É o site onde ___."
(a decidir)

## Silêncios propositais
(nenhum ainda)
`;
fs.writeFileSync(path.join(pasta, "BRIEF.md"), brief);

const plano = {
  nome, estrutura: estrutura.nome.toLowerCase(),
  navegacao: "(a decidir)", abertura: "(a decidir)", sequencia: "(a decidir)", fecho: "(a decidir)", assinatura: nunca || "(a decidir)",
  estilo: { mundo: mundo.nome, estetica: estetica.nome, fontes: "(a decidir)" },
  gerador: gerador.nome, pico: momento, frase: "",
};
fs.writeFileSync(path.join(pasta, "plano.json"), JSON.stringify(plano, null, 2) + "\n");
fs.writeFileSync(path.join(pasta, "respostas.json"), JSON.stringify(R, null, 2) + "\n");

if (!tem("--so-brief")) {
  fs.mkdirSync(path.join(pasta, "motor"), { recursive: true });
  for (const f of ["rolagem.js", "rolagem.css"]) fs.copyFileSync(path.join(raizSkill, "motor", f), path.join(pasta, "motor", f));
  const idx = path.join(pasta, "index.html");
  if (!fs.existsSync(idx)) {
    let modelo = fs.readFileSync(path.join(raizSkill, "modelos", "pagina.html"), "utf8");
    modelo = modelo.replaceAll("{{ACAO}}", acao).replaceAll("{{NOME}}", nome);
    fs.writeFileSync(idx, modelo);
  }
}

console.log(`\npronto: ${pasta}
  BRIEF.md     a conversa + o que falta decidir (jornada, curva, pico)
  plano.json   preencha navegacao/abertura/sequencia/fecho/assinatura e rode:
               node ${curto(path.join(aqui, "impressao.mjs"))} --plano ${curto(path.join(pasta, "plano.json"))} --registro impressoes.json
  respostas.json  para refazer sem perguntar: --respostas
${tem("--so-brief") ? "" : "  motor/ e index.html (página modelo) já copiados\n"}`);
