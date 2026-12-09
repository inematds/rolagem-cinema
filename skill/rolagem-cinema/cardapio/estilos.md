# Cardápio 3 — Estilos

Estilo são duas escolhas: o **mundo visual** (como as imagens parecem) e a **estética** (como a página se comporta: quieta, barulhenta, densa). A estrutura (cardápio 1) não muda com o estilo.

## A. Mundos visuais

O padrão é **fotográfico**. Ilustração, massinha ou 3D "fofo" só quando a marca é de fato ilustrada; como escolha automática, deixa todo site igual.

| Mundo | Luz e cor | Combina com | Frase de estilo para o gerador (comece daqui) |
|---|---|---|---|
| **Cinema escuro** | pouca luz, uma fonte forte, sombras fundas | produto premium, bebida, tecnologia | "fotografia de cinema em luz baixa, uma fonte de luz lateral dura, sombras profundas, preto que não é preto puro, grão fino" |
| **Editorial claro** | muita luz, fundo claro, sombras suaves | moda, beleza, serviço, retrato de marca | "fotografia editorial de revista, luz difusa de janela grande, fundos claros, cores calmas, nitidez alta" |
| **Documental natural** | luz do dia real, lugar de verdade | comida, origem, campo, artesanato | "fotografia documental com luz natural do lugar, sem retoque, texturas reais, câmera na altura dos olhos" |
| **Luz dura gráfica** | sol a pino, sombras recortadas, cores chapadas | esporte, verão, marca jovem | "luz de sol dura ao meio-dia, sombras recortadas e geométricas, cores saturadas chapadas, céu limpo" |
| **Macro textura** | muito perto, profundidade rasa | ingrediente, material, acabamento | "macro extremo, profundidade de campo rasíssima, textura do material em primeiro plano, luz rasante" |
| **Arquitetônico** | linhas, volumes, simetria | imóvel, escritório, indústria, engenharia | "fotografia de arquitetura, lente sem distorção, linhas verticais retas, luz suave da manhã, volumes limpos" |
| **Noturno** | neon, luz artificial, reflexo molhado | evento, cidade, bar, música | "noite na cidade, luz artificial colorida, asfalto molhado refletindo, alto contraste" |
| **Desenho técnico** | linhas finas sobre papel ou tela | software, hardware, engenharia, método | "desenho técnico de linhas finas, vista explodida, papel claro, uma cor de destaque" |

**Como fazer as imagens parecerem uma sessão só:** escreva a frase de estilo **uma vez** e cole igualzinha em todos os pedidos ao gerador (o `codex-imagem.sh` recebe o estilo separado da cena por isso). Olhe cada imagem antes de usar: refazer sai barato, publicar quadro ruim sai caro.

**Fundo claro na página?** Imagens com fundo claro e sombra curta; texto escuro; o recorte (objeto com transparência) precisa de borda limpa, que no claro aparece mais.

## B. Estéticas (o quanto fugir do "premium mínimo")

| Estética | Como é | Quando |
|---|---|---|
| Premium mínimo | muito ar, pouca cor, letra fina | o padrão; cuidado para não ficar genérico |
| Editorial | colunas, legendas, mistura de serifa e sem serifa | conteúdo longo, marca com opinião |
| Denso | muita informação organizada, tabelas, números | B2B, ferramenta, dados |
| Brutalista | grade aparente, letras enormes, contraste cru, sem enfeite | agência, manifesto, público jovem |
| Maximalista | muita cor, camadas, colagem | moda, música, evento |
| Lúdico | formas arredondadas, cor viva, movimento com mola | infantil, app de consumo |
| Retrô | tipografia e cor de uma época, textura de impressão | marca com história |

## C. Pares de fonte que funcionam (Google Fonts, gratuitas)

| Clima | Títulos | Texto |
|---|---|---|
| Quente, artesanal | Fraunces | Hanken Grotesk |
| Contemporâneo forte | Bricolage Grotesque | Instrument Sans |
| Técnico, preciso | Familjen Grotesk | Inter Tight + IBM Plex Mono para números |
| Editorial clássico | Newsreader | Source Sans 3 |
| Esportivo | Archivo (larga, 800) | Archivo |
| Elegante | Cormorant Garamond | Manrope |
| Brutalista | Space Grotesk (700) | Space Mono |

No máximo **duas famílias** (uma terceira só para números em fonte monoespaçada). Exemplos do kit: `pausa` usa Bricolage + Instrument; `fecha-mes` usa Familjen + Inter Tight + Plex Mono; `mata-funda` usa Fraunces + Hanken.

## D. Paletas: seis papéis e um destaque

Defina sempre estes valores no `:root` da página:
```css
--rc-chao      /* fundo (nunca #000 puro) */
--rc-superficie/* cartões, painéis */
--rc-tinta     /* texto principal */
--rc-tinta-suave /* texto secundário: puxe para a cor do fundo, não para cinza neutro */
--rc-destaque  /* UMA cor de ação */
--rc-tinta-destaque /* texto em cima do destaque */
```
Paletas que fogem do lugar-comum: osso + vermelho-tijolo (`#ebe5d9`, `#e2552d`); verde-mata + menta (`#10241f`, `#7ef0b8`); verde-noite + amarelo-fruto (`#0e110c`, `#f0b43c`); papel + azul-tinta (`#f3efe6`, `#1f3a93`); grafite + laranja-sinal (`#16171a`, `#ff7a1a`).
**Evite:** gradiente roxo-azul de "IA", texto em gradiente, brilho neon em volta das coisas, creme com dourado envelhecido (vira loja de artesanato genérica).
