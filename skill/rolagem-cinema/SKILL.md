---
name: rolagem-cinema
description: >
  Cria sites em que a rolagem é o filme: a página vira linha do tempo (vídeo que anda com a mão,
  seções que ficam paradas enquanto o conteúdo muda, abertura em camadas com profundidade, trilhos
  laterais, cortinas, fundo que muda de cor). A pessoa escolhe ou pede estrutura, estilo, formato e
  gerador de imagem/vídeo (Agnes, Seedance, Kling, Veo, Codex, fotos próprias ou só código); quem tem
  dúvida recebe o cardápio com sugestões. Termina com verificação por navegador em desktop, celular
  e movimento reduzido. Gatilhos: "site com rolagem", "scroll animado", "site cinematográfico",
  "página de produto que parece filme", "landing imersiva", "vídeo que anda com o scroll",
  "hero em camadas", "parallax", "rolagem-cinema", "meu site parece template".
---

# rolagem-cinema

A rolagem é o único controle que todo visitante já sabe usar. Esta skill trata a rolagem como linha do tempo: a mão é o controle do filme, a página tem texto de verdade por cima e cada seção se comporta de um jeito diferente, para a pessoa continuar descendo e descobrir o que a próxima faz.

**O que você entrega:** um `BRIEF.md` (a conversa), uma estrutura escolhida, a jornada, a curva de sentimento com um pico, um roteiro de efeitos, um efeito assinatura, os ativos, uma página HTML de verdade sobre o motor do kit e a folha de contato provando que ela funciona em cada posição da rolagem.

**Arquivos desta skill**
| Caminho | Para quê |
|---|---|
| `cardapio/estruturas.md` | as 8 estruturas de página e o que cada uma proíbe |
| `cardapio/efeitos.md` | o que o motor faz e como compor |
| `cardapio/estilos.md` | mundos visuais, estéticas, fontes, paletas |
| `cardapio/formatos.md` | "o que você quer fazer" → sugestão de estrutura e estilo |
| `cardapio/geradores.md` | contrato de imagem/vídeo e opções de gerador |
| `cardapio/cardapio.json` | as mesmas opções em dados (usado pelo `escolher.mjs`) |
| `regras/acabamento.md` | espaço, letra, cor, texto sobre imagem, celular, o que nunca entra |
| `regras/sentimento.md` | curva de sentimento, pico, "é o site onde…", conferência |
| `motor/rolagem.js` + `rolagem.css` | o motor (não edite por projeto: tema por variáveis) |
| `modelos/pagina.html` | página de partida |
| `scripts/` | `escolher.mjs`, `impressao.mjs`, `servir.mjs`, `verificar.mjs`, `codificar.sh`, `codex-imagem.sh`, `foto-em-filme.sh` |

Primeira vez na máquina: `cd <skill> && npm install` (instala o controlador do navegador e o leitor de PNG para o verificador; sem Chromium na máquina, rode também `npx playwright-core install chromium`). Precisa de Node 18+ e, para vídeo, `ffmpeg`.

---

## Passo 0 — A conversa (antes de gerar qualquer coisa)

Aproveite o que a pessoa já disse e os arquivos que ela já deu. Pergunte **em texto, numa mensagem só**, o que falta (não use menu de múltipla escolha inventado: liste as opções em tópicos e deixe a pessoa responder com as palavras dela):

1. **O que é e para quem?** (uma ou duas frases dela)
2. **O que a pessoa precisa acreditar no fim?** Uma frase. Se vierem três, peça para escolher uma.
3. **Qual é a única ação no fim?** Um texto de botão, usado igual em toda a página.
4. **Formato, estrutura e estilo**: se ela já sabe, anote. **Se ela não sabe ou diz "me mostra", mostre o cardápio** (abaixo).
5. **O clima em 3 a 5 palavras e até 3 referências de qualquer meio** (filme, disco, revista, loja). Site não vale: citar site é o caminho para copiar site.
6. **O UM momento que a pessoa deve lembrar e contar para alguém.** Vira o pico.
7. **Uma coisa que este site faria e ela nunca viu em outro site.** Vira a semente da assinatura. Insista numa resposta de verdade ("ser memorável" não é resposta).
8. **O que ela já tem e de onde vêm imagens e vídeos?** Fotos, vídeos, logo, guia de marca; e qual gerador (ou nenhum). Real ganha de gerado.

**Quem tem dúvida recebe o cardápio.** Mostre, em texto curto:
- os formatos de `cardapio/formatos.md` (cada um já sugere estrutura e estilo);
- as 8 estruturas com uma linha cada e **os exemplos prontos do kit** para abrir (`exemplos/pausa`, `exemplos/fecha-mes`, `exemplos/mata-funda`);
- os mundos visuais e as estéticas de `cardapio/estilos.md`;
- os caminhos de imagem/vídeo de `cardapio/geradores.md`.
Diga qual você sugere e por quê, em uma frase, e deixe ela trocar. A pessoa também pode rodar a conversa sozinha no terminal: `node scripts/escolher.mjs` (cria a pasta do site com BRIEF, plano, motor e página modelo).

**Delegação explícita** ("decide você", "confio no seu gosto"): escreva o BRIEF você mesmo, no topo `Escrito com delegação explícita`, separando o que é fato do que é escolha sua, e siga sem novo questionário. **Ninguém para responder** (rodando sozinho): mesma coisa, com `Escrito sem entrevista` no topo, e diga isso no relatório final.

Grave tudo em `<pasta-do-site>/BRIEF.md` **com as palavras da pessoa**. Tudo que vem depois lê desse arquivo.

## Passo 1 — Jornada
Quatro a sete passos, cada um uma mudança no que a pessoa sabe ou sente:
```
1 reconhecimento   ela vê a própria manhã
2 tensão           o custo disso, dito sem rodeio
3 virada           o que muda
4 substância       por que se sustenta
5 escolha          o que ela pode escolher
6 compromisso      a ação
```
Seção que não serve a nenhum passo sai, por mais bonita que seja a imagem. Resolva a jornada antes de gerar ativo.

## Passo 2 — Estrutura, trava, curva, roteiro
Nesta ordem:
1. **Estrutura** (`cardapio/estruturas.md`). Topo, abertura e fecho saem dela. Ao escolher filme contínuo, escreva por que as outras sete não serviram (é a mais repetida).
2. **Assinatura**: um movimento inventado para este site, no código da página. A pergunta 7 é a semente. Trocar a cor de um efeito pronto não conta.
3. **Trava contra repetição**: preencha `plano.json` (estrutura, navegacao, abertura, sequencia, fecho, assinatura) e rode
   `node scripts/impressao.mjs --plano <site>/plano.json --registro <sua-oficina>/impressoes.json`.
   Precisa diferir em 4 das 6 de **cada** site já feito. Não passou: mude o plano, não o registro. Ao terminar o site, rode de novo com `--registrar`.
4. **Curva de sentimento** antes do roteiro (`regras/sentimento.md`): uma linha por seção, emoção + causa. Marque o pico.
5. **Roteiro de efeitos**, em tabela:

| Passo | Efeito | Por que este |
|---|---|---|
| reconhecimento | camadas | profundidade logo de cara |
| tensão | cena + palavras | a frase se monta com a tela parada |
| … | … | … |

Confira antes de construir: as proibições da estrutura valem; **4 ou mais famílias** de efeito (as famílias A a D de `cardapio/efeitos.md`); **nunca o mesmo efeito duas vezes seguidas**, e evite a mesma família seguida, salvo quando a estrutura pede (a galeria vive de `trilho` + `revela`); no máximo **dois `filme`**; nenhuma seção vizinha com o mesmo sentimento; o pico tem a maior altura e algo mais quieto antes dele; nenhuma rolagem presa sem motivo para chegar num tamanho.

## Passo 3 — Ativos (o gerador que a pessoa escolheu)
Siga `cardapio/geradores.md`. Resumo:
- **Uma frase de estilo**, colada igual em todo pedido de imagem (é o que faz parecer uma sessão de fotos só).
- **Abertura em camadas**: fundo limpo + objeto com transparência real + primeiro plano. Confira o canal alfa.
- **Vídeo**: primeiro quadro = imagem da abertura; um movimento de câmera simples; depois `bash scripts/codificar.sh bruto.mp4 ativos/filme.mp4 desktop` e `... celular`.
- **Olhe cada arquivo antes de usar** (abra a imagem; tire quadros do vídeo). Refazer é barato.
- Pelo Codex: `bash scripts/codex-imagem.sh ativos/fundo.png 16:9 nao "<estilo>" "<cena>"` (use `sim` para transparência).
- Sem gerador: fotos da pessoa, `scripts/foto-em-filme.sh`, ou uma estrutura sem mídia.
- **Nunca gaste crédito pago sem a pessoa ter escolhido aquele gerador.**

## Passo 4 — A página
- Comece de `modelos/pagina.html` (o `escolher.mjs` já copia) e **troque a estrutura conforme o BRIEF**: o modelo é ponto de partida, não esqueleto.
- HTML de verdade: `<h1>`, `<p>`, links, ordem de leitura. O motor lê `data-rc-*`; ele não cria a página.
- Copie `motor/` para a pasta do site (o `escolher.mjs` já copia) e aponte `motor/rolagem.css` e `motor/rolagem.js`: o servidor só enxerga o que está dentro da pasta servida. Os exemplos do repositório apontam para `../../skill/` porque vivem ao lado da skill; não imite isso. **Não edite o motor por projeto**. Tema por variáveis (`--rc-chao`, `--rc-tinta`, `--rc-destaque`, fontes…). Efeito próprio vai no código da página, lendo `--p` ou `Rolagem.ao(el, fn)`.
- Leia `regras/acabamento.md` **antes** de escrever o CSS.
- Celular com composição própria (`@media (max-width: 700px)`), e o modo sem movimento mostrando a composição final de cada cena.

## Passo 5 — Verificar rolando
```bash
P=4600; while ss -ltn | grep -q ":$P "; do P=$((P+1)); done   # porta livre (macOS: lsof -i :$P)
node scripts/servir.mjs --raiz <pasta-do-site> --porta $P &   # confira o título na 1ª linha de cada rodada
node scripts/verificar.mjs --url http://127.0.0.1:$P/ --saida <site>/conferencia/desktop
node scripts/verificar.mjs --url http://127.0.0.1:$P/ --saida <site>/conferencia/celular --largura 390 --altura 844
node scripts/verificar.mjs --url http://127.0.0.1:$P/ --saida <site>/conferencia/sem-movimento --sem-movimento
```
O verificador relata **rolagem morta**, **contraste** (medido no quadro composto, ponto a ponto, no pior fundo que passa atrás de cada linha), **janela incompleta**, **filme parado**, **página vazando para o lado** e **erros de JavaScript**, e gera `folha.png`.
Antes de rodar, confira que a porta está livre e, depois, que o título que ele imprime é o do seu site (porta ocupada por outro projeto faz o teste medir o site errado).
Depois faça o que o script não faz:
1. **Abra e olhe a `folha.png`** das três rodadas. O script prova que funciona; não prova que está bom. Procure: objeto cortado, camadas desencontradas, texto sobre texto, tela vazia, o pico sem destaque.
2. **Conferência do sentimento** (`regras/sentimento.md` §6): role sem olhar o BRIEF, uma palavra por seção, compare.
3. Navegue com Tab e veja a ordem do foco.
4. Diga o que o verde não cobre: **celular de verdade** (decodificador de vídeo, economia de bateria, rolagem por toque). Para abrir no celular pela rede: `servir.mjs --rede` (e desligue depois).
Corrija, rode de novo. Relate o que verificou e o que não verificou.

## Regras duras
| Nunca | Em vez disso |
|---|---|
| Gerar imagem antes do BRIEF | Passo 0 |
| Massinha ou 3D "fofo" como padrão | fotográfico, salvo marca ilustrada |
| Seta ou "role para baixo" | nada |
| Contador `01 / 06` | nada |
| Mesmo efeito duas vezes seguidas | refazer o roteiro |
| Página sem pico ou com três | um pico |
| Fecho que some num rodapé | o fecho resolve e fica |
| Sem efeito assinatura | inventar um |
| Plano que não passa na trava | mudar o plano |
| Editar o motor para um projeto | código na página |
| Véu escuro na tela inteira | véu só onde o texto está |
| Texto dentro da imagem gerada | HTML |
| Número inventado | só número real; exemplo identificado como exemplo (página inteira de exemplo: uma etiqueta "marca fictícia, dados de exemplo" na abertura e no fecho) |
| Animar largura, altura, top, left; `transition: all` | `transform`, `opacity`, `clip-path` |
| Áudio no vídeo de rolagem | sem áudio |
| Entregar sem o Passo 5 | Passo 5 |
| Crédito pago sem a pessoa escolher | perguntar |

## Saída
A pasta do site com `BRIEF.md`, `plano.json`, `index.html`, `motor/`, `ativos/` e `conferencia/`, e um relatório curto: estrutura e por que as outras perderam; assinatura; resultado da trava contra cada site; jornada; curva e pico; conferência do sentimento (planejado × sentido e o que mudou); tabela de efeitos; ativos e de qual gerador vieram; o que foi verificado (com as folhas) e o que não foi; se o BRIEF foi escrito sem entrevista. Dê o endereço local. Depois: `impressao.mjs --registrar`.
