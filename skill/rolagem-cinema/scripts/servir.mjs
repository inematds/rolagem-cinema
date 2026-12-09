#!/usr/bin/env node
// servir.mjs — servidor estático para testar a página (com Range, que o vídeo precisa para avançar com a rolagem)
//   node servir.mjs --raiz <pasta> [--porta 4600] [--rede]
// Sem --rede, só esta máquina enxerga (127.0.0.1). Com --rede, qualquer aparelho da sua rede vê TUDO dentro de --raiz.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > -1 ? process.argv[i + 1] : d; };
const raiz = path.resolve(arg("--raiz", "."));
const porta = parseInt(arg("--porta", "4600"), 10);
const host = process.argv.includes("--rede") ? "0.0.0.0" : "127.0.0.1";

const tipos = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif",
  ".mp4": "video/mp4", ".webm": "video/webm", ".woff2": "font/woff2", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8",
};

const srv = http.createServer((req, res) => {
  let rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let arq = path.join(raiz, rel);
  if (!arq.startsWith(raiz)) { res.writeHead(403).end(); return; }
  try { if (fs.statSync(arq).isDirectory()) arq = path.join(arq, "index.html"); } catch {}
  fs.stat(arq, (err, st) => {
    if (err) { res.writeHead(404, { "content-type": "text/plain" }).end("não encontrado: " + rel); return; }
    const tipo = tipos[path.extname(arq).toLowerCase()] || "application/octet-stream";
    const range = req.headers.range;
    const base = { "content-type": tipo, "accept-ranges": "bytes", "cache-control": "no-cache" };
    if (range) {
      const m = /bytes=(\d*)-(\d*)/.exec(range);
      let ini = m[1] ? parseInt(m[1], 10) : 0, fim = m[2] ? parseInt(m[2], 10) : st.size - 1;
      if (!m[1] && m[2]) { ini = st.size - parseInt(m[2], 10); fim = st.size - 1; }
      if (ini >= st.size) { res.writeHead(416, { "content-range": `bytes */${st.size}` }).end(); return; }
      res.writeHead(206, { ...base, "content-range": `bytes ${ini}-${fim}/${st.size}`, "content-length": fim - ini + 1 });
      fs.createReadStream(arq, { start: ini, end: fim }).pipe(res);
    } else {
      res.writeHead(200, { ...base, "content-length": st.size });
      fs.createReadStream(arq).pipe(res);
    }
  });
});
let tenta = 0;
srv.on("error", (e) => {
  if (e.code === "EADDRINUSE" && tenta < 20) { tenta++; console.log(`porta ${porta + tenta - 1} ocupada, tentando ${porta + tenta}`); srv.listen(porta + tenta, host); }
  else { console.error(e.message); process.exit(1); }
});
srv.on("listening", () => console.log(`servindo ${raiz} em http://${host === "0.0.0.0" ? "<ip-desta-maquina>" : "127.0.0.1"}:${srv.address().port}/`));
srv.listen(porta, host);
