# PLAYBOOK — rolagem-cinema

Da pasta vazia a um site em que a rolagem é o filme, verificado em desktop, celular e movimento reduzido.

## 1. O que você vai construir

**Ganho:** um site que prende a atenção porque cada rolagem muda alguma coisa na tela (vídeo que anda com a mão, camadas com profundidade, frases que se montam), sem cara de template e sem texto ilegível, porque um script rola a página inteira procurando defeitos antes de publicar.

**Resultado final:** uma pasta com `index.html`, `motor/`, `ativos/`, `BRIEF.md`, `plano.json` e `conferencia/` (folhas de contato), pronta para qualquer hospedagem estática.

```mermaid
flowchart LR
  A[Conversa de começo<br/>escolher.mjs ou agente] --> B[BRIEF.md + plano.json]
  B --> C{Trava contra repetição<br/>impressao.mjs}
  C -- passa --> D[Ativos<br/>gerador escolhido + codificar.sh]
  C -- não passa --> B
  D --> E[index.html sobre o motor<br/>rolagem.js + rolagem.css]
  E --> F[verificar.mjs<br/>desktop · 390 · sem movimento]
  F -- CORRIGIR --> E
  F -- ok --> G[Olhar folha.png<br/>conferir o sentimento]
  G --> H[Publicar + impressao --registrar]
```

## 2. Antes de começar

| Precisa | Versão testada | Para quê |
|---|---|---|
| Node | 18+ (testado no 24) | scripts e verificador |
| ffmpeg | 6+ | só se tiver vídeo |
| Chromium | o do Playwright (`npx playwright-core install chromium`) ou o Chrome da máquina | verificador |
| Claude Code ou Codex | qualquer versão com skills | opcional: dá para seguir tudo à mão |
| Python 3 + Pillow | 3.10+ | `codex-imagem.sh` confere proporção e transparência; conversão para webp |
| Codex CLI logado | opcional | só para `codex-imagem.sh` |
| Gerador de imagem/vídeo | opcional | Codex (assinatura), Agnes, Seedance, Kling, Veo, suas fotos |

**Custo:** zero para o kit. Gerador pago só se você escolher um (preço no site dele; consultado em 09/12/2026, a Agnes estava gratuita e o Codex entra na assinatura do ChatGPT).
**Testado em:** Linux ARM64 (Ubuntu), Node 24, Chromium headless 1254.

## 3. A árvore final

```
meu-kit/
  skill/rolagem-cinema/
    SKILL.md                  roteiro que o agente segue (5 passos + regras duras)
    package.json              dependências do verificador (playwright-core, pngjs)
    cardapio/
      estruturas.md           8 estruturas de página e o que cada uma proíbe
      efeitos.md              o que o motor faz (data-rc-*), receitas
      estilos.md              mundos visuais, estéticas, fontes, paletas
      formatos.md             "o que você quer fazer" → sugestão
      geradores.md            contrato de imagem/vídeo e opções
      cardapio.json           as opções em dados (lido pelo escolher.mjs)
    regras/
      acabamento.md           espaço, letra, cor, celular, o que nunca entra
      sentimento.md           curva, pico, "é o site onde…", conferência
    motor/
      rolagem.js              lê data-rc-* e escreve --p --q --v
      rolagem.css             base, variáveis de tema, modo sem movimento
    modelos/pagina.html       página de partida
    scripts/
      escolher.mjs            conversa com cardápio → pasta do site
      impressao.mjs           trava: 4 de 6 diferentes de cada site já feito
      servir.mjs              servidor local com Range (vídeo)
      verificar.mjs           rola tudo e mede; gera folha.png
      codificar.sh            vídeo pronto para rolagem (mp4 + webm, GOP 6)
      codex-imagem.sh         uma imagem pelo Codex (com ou sem transparência)
      foto-em-filme.sh        sem gerador: câmera lenta sobre uma foto
  sites/<seu-site>/           criado pelo escolher.mjs
  impressoes.json             registro dos sites que você já fez
```

## 4. Passos

Quem faz: 🧠 você · ⚙️ um script do kit · 🤖 o agente (Claude Code ou Codex).

Termos: **bloco** = cada `<section data-rc="…">` da página; **cena** = bloco que prende a tela enquanto a rolagem conduz o que acontece dentro; **palco** = a área de uma tela (`.rc-palco`) onde a cena acontece. **Efeito assinatura** = um movimento inventado só para este site (o SKILL.md, passo 2, explica). **Folha de contato** = a imagem `folha.png` que o verificador grava com uma foto da página em cada posição da rolagem. **GOP 6** = um quadro-chave a cada 6, o que deixa o vídeo pular para qualquer ponto sem engasgar. **Range** = pedido de um pedaço do arquivo, que o navegador usa para avançar o vídeo. `data-rc-*` e as variáveis `--p --q --v` estão em `skill/rolagem-cinema/cardapio/efeitos.md`.

### Passo 1 — Pegar o kit
**Objetivo:** ter a pasta da skill na máquina. **Quem:** 🧠
```bash
git clone https://github.com/inematds/rolagem-cinema.git ~/projetos/rolagem-cinema
mkdir -p ~/meu-kit && cp -r ~/projetos/rolagem-cinema/skill ~/meu-kit/
```
Para o agente usar como skill: Claude Code → `cp -r ~/meu-kit/skill/rolagem-cinema ~/.claude/skills/`; Codex → `.agents/skills/` do seu projeto.
**Conferência:** `ls ~/meu-kit/skill/rolagem-cinema/scripts` → `codex-imagem.sh codificar.sh escolher.mjs foto-em-filme.sh impressao.mjs servir.mjs verificar.mjs`

### Passo 2 — Instalar o verificador
**Objetivo:** as duas dependências do `verificar.mjs`. **Quem:** ⚙️
```bash
cd ~/meu-kit/skill/rolagem-cinema && npm install
```
Sem Chromium na máquina: `npx playwright-core install chromium`.
**Conferência:** `ls node_modules` → `playwright-core  pngjs`; e `ls ~/.cache/ms-playwright` mostra uma pasta `chromium*` (se não, rode o `install chromium` acima; o Chrome da máquina também serve, com `--chrome <caminho>`)

### Passo 3 — A conversa de começo
**Objetivo:** decidir o que é, para quem, a ação, o pico, a estrutura, o estilo e o gerador. **Quem:** 🧠 (ou 🤖)
No terminal, com menus numerados (enter = sugestão):
```bash
cd ~/meu-kit && node skill/rolagem-cinema/scripts/escolher.mjs --pasta sites
```
Sem perguntar (respostas num arquivo):
```bash
cat > resp.json <<'EOF'
{"oque":"Padaria de fermentação natural no bairro","crer":"Pão de verdade leva dois dias",
 "acao":"Encomendar para sábado","formato":"produto","estrutura":"editorial","mundo":"documental",
 "estetica":"editorial","vibe":"manhã fria, farinha no ar","momento":"a massa crescendo enquanto a cidade dorme",
 "nunca":"o pão assa conforme você rola","gerador":"minhas","ativos":"fotos do forno","nome":"padaria-lenta"}
EOF
node skill/rolagem-cinema/scripts/escolher.mjs --respostas resp.json --pasta sites
```
Pelo agente, o prompt:
```text
Use a skill rolagem-cinema. Quero um site com rolagem para <o que é>, para <quem>.
A ação no fim é <texto do botão>. Estou em dúvida sobre estrutura e estilo: me mostre o cardápio
com a sua sugestão. Imagens: <meu gerador | minhas fotos | só código>.
```
**Conferência:** `ls sites/padaria-lenta` → `ativos  BRIEF.md  index.html  motor  plano.json  respostas.json`

### Passo 4 — Jornada, curva, assinatura e plano
**Objetivo:** completar o `BRIEF.md` (jornada, curva de sentimento, pico, "é o site onde…") e os campos `(a decidir)` do `plano.json`. **Quem:** 🤖 (ou 🧠 seguindo `regras/sentimento.md` e `cardapio/estruturas.md`)
Prompt:
```text
Leia sites/padaria-lenta/BRIEF.md. Siga os passos 1 e 2 do SKILL.md da rolagem-cinema:
escreva a jornada, a curva de sentimento com o pico, invente o efeito assinatura e preencha
navegacao, abertura, sequencia, fecho, assinatura e estilo.fontes no plano.json
(os plano.json de ~/projetos/rolagem-cinema/exemplos/*/ mostram como preencher). Não rode a trava ainda: ela é o Passo 5.
```
**Conferência:** `grep -c "a decidir" sites/padaria-lenta/BRIEF.md sites/padaria-lenta/plano.json` → `…BRIEF.md:0` e `…plano.json:0` (BRIEFs criados antes desta versão: `grep -v "^>" BRIEF.md | grep -c "a decidir"`)

### Passo 5 — Trava contra repetição
**Objetivo:** garantir que o site novo não é o anterior com outra cor. **Quem:** ⚙️
```bash
node skill/rolagem-cinema/scripts/impressao.mjs --plano sites/padaria-lenta/plano.json --registro impressoes.json
```
**Conferência:** última linha → `passa` (primeiro site: `registro sem outros sites: primeiro site passa direto`). Com `não passa`, mude o plano nas dimensões listadas.

### Passo 6 — Ativos
**Objetivo:** imagens e vídeo no contrato de `cardapio/geradores.md`. **Quem:** 🤖 / ⚙️
Pelo Codex (uma imagem; `sim` pede transparência):
```bash
E="fotografia documental com luz natural do lugar, sem retoque, texturas reais"
bash skill/rolagem-cinema/scripts/codex-imagem.sh sites/padaria-lenta/ativos/brutos/forno.png 16:9 nao "$E" "forno de lenha aceso de madrugada, pães crescendo em cestos de vime"
```
Sem gerador de vídeo, a partir de uma foto sua:
```bash
bash skill/rolagem-cinema/scripts/foto-em-filme.sh minha-foto.jpg bruto.mp4 aproxima 8
```
Qualquer vídeo (gerado ou seu) passa pelo codificador:
```bash
bash skill/rolagem-cinema/scripts/codificar.sh bruto.mp4 sites/padaria-lenta/ativos/filme.mp4 desktop
bash skill/rolagem-cinema/scripts/codificar.sh bruto.mp4 sites/padaria-lenta/ativos/filme-celular.mp4 celular
```
**Conferência:** `codificar.sh` imprime `ok: …webm` e `ok: …mp4  8.000000s  … KB`; a imagem com transparência passa na checagem de alfa do `codex-imagem.sh` (`ok: …`).

### Passo 7 — A página
**Objetivo:** trocar a página modelo pela estrutura do BRIEF, sobre o motor. **Quem:** 🤖
Trecho que importa (o motor lê atributos e escreve variáveis; o movimento é o seu CSS):
```html
<section data-rc="cena" data-rc-altura="300">
  <div class="rc-palco">
    <video data-rc-filme muted playsinline preload="auto" poster="ativos/forno.webp">
      <source src="ativos/filme-celular.webm" type="video/webm" media="(max-width: 700px)">
      <source src="ativos/filme-celular.mp4" type="video/mp4" media="(max-width: 700px)">
      <source src="ativos/filme.webm" type="video/webm"><source src="ativos/filme.mp4" type="video/mp4">
    </video>
    <div class="rc-veu"></div>
    <p class="fala" data-rc-janela="0.1 0.5">A massa descansa a noite toda.</p>
  </div>
</section>
```
```css
/* o vídeo ocupa o palco; o texto precisa de posição própria por cima, senão fica fora da tela */
[data-rc-filme] { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
/* véu escuro só onde o texto mora: sem tamanho e cor ele não aparece */
.rc-veu { left: 0; right: 0; bottom: 0; height: 60%; background: linear-gradient(to top, rgba(0,0,0,.85) 40%, transparent); }
.fala { position: absolute; left: var(--rc-margem); bottom: 12vh; max-width: 18ch; font-size: var(--rc-t-titulo); }
.abertura .objeto { transform: translateY(calc(var(--p) * -10vh)) scale(calc(1 + var(--p) * .25)); }
```
Prompt:
```text
Siga os passos 3 e 4 do SKILL.md da rolagem-cinema para sites/padaria-lenta: leia regras/acabamento.md
antes do CSS, troque a página modelo pela estrutura e pelo roteiro de efeitos do BRIEF, implemente o efeito
assinatura no código da página (não no motor) e faça a composição própria para celular.
```
Sem gerador, o poster sai da sua própria foto: `python3 -c "from PIL import Image; Image.open('minha-foto.jpg').save('sites/padaria-lenta/ativos/forno.webp', quality=82)"`. A imagem do Codex sai em PNG; converta para a página: `python3 -c "from PIL import Image; Image.open('sites/padaria-lenta/ativos/brutos/forno.png').save('sites/padaria-lenta/ativos/forno.webp', quality=82)"`.
**Conferência:** `grep -c "O título que a pessoa precisa ler primeiro" sites/padaria-lenta/index.html` → `0` (o texto da página modelo saiu) e o efeito assinatura do `plano.json` existe no código da página.

### Passo 8 — Verificar rolando
**Objetivo:** pegar o que só aparece entre duas posições da rolagem. **Quem:** ⚙️
```bash
P=4600; while ss -ltn | grep -q ":$P "; do P=$((P+1)); done; echo "usando a porta $P"   # no macOS: troque ss -ltn por lsof -i :$P
node skill/rolagem-cinema/scripts/servir.mjs --raiz sites/padaria-lenta --porta $P &
sleep 1
V=skill/rolagem-cinema/scripts/verificar.mjs
node $V --url http://127.0.0.1:$P/ --saida sites/padaria-lenta/conferencia/desktop
node $V --url http://127.0.0.1:$P/ --saida sites/padaria-lenta/conferencia/celular --largura 390 --altura 844
node $V --url http://127.0.0.1:$P/ --saida sites/padaria-lenta/conferencia/sem-movimento --sem-movimento
kill %1   # desliga o servidor (em outra aba ou terminal: Ctrl+C no servidor, ou kill <pid> de `pgrep -af servir.mjs`)
```
**Conferência:** cada rodada imprime o título do seu site na primeira linha (se aparecer outro título, ou `FALHA: window.Rolagem não existe`, a porta é de outro site) e termina com `resultado: ok (agora olhe a folha)`. Com `resultado: CORRIGIR`, a lista acima diz o quê e em que altura (`y=`).

### Passo 9 — Olhar e sentir
**Objetivo:** o que o script não mede. **Quem:** 🧠 / 🤖
Abra as três `conferencia/*/folha.png`. Procure objeto cortado, camadas desencontradas, texto sobre texto, tela vazia, pico sem destaque. Depois a conferência do sentimento (`regras/sentimento.md` §6).
**Conferência:** `ls sites/padaria-lenta/conferencia/*/folha.png` → 3 arquivos; e você anota uma palavra por seção sem olhar o BRIEF, que bate com a curva. Não bateu: volte ao Passo 7 (a página está errada, não o BRIEF).

### Passo 10 — Publicar e registrar
**Objetivo:** pôr no ar e travar o próximo site contra este. **Quem:** 🧠
Suba a pasta do site em qualquer hospedagem estática (GitHub Pages, Netlify, Cloudflare Pages). Copie `motor/` junto. Depois:
```bash
node skill/rolagem-cinema/scripts/impressao.mjs --plano sites/padaria-lenta/plano.json --registro impressoes.json --registrar
```
**Conferência:** `registrado em …/impressoes.json`; `impressao.mjs --listar --registro impressoes.json` mostra o site.

## 5. Agendamento e monitoramento

Nada roda sozinho: o kit não tem timer nem serviço. O servidor local (`servir.mjs`) roda enquanto o terminal estiver aberto; pare com Ctrl+C. Com `--rede`, qualquer aparelho da sua rede vê a pasta inteira: use só para testar no celular e desligue depois. Os resultados ficam em `conferencia/<modo>/relatorio.json` e `folha.png`.

## 6. Quando der errado

| Sintoma | Causa | Correção |
|---|---|---|
| `filme parado … pronto=0` | o Chromium do teste não tem H.264 | use o `.webm` que o `codificar.sh` gera, como primeiro `<source>` |
| vídeo engasga ao rolar | vídeo codificado para tocar, não para pular | passe pelo `codificar.sh` |
| `contraste abaixo` num texto em fundo que muda de cor | transição suave entre fundo claro e escuro | transição suave só entre cores com a mesma cor de texto; senão corte seco com `background` próprio |
| objeto da camada fora do lugar | `data-rc-prof` e seu `transform` no mesmo elemento (versão antiga do motor) | motor atual usa `translate`/`scale`; atualize `motor/` |
| `vaza para o lado` só no modo sem movimento | peça deslocada para fora da tela no estado final | `overflow-x: clip` no palco ou posição própria em `[data-rc-sem-movimento]` |
| o verificador mede o site errado | porta ocupada por outro projeto | confira `ss -ltn` e o título na primeira linha |
| `faltam dependências` | `npm install` não rodou | Passo 2 |
| `contraste abaixo` num texto sobre vídeo ou foto clara | o véu (`.rc-veu`) sem tamanho ou sem gradiente | dê tamanho e gradiente ao véu, como no Passo 7 |
| `título invisível sem movimento` | o título depende da rolagem (`--p`) para aparecer, e sem movimento `--p` fica em 1 | `[data-rc-sem-movimento] .seu-titulo { opacity: 1; }` (o modelo já traz) |
| `FALHA: window.Rolagem não existe` ou `página: ""` | a porta é de outro site, ou o `motor/` não está na pasta servida | use a porta que o `servir.mjs` anunciou; copie `motor/` para a pasta do site |
| `Executable doesn't exist` / Chromium não encontrado | sem navegador de teste | `npx playwright-core install chromium` ou `--chrome <caminho>` |
| `codex: command not found` ou `No module named PIL` | faltam Codex CLI ou Pillow | instale o Codex CLI e faça login; `pip install pillow` |
| texto de uma cena não aparece, mas o teste dá ok | texto sem posição por cima do vídeo (fica fora do palco) | `position: absolute` no texto, como no Passo 7; o Passo 9 pega isso |

Lista completa em [`FALHAS.md`](FALHAS.md).

## 7. Próximos passos

- **Outra estrutura:** troque a página modelo pela estrutura que o cardápio sugerir; os exemplos `pausa` (sem mídia), `fecha-mes` (interface) e `mata-funda` (camadas + vídeo) mostram três caminhos diferentes.
- **Gerador novo:** se ele aceita imagem inicial e faz movimento de câmera simples, já cabe no contrato de `cardapio/geradores.md`; só passe o vídeo pelo `codificar.sh`.
- **Só um pedaço:** copie `motor/` e uma `cena` para dentro de um site que já existe (formato "topo de site" em `cardapio/formatos.md`).
- **Seu próprio efeito:** `Rolagem.ao(elemento, p => …)` dá o progresso de 0 a 1 de qualquer cena.
