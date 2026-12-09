# Cardápio 1 — Estruturas de página

A estrutura é a lógica da página: o que conta como uma seção, para que serve a barra do topo, como o visitante sabe onde está e como a página termina. Duas páginas com a mesma estrutura parecem parentes mesmo com cores diferentes. Por isso a estrutura vem antes do estilo.

Cada estrutura diz o que **proíbe**. As proibições não são enfeite: são o que impede a página de escorregar, no meio do trabalho, para o "filme contínuo de sempre". Escolha uma. Misturar duas costuma dar uma terceira, pior.

| # | Estrutura | Serve para | A rolagem parece | Exemplo no kit |
|---|---|---|---|---|
| 1 | Filme contínuo | produto, lançamento, um argumento com um arco só | empurrar um filme | `exemplos/mata-funda` |
| 2 | Editorial em capítulos | método, manifesto, história de fundador, coisa para ler | virar páginas de revista | — |
| 3 | Superfície viva | software, ferramenta, painel: quando a demonstração é o argumento | operar a coisa | — |
| 4 | Mundo contínuo | viagem com geografia real: cadeia de produção, lugar, obra | atravessar um lugar sem cortes | — |
| 5 | Pôster tipográfico | marca cujo ativo é uma frase; quando não há boas imagens | palavras chegando em tamanhos muito diferentes | `exemplos/pausa` |
| 6 | Galeria / catálogo | linha de produtos, portfólio, cardápio, materiais | andar por uma sala | — |
| 7 | Palco dividido | antes × depois, manual × automático, custo × economia | ver uma balança pender | `exemplos/fecha-mes` |
| 8 | Corte rítmico | moda de rua, esporte, evento, música, bebida | um corte por segundo | — |

---

## 1. Filme contínuo
**Serve para** um argumento linear com uma emoção que cresce: produto, lançamento, campanha.
**Sensação:** um filme que você empurra com a mão. Sem emendas: cada trecho entrega para o próximo antes de sair.
**Proíbe:** sequência visível (número de capítulo, índice, barra de progresso); cortes secos entre fundos; cara de ferramenta; mais de uma porta de entrada.
**Topo, abertura e fecho:** barra mínima com marca e uma ação. Abertura em camadas (veja `efeitos.md` → camadas) ou com vídeo que anda. Fecho preso, com luz que segue o ponteiro e botão que puxa.
**Usa:** `camadas`, `filme`, `cena`, `palavras`, `fundo`. É a escolha mais fácil e por isso a mais repetida: ao escolher esta, escreva por que as outras sete não serviram.

## 2. Editorial em capítulos
**Serve para** conteúdo com substância: método, manifesto, pesquisa, história de fundador. O visitante deve sentir que leu, não que assistiu.
**Sensação:** virar páginas. Intertítulos de página inteira entre capítulos, depois páginas densas e assimétricas. Cortes secos.
**Proíbe:** fundo que muda aos poucos (cada capítulo tem o seu fundo, troca seca); abertura com vídeo de tela cheia; textos presos que trocam por esmaecimento; botão que puxa; título centralizado na abertura. Imagem nunca passa por baixo do texto: fica em coluna própria, com legenda.
**Topo, abertura e fecho:** sem barra fixa. Fólio na margem (número e nome do capítulo, atualizando). Abertura = página de rosto: só tipografia sobre papel, imagem só a partir do capítulo 1. Fecho = colofão: letra pequena, a chamada como frase com link, não como botão.
**Usa:** `entra`, `revela` entre capítulos, `camadas` dentro de uma coluna de imagem, `contador` para números reais no meio do texto. **Evita:** `filme` em mais de um capítulo, `luz`, `ima`.

## 3. Superfície viva
**Serve para** software e ferramentas. Se a melhor venda é "veja o que ele faz", é esta.
**Sensação:** operar. Painéis se preenchem, um registro anda, um gráfico avança, a seleção se move.
**Proíbe:** marketing por cima: barra de marca com botão, véus, fotografia de tela cheia, título gigante sobre vídeo. O texto fala a língua da interface: rótulos, dicas, estados vazios, linha de status.
**Topo, abertura e fecho:** a "barra" é a própria interface (lateral, abas, status). A abertura é a superfície já funcionando. O fecho é uma entrada de verdade: um campo, uma linha de comando, um primeiro passo onde a pessoa põe o cursor.
**Regra de honestidade:** a interface roda de verdade, sobre dados reais ou dados de exemplo **identificados como exemplo na tela**. Imagem de painel ou caixas paradas fingindo funcionar estão proibidas. Se não dá para calcular de verdade, escolha outra estrutura.
**Usa:** `cena` (a interface fica parada enquanto o estado avança), `contador` com números reais, ponteiro onde o produto teria.

## 4. Mundo contínuo
**Serve para** uma viagem com lugar de verdade: da roça à xícara, de um ponto ao outro de uma obra, um bairro.
**Sensação:** atravessar um espaço que nunca corta.
**Proíbe:** blocos de seção. Uma cena só, alta, com um palco fixo; o texto chega dentro do mundo, em pontos de parada. Nada rola por cima do palco.
**Topo, abertura e fecho:** a navegação é um **mapa** clicável (lista de paradas, marcador de posição). A abertura é um ponto do próprio mundo. O fecho é chegar a um lugar, e o botão é um objeto desse lugar.
**Como fazer com o kit:** uma única `cena` bem alta (`data-rc-altura="1200"`), vários vídeos encadeados em que **o último quadro de um é o primeiro do outro** (peça ao gerador: primeiro e último quadro fixos), trocados por janela. É a mais cara e frágil: escolha só quando o pedido é literalmente uma viagem.

## 5. Pôster tipográfico
**Serve para** quando o ativo da marca é uma frase, e quando imagem gerada deixaria a página genérica.
**Sensação:** uma palavra a 40% da largura, depois um parágrafo de 16 px, depois silêncio. O ritmo vem da escala, não do movimento.
**Proíbe:** fundo fotográfico, `filme`, véus, cartões, movimento decorativo.
**Topo, abertura e fecho:** a marca faz parte da composição, não de uma barra. A abertura é uma palavra do tamanho da tela (com `<h1>` de verdade). O fecho inverte tudo: a menor letra do site, a chamada como link sublinhado.
**Usa:** `palavras`, `cena` com escala guiada por `--p`, `revela` passando pelas letras, `fundo` fazendo o trabalho pesado. O cuidado com a letra dobra: a 40% da tela, um espaçamento errado é a página inteira.

## 6. Galeria / catálogo
**Serve para** uma linha de coisas: produtos com variações, portfólio, cardápio, materiais, casos.
**Sensação:** andar por uma sala. Objetos entram e saem no seu ritmo, cada um com etiqueta de museu.
**Proíbe:** argumento preso em tela; uma frase de efeito na abertura; texto em véu sobre imagem; propaganda na etiqueta. A etiqueta diz `Cedro. Seco ao ar por 18 meses.`, não `Qualidade que você sente.` Toda etiqueta segue o mesmo esquema.
**Topo, abertura e fecho:** a navegação é o índice dos objetos, e pula. A abertura é o objeto 1, já etiquetado. O fecho é o último objeto ou um pedido de orçamento diagramado como etiqueta.
**Usa:** `trilho` como espinha da página, `revela` por objeto, `inclina` em objetos que a pessoa pegaria na mão, `contador` para medidas reais.

## 7. Palco dividido
**Serve para** qualquer argumento de dois lados.
**Sensação:** ver a balança pender. As duas metades estão sempre na tela, as duas se mexem, e a página vai para um lugar: o momento em que um lado ganha.
**Proíbe:** tela cheia antes do fim; texto centralizado; fecho simétrico. Nenhuma das colunas é decorativa.
**Topo, abertura e fecho:** sem barra. **O divisor é a navegação**: leva os rótulos dos dois lados e o andamento. A abertura mostra o 50/50 com os dois títulos legíveis. O fecho é o **colapso**: o divisor corre até a borda, o lado vencedor toma a tela e a chamada mora nele. No celular o palco divide em cima e embaixo.
**Usa:** `cena` com a posição do divisor calculada de `--p`, janelas iguais nos dois lados, `contador` se os números forem reais.

## 8. Corte rítmico
**Serve para** marcas de energia: moda de rua, esporte, evento, música, bebida.
**Sensação:** um corte por segundo. Doze a vinte seções curtas, cada uma chega inteira e vai embora.
**Proíbe:** seção com mais de 1,4 tela; `cena` presa; esmaecimentos longos; aceleração lenta.
**Topo, abertura e fecho:** barra barulhenta, larga, de alto contraste, talvez um letreiro correndo. Fecho seco: o último corte é a chamada, sangrando a tela.
**O pico sem prender a tela:** quando a estrutura proíbe `cena`, o pico mora na barra fixa (que não pertence a nenhuma seção): ela se desdobra e segura o tempo que o pico pede, guiada pela rolagem da página inteira, enquanto as seções embaixo continuam cortando.
**Usa:** `entra` com atraso curto, `revela` em quase toda seção, `fundo` com trocas secas.

---

## Não sabe qual? Três perguntas resolvem
1. **A pessoa precisa ser convencida, escolher, ou ver funcionando?** Convencida → 1, 2, 5 ou 7. Escolher → 6. Ver funcionando → 3.
2. **Existe um "antes e depois"?** Sim → 7.
3. **Há boas imagens ou vídeo?** Não → 5 (ou 3, se for software). É uma viagem por um lugar → 4. Marca de energia → 8.
