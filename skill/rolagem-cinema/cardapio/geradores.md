# Cardápio 5 — Geradores de imagem e vídeo

O kit não depende de nenhum gerador. Ele precisa de **arquivos**: imagens (`.webp`, `.png` com transparência) e vídeos curtos. De onde eles vêm é escolha sua, e os geradores mudam todo mês. Por isso aqui está o **contrato** (o que o arquivo precisa ter) e as opções conhecidas. Gerador novo que chegar entra no mesmo contrato.

## O contrato

**Imagem de fundo (plano de trás)**
- Proporção da tela (16:9 no desktop; pode gerar 9:16 separado para o celular).
- Centro e terço de baixo mais limpos, para receber objeto e texto.
- **Sem texto, letras ou logotipos desenhados** (o texto da página é HTML de verdade).

**Objeto e primeiro plano (camadas)**
- PNG com **transparência de verdade**. Confira: `python3 -c "from PIL import Image; print(Image.open('x.png').mode)"` precisa dizer `RGBA`. Quadriculado desenhado no fundo não vale.
- Mesma luz e mesma direção de sombra do fundo (use a mesma frase de estilo).

**Vídeo para rolagem**
- 5 a 12 segundos, **um movimento de câmera simples e constante** (avançar, recuar, girar devagar). Corte, tremida e aceleração ficam ruins quando a pessoa rola para trás.
- **Primeiro quadro = a imagem do hero** quando o vídeo vem logo depois dele (é o que deixa a passagem sem costura). Quase todo gerador aceita "imagem inicial" (image-to-video).
- Para encadear vários vídeos (mundo contínuo): o **último quadro de um é o primeiro do próximo** (geradores com "quadro inicial e final").
- Sem áudio (o `codificar.sh` tira).
- Depois de gerar: **sempre** `bash scripts/codificar.sh entrada.mp4 ativos/filme.mp4 desktop` e de novo com `celular`.

## Opções

| Caminho | Imagem | Vídeo | Custo | Observação |
|---|---|---|---|---|
| **Suas fotos e vídeos** | ✓ | ✓ | zero | O melhor caminho quando existe. Real ganha de gerado. |
| **Só código** | formas, tipografia, SVG | `scripts/foto-em-filme.sh` (aproximação lenta sobre uma foto) | zero | Para pôster tipográfico, superfície viva e palco dividido não precisa de mídia nenhuma. |
| **Codex (assinatura ChatGPT)** | ✓ `scripts/codex-imagem.sh`, com transparência | — | dentro da assinatura | Foi o que gerou as imagens do exemplo `mata-funda`. |
| **Agnes** | ✓ | ✓ imagem → vídeo, com quadro inicial e final | gratuito no momento em que escrevemos | Gerou o vídeo do exemplo `mata-funda`. Fila pode demorar. |
| **Seedance** | — | ✓ imagem → vídeo | pago por clipe | Movimento de câmera estável; bom para encadear. |
| **Kling** | ✓ | ✓ com quadro inicial e final | assinatura ou créditos | Bom para encadear (último quadro fixo). |
| **Veo** | ✓ | ✓ | pago | Muito realista; confira se a câmera ficou constante. |
| **Runway, Luma, Hailuo, Wan e outros** | varia | ✓ | varia | Mesmo contrato: imagem inicial, movimento simples, sem texto. |
| **Gemini / Nano Banana, Midjourney, Flux** | ✓ | — | varia | Peça transparência; se não vier, gere em fundo verde chapado e recorte (veja abaixo). |

> Preços e nomes mudam rápido. Antes de gastar, confira no site do gerador. O kit nunca chama gerador pago sozinho: os scripts que gastam pedem que você rode.

## Pedido modelo (cole no gerador e troque o que está entre < >)

**Imagem de fundo**
```
<FRASE DE ESTILO, igual em todas as imagens>
Cena: <o lugar>, com o centro e o terço de baixo mais limpos para receber um objeto em primeiro plano.
Proporção 16:9. Sem texto, letras, números, marcas ou pessoas.
```
**Objeto recortado**
```
<FRASE DE ESTILO>
Cena: <o objeto>, visto a 3/4, ocupando 70% da altura, centralizado.
Fundo transparente (PNG com canal alfa). Se não for possível: fundo verde chapado #00FF00, sem sombra no chão.
```
**Vídeo a partir da imagem**
```
Very slow, steady <forward dolly | push-in | orbit> <onde a câmera vai>. <O que se mexe de leve: névoa, folhas, luz>.
No people, no text, no camera shake, no cuts.
```
(Em inglês costuma obedecer melhor.)

## Sem transparência? Recorte do fundo verde
```bash
ffmpeg -i objeto-verde.png -vf "chromakey=0x00FF00:0.18:0.08,despill=green" objeto.png
```
Confira a borda sobre um fundo de cor contrastante antes de usar.

## Ninguém tem gerador e nem fotos?
Escolha uma estrutura que não pede mídia: **pôster tipográfico**, **palco dividido** ou **superfície viva**. Os exemplos `pausa` e `fecha-mes` do kit não usam nenhuma imagem gerada.
