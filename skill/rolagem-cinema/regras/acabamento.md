# Regras de acabamento

O mínimo para a página não parecer feita por máquina. Leia antes de escrever o HTML, não depois.

## Espaço
- Tudo em múltiplos de 4 px (`--rc-1` = 4 … `--rc-24` = 96).
- **Mais espaço em cima de um título do que embaixo** dele: o título pertence ao que vem depois.
- Respiro de seção fluido (`--rc-respiro`, de 64 a 160 px): o celular não herda o ar do desktop.
- Margem lateral fluida (`--rc-margem`, de 20 a 72 px).

## Tipografia
- No máximo **duas famílias** (mais uma monoespaçada só para números, se precisar).
- **Espaçamento entre letras fecha quando a letra cresce:** corpo 0, títulos −0,02 a −0,03 em, gigantes −0,05 a −0,07 em.
- Linha de texto com **45 a 75 caracteres** (`max-width: 62ch`).
- Altura de linha inversa à largura: corpo 1,5–1,6; títulos 0,9–1,05.
- Texto claro em fundo escuro parece mais grosso e maior: suba um pouco o peso do fundo, baixe um pouco o peso da letra, abra um pouco o espaçamento.
- Título que quebra em seis linhas no celular é defeito: teste a 390 px.
- `text-wrap: balance` em títulos, `pretty` em parágrafos.

## Cor
- Seis papéis e um destaque (veja `cardapio/estilos.md`).
- Sem preto puro e sem branco puro em áreas grandes.
- Texto secundário **puxado para a cor do fundo**, não cinza neutro.
- Uma cor de ação só, usada sempre para a mesma ação.
- Contraste mínimo 4,5:1 no texto comum, 3:1 no grande (24 px ou mais), **medido no quadro mais claro que passa atrás dele** (o verificador faz isso).

## Texto sobre imagem
- Véu escuro **só onde o texto está** (`.rc-veu` com gradiente), nunca a tela inteira escurecida.
- O véu é **irmão** do texto, nunca pai (se for pai, a opacidade do véu leva o texto junto).
- Escolha imagens com área calma onde o texto vai morar (peça isso ao gerador).

## Profundidade
Cinco ferramentas, não uma: sombra com deslocamento (nunca auréola sem deslocamento), luz na borda, escala + desfoque como distância, sobreposição, grão.

## Movimento
- Só `transform`, `opacity` e `clip-path`. Nunca `transition: all`.
- Entradas de 0,5 a 0,8 s, com aceleração que freia no fim. Nada de 1,2 s que o leitor ultrapassa.
- Uma ideia de câmera por cena.
- Respeite `prefers-reduced-motion` (o motor já faz; confira com `--sem-movimento`).

## Celular
- Composição própria: recorte, posição do objeto, ordem das camadas, tamanho de letra.
- Alvos de toque com 44 px ou mais.
- Vídeo em versão vertical (`codificar.sh … celular`).
- Abra no celular de verdade: o navegador sem tela não reproduz o decodificador do iPhone, o modo economia nem a rolagem por toque. Para ver na rede local: `node scripts/servir.mjs --raiz . --rede` (desligue depois: com `--rede` qualquer aparelho da rede vê a pasta).

## O que nunca entra
| Nunca | Em vez disso |
|---|---|
| Seta, mãozinha ou "role para baixo" | nada: a pessoa sabe rolar |
| Contador de seção `01 / 06` | apague; sequência não é informação aqui |
| Sobretítulo pequeno em cima de todo título | no máximo um a cada três seções |
| Travessão longo no texto visível | ponto, vírgula, dois-pontos ou parênteses |
| Todo texto centralizado | varie: esquerda, direita, centro, dividido |
| O mesmo efeito duas vezes seguidas | refaça o roteiro de efeitos |
| Página sem pico, ou com três | um pico, com a maior altura de rolagem |
| Fecho que some num rodapé | o fecho resolve e fica |
| Página sem efeito assinatura | invente um (veja `cardapio/efeitos.md`) |
| Número inventado em contador | só número real; exemplo, identificado como exemplo |
| Texto desenhado dentro da imagem gerada | HTML de verdade: dá para selecionar, traduzir e ler |
| Grade de cartões iguais, ícone + título + frase | mude a forma: lista, etiqueta, tabela, trilho |
| Gradiente roxo de "IA", texto em gradiente, neon | peso e tamanho para dar ênfase |
| Áudio tocando sozinho | sem áudio (o `codificar.sh` já tira) |
| Painel ou terminal falso (imagem fingindo funcionar) | interface que roda de verdade, ou nenhuma |
| Publicar sem rodar o verificador | rode e olhe a folha |

## O teste de apertar os olhos
Aperte os olhos diante da folha de contato. Se dá para dizer qual é o título, qual é a ação e onde está o pico, a hierarquia funciona. Se tudo vira a mesma mancha, não.
