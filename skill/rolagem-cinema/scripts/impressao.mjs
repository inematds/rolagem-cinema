#!/usr/bin/env node
// impressao.mjs — trava contra o "site igual ao anterior".
// Compara o plano de um site novo com todos os que você já fez, em 6 dimensões:
//   estrutura · navegacao · abertura · sequencia · fecho · assinatura
// O novo precisa ser diferente em pelo menos 4 das 6 contra CADA site já registrado
// (texto com metade ou mais das palavras importantes em comum conta como igual).
// Se não passar, mude o plano (não o registro).
//
//   node impressao.mjs --plano site/plano.json [--registro impressoes.json] [--registrar]
//   node impressao.mjs --listar [--registro impressoes.json]
import fs from "node:fs";
import path from "node:path";

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : d; };
const tem = (n) => process.argv.includes(n);
const DIM = ["estrutura", "navegacao", "abertura", "sequencia", "fecho", "assinatura"];
const MIN = 4;

const regArq = path.resolve(arg("--registro", "impressoes.json"));
const registro = fs.existsSync(regArq) ? JSON.parse(fs.readFileSync(regArq, "utf8")) : [];

const norm = (v) => String(v || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

// "igual" = mesmo texto, ou metade ou mais das palavras importantes em comum (reescrever a frase não engana a trava)
const VAZIAS = new Set("a o e de da do das dos em no na nos nas com sem um uma para por que se ao the and of with".split(" "));
const palavras = (v) => new Set(norm(v).split(" ").filter((w) => w.length > 2 && !VAZIAS.has(w)));
function parecido(a, b) {
  if (norm(a) === norm(b)) return true;
  const A = palavras(a), B = palavras(b);
  if (!A.size || !B.size) return false;
  let comum = 0; for (const w of A) if (B.has(w)) comum++;
  return comum / Math.min(A.size, B.size) >= 0.5;
}

if (tem("--listar")) {
  if (!registro.length) console.log(`registro vazio (${regArq})`);
  for (const r of registro) console.log(`- ${r.nome}: ${DIM.map((d) => `${d}=${r[d]}`).join(" · ")}`);
  process.exit(0);
}

const planoArq = arg("--plano");
if (!planoArq) { console.error("uso: node impressao.mjs --plano plano.json [--registro impressoes.json] [--registrar]"); process.exit(2); }
const plano = JSON.parse(fs.readFileSync(planoArq, "utf8"));
const faltam = DIM.filter((d) => !norm(plano[d]));
if (faltam.length) { console.error(`plano sem: ${faltam.join(", ")} (preencha antes de conferir)`); process.exit(2); }

let passa = true;
const outros = registro.filter((r) => r.nome !== plano.nome);
if (!outros.length) console.log("registro sem outros sites: primeiro site passa direto");
for (const r of outros) {
  const iguais = DIM.filter((d) => parecido(r[d], plano[d]));
  const dif = DIM.length - iguais.length;
  const ok = dif >= MIN;
  if (!ok) passa = false;
  console.log(`${ok ? "ok  " : "FALHA"} contra ${r.nome}: ${dif} de 6 diferentes${iguais.length ? ` (igual em: ${iguais.join(", ")})` : ""}`);
}
console.log(passa ? "passa" : "não passa: mude o plano nas dimensões iguais");

if (passa && tem("--registrar")) {
  const linha = { nome: plano.nome };
  for (const d of DIM) linha[d] = plano[d];
  linha.data = new Date().toISOString().slice(0, 10);
  const novo = registro.filter((r) => r.nome !== plano.nome).concat([linha]);
  fs.writeFileSync(regArq, JSON.stringify(novo, null, 2) + "\n");
  console.log(`registrado em ${regArq}`);
}
process.exit(passa ? 0 : 1);
