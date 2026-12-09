# Cardápio 2 — Efeitos (o que o motor sabe fazer)

O motor (`motor/rolagem.js` + `motor/rolagem.css`) não cria página. Ele lê atributos `data-rc-*` do seu HTML e escreve variáveis CSS que o **seu** CSS usa. Você escreve HTML de verdade (`<h1>`, `<p>`, links) e decide o movimento no CSS.

```html
<link rel="stylesheet" href="motor/rolagem.css">
...
<script src="motor/rolagem.js"></script>
```

**Variáveis que o motor escreve**

| Variável | Onde | Vai de | Quer dizer |
|---|---|---|---|
| `--p` | toda `cena` e `bloco` | 0 → 1 | quanto da seção já passou |
| `--q` | elemento com `data-rc-janela` | 0 → 1 | quanto da janela dele já passou |
| `--v` | elemento com `data-rc-janela` | 0 → 1 → 0 | visibilidade (entra, fica, sai) |
| `--rc-fundo` | `<html>` | cor | cor do fundo da página (veja `fundo`) |
| `--lx`, `--ly` | elemento com `data-rc-luz` | 0 → 1 | posição do ponteiro dentro dele |
| `--ix`, `--iy` | `data-rc-inclina` | graus | inclinação pelo ponteiro |

Regra de ouro: **anime só `transform`, `opacity` e `clip-path`**. Nunca largura, altura, top ou left.

---

## Família A — a tela para, o conteúdo anda

### `cena`: seção presa
```html
<section data-rc="cena" data-rc-altura="300">   <!-- 300 = 3 telas de rolagem -->
  <div class="rc-palco"> ... fica parado enquanto --p vai de 0 a 1 ... </div>
</section>
```
Dentro, use `--p` no CSS: `transform: scale(calc(1 + var(--p) * .2));`
**Bom para** o pico, comparações, interfaces que mudam de estado. **Cuidado:** cena longa sem nada mudando vira "rolagem morta" (o verificador acusa).

### `janela`: texto que entra e sai dentro da cena
```html
<p data-rc-janela="0.2 0.5">aparece entre 20% e 50% da cena</p>
<p data-rc-janela="0.6 1" data-rc-fica>entra aos 60% e não sai mais</p>
```
A janela que começa em `0` já nasce visível (a abertura nunca fica vazia). A que termina em `1` não some no fim. **Tempo do clipe não é tempo do texto:** deixe o texto entrar depois que a imagem chegou e sair antes de ela ir embora.

### `palavras`: frase que se monta
```html
<p data-rc-janela="0.2 0.5" data-rc-fica><span data-rc-palavras>Fermenta seis dias.</span></p>
```
As palavras entram uma a uma conforme `--q` da janela. O texto inteiro fica no `aria-label` (leitor de tela lê normal).

## Família B — a imagem anda com a mão

### `filme`: vídeo que avança com a rolagem
```html
<section data-rc="cena" data-rc-altura="320"><div class="rc-palco">
  <video data-rc-filme muted playsinline preload="auto" poster="ativos/primeiro-quadro.webp">
    <source src="ativos/filme.webm" type="video/webm">
    <source src="ativos/filme.mp4" type="video/mp4">
  </video>
</div></section>
```
`data-rc-trecho="0.1 0.9"` faz o vídeo andar só nesse pedaço da cena. **Sempre codifique com `scripts/codificar.sh`** (quadro-chave a cada 6, sem áudio, webm + mp4); vídeo da web comum trava ao rolar. Alternativa mais segura para celular antigo: sequência de imagens num `<canvas data-rc-filme data-rc-quadros="quadros/quadro-%03d.webp" data-rc-total="240">` (o `codificar.sh --quadros` gera).
**No máximo dois `filme` por página.** O terceiro já não surpreende e pesa.

### `camadas`: profundidade
```html
<div class="camada" data-rc-prof="0.1"><img src="fundo.webp" alt="..."></div>
<h1 data-rc-prof="0.3">...</h1>
<div data-rc-prof="0.6"><img src="objeto.webp" alt=""></div>
<div data-rc-prof="1.1"><img src="folhas.webp" alt=""></div>
```
Cada camada desloca com a rolagem e com o ponteiro na proporção de `prof` (perto = número maior). O motor usa as propriedades `translate` e `scale`, então você pode pôr o seu próprio `transform` no mesmo elemento. `data-rc-aproxima="0.2"` faz a camada crescer 20% ao longo da cena.
**É daqui que vem o efeito "caro".** Receita da abertura em camadas:
1. **Fundo limpo** (sem o objeto principal), **objeto recortado com transparência de verdade** (confira o canal alfa: quadriculado desenhado não é transparência), **primeiro plano** recortado (folhas, vidro, névoa).
2. Mesma luz, mesma perspectiva e mesmo ponto de contato entre as camadas (o objeto não pode flutuar).
3. O título mora **entre** o fundo e o objeto. No celular, o título pode ir para cima do objeto.
4. Movimento contido: uma ideia de câmera só. Fundo quase parado, objeto sobe e cresce, primeiro plano sai pelas bordas.

### `trilho`: rolar para baixo, andar para o lado
```html
<section data-rc="cena" data-rc-altura="300"><div class="rc-palco"><div style="overflow:hidden">
  <div data-rc-trilho data-rc-trecho="0.05 0.95"> <article>...</article> <article>...</article> </div>
</div></div></section>
```
Lateral se lê como "opções"; vertical se lê como "argumento". O texto de um trilho é lido cortado na maior parte do tempo: escreva etiquetas que funcionam pela metade.

### `revela`: cortina
Sem atributo próprio: use `--p` ou `--q` num `clip-path`.
```css
.foto { clip-path: circle(calc(8% + var(--p) * 100%) at 50% 50%); }
.titulo-cheio { clip-path: inset(0 calc((1 - var(--q)) * 100%) 0 0); }
```
Uma cortina é uma **mudança de estado**: use quando a seção muda de assunto.

## Família C — número, entrada, fundo

### `contador`
```html
<span data-rc-contador data-rc-ate="1240" data-rc-trecho="0.1 0.5">1240</span>
```
**Só número real.** Sem número de verdade, sem contador. Dados de exemplo precisam estar identificados na tela.

### `entra`: seção comum bem feita
```html
<section data-rc="bloco"> <h2 data-rc-entra>...</h2> <p data-rc-entra style="--atraso:1">...</p> </section>
```
Aparece uma vez, ao entrar na tela. `--atraso` escalona os filhos. É o efeito "quieto": use para respirar entre os grandes.

### `fundo`: o chão muda de cor com você
```html
<section data-rc-fundo="#ebe5d9">...</section>
<section data-rc-fundo="#e2552d">...</section>
```
A cor muda numa faixa em volta da fronteira entre as seções. **Regra:** só faça a transição suave entre cores em que **a mesma cor de texto** funciona (as duas claras com texto escuro, ou as duas escuras com texto claro). Quando o texto precisa inverter, use corte seco: a seção ganha `background` próprio. No meio de uma transição de claro para escuro, nenhum texto fica legível. O verificador acusa.

## Família D — o ponteiro (o que não é rolagem)

| Atributo | O que faz | Bom para |
|---|---|---|
| `data-rc-inclina="12"` | inclina até 12° seguindo o ponteiro | objeto que a pessoa pegaria na mão |
| `data-rc-ima="90"` | o botão é puxado na direção do ponteiro quando ele chega a 90 px | a chamada final |
| `data-rc-luz` | escreve `--lx`/`--ly` para uma luz que segue a mão | fecho, foco num produto |

No celular (toque) e com movimento reduzido, os efeitos de ponteiro desligam sozinhos. Nunca prenda o cursor.

### `silencio`
`data-rc-silencio` marca um trecho de pausa **proposital** (o respiro antes do pico). O verificador não acusa rolagem morta ali.

---

## Movimento reduzido e celular
- Quem pede menos movimento no sistema recebe a **composição final** de cada cena, sem trecho preso, sem nada escondido. Teste com `verificar.mjs --sem-movimento`. Se duas janelas ficam no mesmo lugar, dê a elas uma posição própria nesse modo (`[data-rc-sem-movimento] ...`).
- Celular não é o desktop encolhido: refaça recorte, posição do objeto, tamanho de letra e ordem das camadas com `@media (max-width: 700px)`. Vídeo deitado vira recorte vertical (`codificar.sh ... celular`).

## Assinatura: o efeito que só este site tem
Toda página precisa de **um** movimento inventado para ela, escrito no código da página (não no motor). Escute a rolagem:
```js
Rolagem.ao(document.querySelector("#pico"), function (p) { /* seu efeito com p de 0 a 1 */ });
```
ou use `--p` direto no CSS. Exemplos do kit: o barulho de notificações que congela quando a palavra "Uma." chega (`pausa`); o divisor que segue a rolagem mas pode ser arrastado (`fecha-mes`); o fruto que abre e vira chocolate (`mata-funda`). Trocar a cor de um efeito pronto **não** é assinatura.

## Como compor uma página
- Pelo menos **quatro famílias** de efeito na página; **nunca o mesmo efeito duas vezes seguidas**, e evite a mesma família seguida, salvo quando a estrutura pede (galeria: `trilho` + `revela` por objeto).
- Um pico só, com a maior altura de rolagem e um trecho mais quieto antes dele.
- O fecho resolve e fica: nada de sumir aos poucos num rodapé.
