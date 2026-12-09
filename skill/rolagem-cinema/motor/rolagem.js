/*!
 * rolagem.js — motor do kit rolagem-cinema (INEMA.CLUB, licença MIT)
 *
 * A rolagem vira linha do tempo. O motor não cria a página: ele lê atributos
 * data-rc-* do seu HTML e escreve variáveis CSS (--p, --q, --v, --mx, --my)
 * que o seu CSS usa para mover as coisas. Sem dependências.
 *
 * Peças (veja cardapio/efeitos.md):
 *   data-rc="cena"        seção presa; o palco (.rc-palco) fica parado e --p vai de 0 a 1
 *   data-rc="bloco"       seção comum; --p de 0 (entra embaixo) a 1 (sai em cima)
 *   data-rc-janela="a b"  dentro de uma cena: --q (0..1 entre a e b) e --v (visibilidade)
 *   data-rc-fica          com janela: depois de entrar, não some mais
 *   data-rc-filme         <video> ou <canvas data-rc-quadros> que anda com a rolagem
 *   data-rc-trecho="a b"  em filme, trilho e contador: em que parte da cena (0..1) ele anda
 *   data-rc-trilho        faixa que corre para o lado enquanto a cena desce
 *   data-rc-prof="0.3"    camada: desloca com a rolagem e com o ponteiro (profundidade)
 *   data-rc-contador      número que sobe até data-rc-ate (só número real)
 *   data-rc-palavras      quebra o texto em palavras que entram uma a uma
 *   data-rc-entra         aparece uma vez ao entrar na tela (classe rc-visto)
 *   data-rc-fundo="#hex"  cor do fundo da página enquanto este trecho está no meio da tela
 *   data-rc-inclina       inclina com o ponteiro
 *   data-rc-ima           puxa em direção ao ponteiro (botão)
 *   data-rc-luz           escreve --lx/--ly (0..1) com a posição do ponteiro
 *   data-rc-silencio      trecho de pausa proposital (o verificador não acusa)
 *
 * Eventos: cada peça com --p dispara "rc:progresso" (detail.p) quando muda.
 * API: window.Rolagem.ao(el, fn)  ·  Rolagem.atualizar()  ·  Rolagem.semMovimento
 */
(function () {
  "use strict";

  var raiz = document.documentElement;
  var semMov = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    raiz.hasAttribute("data-rc-sem-movimento");
  var toque = window.matchMedia("(pointer: coarse)").matches;
  if (semMov) raiz.setAttribute("data-rc-sem-movimento", "");
  raiz.classList.add("rc-ligado");

  var SUAVE = toque ? 0.22 : 0.13;      // quanto do caminho anda por quadro
  var pecas = [];                        // tudo que tem --p
  var janelas = [];                      // elementos com janela dentro de cenas
  var filmes = [];
  var trilhos = [];
  var camadas = [];
  var contadores = [];
  var fundos = [];
  var ouvintes = new WeakMap();
  var alturaTela = window.innerHeight;
  var ponteiro = { x: 0.5, y: 0.5, ax: 0.5, ay: 0.5 };
  var sujo = true;

  function limita(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mistura(a, b, t) { return a + (b - a) * t; }
  function suaviza(t) { return t * t * (3 - 2 * t); }

  // ---------- leitura da marcação ----------

  function prepara() {
    document.querySelectorAll('[data-rc="cena"],[data-rc="bloco"]').forEach(function (el) {
      var cena = el.getAttribute("data-rc") === "cena";
      if (cena) {
        var h = parseFloat(el.getAttribute("data-rc-altura") || "300");
        el.style.setProperty("--rc-altura", (semMov ? 100 : h) + "vh");
      }
      pecas.push({ el: el, cena: cena, alvo: 0, atual: 0, ultimo: -1 });
    });

    document.querySelectorAll("[data-rc-janela]").forEach(function (el) {
      var par = el.getAttribute("data-rc-janela").trim().split(/\s+/).map(parseFloat);
      var dono = el.closest('[data-rc="cena"],[data-rc="bloco"]');
      if (!dono) return;
      janelas.push({
        el: el, dono: dono, a: par[0] || 0, b: par.length > 1 ? par[1] : 1,
        fica: el.hasAttribute("data-rc-fica"), maxV: 0
      });
    });

    document.querySelectorAll("[data-rc-filme]").forEach(function (el) {
      var dono = el.closest('[data-rc="cena"],[data-rc="bloco"]');
      var f = { el: el, dono: dono, tempo: 0, quadros: null, total: 0, ultimoQuadro: -1 };
      if (el.tagName === "VIDEO") {
        el.muted = true; el.playsInline = true; el.pause();
        el.setAttribute("preload", "auto");
        // alguns celulares só liberam o decodificador depois de um play()
        var p = el.play(); if (p && p.then) p.then(function () { el.pause(); }).catch(function () {});
      } else if (el.tagName === "CANVAS" && el.hasAttribute("data-rc-quadros")) {
        carregaQuadros(f);
      }
      filmes.push(f);
    });

    document.querySelectorAll("[data-rc-trilho]").forEach(function (el) {
      trilhos.push({ el: el, dono: el.closest('[data-rc="cena"]') });
    });

    document.querySelectorAll("[data-rc-prof]").forEach(function (el) {
      camadas.push({
        el: el, prof: parseFloat(el.getAttribute("data-rc-prof")) || 0,
        dono: el.closest('[data-rc="cena"],[data-rc="bloco"]')
      });
    });

    document.querySelectorAll("[data-rc-contador]").forEach(function (el) {
      var ate = parseFloat(el.getAttribute("data-rc-ate") || el.textContent.replace(/\D/g, ""));
      var casas = parseInt(el.getAttribute("data-rc-casas") || "0", 10);
      el.setAttribute("aria-label", formata(ate, casas));
      contadores.push({ el: el, ate: ate, casas: casas, dono: el.closest('[data-rc="cena"],[data-rc="bloco"]') });
    });

    document.querySelectorAll("[data-rc-palavras]").forEach(quebraPalavras);

    document.querySelectorAll("[data-rc-fundo]").forEach(function (el) {
      fundos.push({ el: el, cor: hexParaRgb(el.getAttribute("data-rc-fundo")) });
    });

    var vistos = document.querySelectorAll("[data-rc-entra]");
    if (semMov || !("IntersectionObserver" in window)) {
      vistos.forEach(function (el) { el.classList.add("rc-visto"); });
    } else {
      var io = new IntersectionObserver(function (itens) {
        itens.forEach(function (it) {
          if (it.isIntersecting) { it.target.classList.add("rc-visto"); io.unobserve(it.target); }
        });
      }, { rootMargin: "0px 0px -12% 0px" });
      vistos.forEach(function (el) { io.observe(el); });
    }

    preparaPonteiro();
  }

  function formata(n, casas) {
    return n.toLocaleString(document.documentElement.lang || "pt-BR", {
      minimumFractionDigits: casas, maximumFractionDigits: casas
    });
  }

  function quebraPalavras(el) {
    var texto = el.textContent.trim().replace(/\s+/g, " ");
    el.setAttribute("aria-label", texto);
    el.textContent = "";
    var palavras = texto.split(" ");
    palavras.forEach(function (w, i) {
      var s = document.createElement("span");
      s.className = "rc-palavra";
      s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--i", i);
      s.style.setProperty("--n", palavras.length);
      s.textContent = w;
      el.appendChild(s);
      if (i < palavras.length - 1) el.appendChild(document.createTextNode(" "));
    });
  }

  function hexParaRgb(h) {
    h = (h || "#000").replace("#", "");
    if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join("");
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function carregaQuadros(f) {
    var molde = f.el.getAttribute("data-rc-quadros");          // ex.: quadros/%03d.webp
    var total = parseInt(f.el.getAttribute("data-rc-total") || "0", 10);
    f.total = total; f.quadros = new Array(total);
    var ctx = f.el.getContext("2d");
    for (var i = 0; i < total; i++) {
      (function (i) {
        var img = new Image();
        img.decoding = "async";
        img.src = molde.replace(/%0(\d)d/, function (_, d) { return String(i + 1).padStart(+d, "0"); });
        img.onload = function () {
          f.quadros[i] = img;
          if (i === 0) { f.el.width = img.naturalWidth; f.el.height = img.naturalHeight; ctx.drawImage(img, 0, 0); }
        };
      })(i);
    }
    f.ctx = ctx;
  }

  // ---------- ponteiro ----------

  function preparaPonteiro() {
    if (toque || semMov) return;
    window.addEventListener("pointermove", function (e) {
      ponteiro.x = e.clientX / window.innerWidth;
      ponteiro.y = e.clientY / window.innerHeight;
      sujo = true;
    }, { passive: true });

    document.querySelectorAll("[data-rc-luz]").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--lx", ((e.clientX - r.left) / r.width).toFixed(3));
        el.style.setProperty("--ly", ((e.clientY - r.top) / r.height).toFixed(3));
      });
    });

    document.querySelectorAll("[data-rc-inclina]").forEach(function (el) {
      var forca = parseFloat(el.getAttribute("data-rc-inclina") || "8");
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--ix", (-y * forca).toFixed(2) + "deg");
        el.style.setProperty("--iy", (x * forca).toFixed(2) + "deg");
      });
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--ix", "0deg"); el.style.setProperty("--iy", "0deg");
      });
    });

    document.querySelectorAll("[data-rc-ima]").forEach(function (el) {
      var raio = parseFloat(el.getAttribute("data-rc-ima") || "90");
      window.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy);
        var t = d < raio + r.width / 2 ? 0.28 : 0;
        el.style.setProperty("--ima-x", (dx * t).toFixed(1) + "px");
        el.style.setProperty("--ima-y", (dy * t).toFixed(1) + "px");
      }, { passive: true });
    });
  }

  // ---------- medida ----------

  function mede() {
    alturaTela = window.innerHeight;
    pecas.forEach(function (pc) {
      var r = pc.el.getBoundingClientRect();
      var p;
      if (pc.cena) {
        var curso = r.height - alturaTela;
        p = curso > 0 ? -r.top / curso : (r.top <= 0 ? 1 : 0);
      } else {
        p = (alturaTela - r.top) / (r.height + alturaTela);
      }
      pc.alvo = limita(p, 0, 1);
      if (semMov) pc.alvo = 1;
    });
    sujo = true;
  }

  // ---------- quadro ----------

  function quadro() {
    var mexeu = false;

    pecas.forEach(function (pc) {
      var d = pc.alvo - pc.atual;
      pc.atual = Math.abs(d) < 0.0004 || semMov ? pc.alvo : pc.atual + d * SUAVE;
      if (pc.atual !== pc.ultimo) {
        mexeu = true;
        pc.ultimo = pc.atual;
        pc.el.style.setProperty("--p", pc.atual.toFixed(4));
        pc.el.dispatchEvent(new CustomEvent("rc:progresso", { detail: { p: pc.atual } }));
        var fs = ouvintes.get(pc.el);
        if (fs) fs.forEach(function (fn) { fn(pc.atual); });
      }
    });

    if (mexeu || sujo) {
      janelas.forEach(atualizaJanela);
      filmes.forEach(atualizaFilme);
      trilhos.forEach(atualizaTrilho);
      contadores.forEach(atualizaContador);
      atualizaFundo();
    }

    ponteiro.ax += (ponteiro.x - ponteiro.ax) * 0.08;
    ponteiro.ay += (ponteiro.y - ponteiro.ay) * 0.08;
    if (mexeu || sujo || Math.abs(ponteiro.x - ponteiro.ax) > 0.001 || Math.abs(ponteiro.y - ponteiro.ay) > 0.001) {
      camadas.forEach(atualizaCamada);
    }
    sujo = false;
    requestAnimationFrame(quadro);
  }

  function pDe(el) {
    for (var i = 0; i < pecas.length; i++) if (pecas[i].el === el) return pecas[i].atual;
    return 0;
  }

  function atualizaJanela(j) {
    var p = pDe(j.dono);
    var q = limita((p - j.a) / Math.max(0.0001, j.b - j.a), 0, 1);
    var v;
    if (semMov) v = 1;
    else if (j.fica) v = suaviza(limita(q / 0.25, 0, 1));
    else v = suaviza(limita(q / 0.2, 0, 1)) * suaviza(limita((1 - q) / 0.2, 0, 1));
    // a janela que começa em 0 já nasce visível (abertura sem tela vazia)
    if (j.a <= 0 && p <= j.b * 0.8) v = j.fica ? 1 : Math.max(v, suaviza(limita((1 - q) / 0.2, 0, 1)));
    // a janela que termina em 1 não some no fim da cena
    if (j.b >= 1 && q > 0.5) v = 1;
    j.el.style.setProperty("--q", q.toFixed(4));
    j.el.style.setProperty("--v", v.toFixed(4));
    j.el.classList.toggle("rc-ativo", v > 0.5);
    if (v > j.maxV) j.maxV = v;
  }

  function trecho(el, a, b) {
    var t = (el.getAttribute("data-rc-trecho") || "").trim().split(/\s+/).map(parseFloat);
    return [isNaN(t[0]) ? a : t[0], isNaN(t[1]) ? b : t[1]];
  }

  function atualizaFilme(f) {
    var p = f.dono ? pDe(f.dono) : 0;
    var ab = trecho(f.el, 0, 1), a = ab[0], b = ab[1];
    var t = limita((p - a) / Math.max(0.0001, b - a), 0, 1);
    if (f.el.tagName === "VIDEO") {
      var dur = f.el.duration;
      if (!dur || isNaN(dur)) return;
      var alvo = t * (dur - 0.05);
      if (Math.abs(f.el.currentTime - alvo) > 0.02 && !f.el.seeking) f.el.currentTime = alvo;
    } else if (f.quadros) {
      var i = Math.round(t * (f.total - 1));
      if (i !== f.ultimoQuadro) {
        // usa o quadro mais próximo já carregado
        for (var k = 0; k < f.total; k++) {
          var c = f.quadros[i - k] || f.quadros[i + k];
          if (c) { f.ctx.drawImage(c, 0, 0, f.el.width, f.el.height); break; }
        }
        f.ultimoQuadro = i;
      }
    }
  }

  function atualizaTrilho(t) {
    if (semMov) { t.el.style.transform = ""; return; }
    var p = t.dono ? pDe(t.dono) : 0;
    var ab = trecho(t.el, 0, 1), a = ab[0], b = ab[1];
    var q = limita((p - a) / Math.max(0.0001, b - a), 0, 1);
    var sobra = t.el.scrollWidth - t.el.parentElement.clientWidth;
    t.el.style.transform = "translate3d(" + (-sobra * q).toFixed(1) + "px,0,0)";
  }

  function atualizaContador(c) {
    var p = c.dono ? pDe(c.dono) : 1;
    var ab = trecho(c.el, 0.1, 0.5), a = ab[0], b = ab[1];
    var q = semMov ? 1 : limita((p - a) / Math.max(0.0001, b - a), 0, 1);
    var valor = c.ate * (1 - Math.pow(1 - q, 3));
    c.el.textContent = formata(q >= 1 ? c.ate : valor, c.casas);
  }

  function atualizaCamada(c) {
    var p = c.dono ? pDe(c.dono) : 0;
    var curso = parseFloat(c.el.getAttribute("data-rc-curso") || "120");   // px por unidade de prof
    var y = semMov ? 0 : -(p - 0.5) * curso * c.prof * 2;
    var mx = semMov || toque ? 0 : (ponteiro.ax - 0.5) * 40 * c.prof;
    var my = semMov || toque ? 0 : (ponteiro.ay - 0.5) * 24 * c.prof;
    var esc = c.el.hasAttribute("data-rc-aproxima") && !semMov ?
      1 + p * parseFloat(c.el.getAttribute("data-rc-aproxima")) : 1;
    // translate e scale separados: somam com o transform que a sua página escrever no mesmo elemento
    c.el.style.translate = mx.toFixed(1) + "px " + (y + my).toFixed(1) + "px";
    c.el.style.scale = esc.toFixed(4);
  }

  function atualizaFundo() {
    if (!fundos.length) return;
    // a cor muda numa faixa em volta da fronteira entre dois trechos, quando ela passa pelo meio da tela
    var meio = alturaTela / 2, faixa = alturaTela * 0.3;
    var rs = fundos.map(function (f) { return f.el.getBoundingClientRect(); });
    var cor = null, melhor = Infinity;
    for (var i = 0; i < fundos.length - 1; i++) {
      var b = (rs[i].bottom + rs[i + 1].top) / 2;          // fronteira (meio do vão, se houver)
      var d = Math.abs(b - meio);
      if (d < faixa && d < melhor) {
        melhor = d;
        var t = suaviza(limita((meio - b + faixa) / (2 * faixa), 0, 1));
        cor = fundos[i].cor.map(function (v, k) { return Math.round(mistura(v, fundos[i + 1].cor[k], t)); });
      }
    }
    if (!cor) {
      var perto = 0, dist = Infinity;
      for (var j = 0; j < fundos.length; j++) {
        var dd = rs[j].top <= meio && rs[j].bottom >= meio ? 0 : Math.min(Math.abs(rs[j].top - meio), Math.abs(rs[j].bottom - meio));
        if (dd < dist) { dist = dd; perto = j; }
      }
      cor = fundos[perto].cor;
    }
    raiz.style.setProperty("--rc-fundo", "rgb(" + cor.join(",") + ")");
  }

  // ---------- API ----------

  window.Rolagem = {
    semMovimento: semMov,
    ao: function (el, fn) {
      var lista = ouvintes.get(el) || [];
      lista.push(fn); ouvintes.set(el, lista);
    },
    atualizar: mede,
    // true quando nada está mais deslizando (o verificador espera isso antes de fotografar)
    parado: function () {
      for (var i = 0; i < pecas.length; i++) if (Math.abs(pecas[i].alvo - pecas[i].atual) > 0.001) return false;
      for (var k = 0; k < filmes.length; k++) if (filmes[k].el.seeking) return false;
      return true;
    },
    // usado pelo verificador: quanto cada janela chegou a aparecer
    relatorio: function () {
      return janelas.map(function (j) {
        return { texto: (j.el.textContent || "").trim().slice(0, 60), maxV: +j.maxV.toFixed(3) };
      });
    }
  };

  function inicia() {
    prepara();
    mede();
    window.addEventListener("scroll", mede, { passive: true });
    window.addEventListener("resize", mede);
    window.addEventListener("load", mede);
    requestAnimationFrame(quadro);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inicia);
  else inicia();
})();
