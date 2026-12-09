#!/usr/bin/env bash
# Gera as imagens do exemplo Mata Funda pelo Codex (4 por vez). Uso interno do projeto.
set -uo pipefail
K=$(cd "$(dirname "$0")/.." && pwd)
G="$K/skill/rolagem-cinema/scripts/codex-imagem.sh"
B="$K/exemplos/mata-funda/ativos/brutos"
export CODEX_HOME=${CODEX_HOME:-$HOME/.codex-2}
E="Fotografia de natureza e produto de uma mesma sessão: luz de amanhecer vindo da esquerda, quente e suave, névoa baixa, sombras longas, verdes profundos e dourados naturais sem saturação exagerada, grão fino de filme 35mm, profundidade de campo de lente prime, clima calmo e úmido de mata atlântica no sul da Bahia."
gera() { bash "$G" "$@" || echo "ERRO $1"; }
gera "$B/fundo.jpg" 16:9 nao "$E" "Interior de uma roça de cacau cabruca ao amanhecer: troncos finos de cacaueiros com frutos amarelos e vinho presos direto no tronco, árvores altas de mata nativa fazendo sombra, raios de sol atravessando a névoa, um caminho de terra coberto de folhas secas entrando no centro do quadro até o fundo. O centro do quadro e o terço de baixo ficam mais limpos (caminho e névoa) para receber um objeto em primeiro plano. Câmera na altura do peito, olhando pelo caminho." &
gera "$B/folhas.png" 16:9 sim "$E" "Primeiro plano de moldura: duas ou três folhas grandes de cacaueiro, desfocadas, entrando pelas bordas esquerda e direita e um pouco por baixo do quadro, como se estivessem muito perto da lente. O centro fica totalmente vazio (transparente)." &
gera "$B/chocolate.png" 1:1 sim "$E" "Um pedaço quadrado de chocolate amargo artesanal, quebrado com borda irregular, superfície lisa e brilhante em cima e textura fosca na quebra, visto a 3/4 de cima, ocupando 55% do quadro, centralizado." &
gera "$B/secagem.jpg" 16:9 nao "$E" "Sementes de cacau secando ao sol num barcaço de madeira antigo, espalhadas em ondas feitas por um rodo, vista de cima em diagonal, luz rasante da manhã mostrando a textura, teto de correr de madeira entreaberto ao fundo. Metade direita do quadro mais calma para receber texto." &
wait
gera "$B/barra-70.jpg" 4:5 nao "$E" "Uma barra de chocolate amargo sem embalagem, gomos retangulares, um canto quebrado, sobre uma pedra de ardósia escura, folha de cacaueiro ao lado, luz lateral." &
gera "$B/barra-85.jpg" 4:5 nao "$E" "Uma barra de chocolate muito escuro sem embalagem, partida em dois pedaços sobrepostos, sobre casca seca de fruto de cacau e madeira rústica, luz lateral." &
gera "$B/barra-leite.jpg" 4:5 nao "$E" "Uma barra de chocolate ao leite sem embalagem, tom caramelo, gomos retangulares, sobre linho cru claro, algumas sementes de cacau torradas ao lado, luz lateral suave." &
gera "$B/macro.jpg" 16:9 nao "$E" "Macro extremo da borda quebrada de um tablete de chocolate amargo, mostrando a textura fina e o brilho da temperagem, fundo escuro desfocado, luz rasante pela esquerda." &
wait
echo fim
