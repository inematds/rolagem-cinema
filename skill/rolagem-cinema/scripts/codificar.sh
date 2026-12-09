#!/usr/bin/env bash
# codificar.sh — prepara um vídeo para andar com a rolagem (de qualquer gerador: Agnes, Seedance, Kling, Veo, celular...).
#   bash codificar.sh <entrada> <saida.mp4> [desktop|celular] [--quadros <pasta>]
#
# Por que existe: vídeo comum da web tem um quadro-chave a cada poucos segundos. Para andar com a rolagem,
# o navegador precisa pular para qualquer instante, e cada pulo recomeça do quadro-chave anterior: fica travado.
# Aqui há um quadro-chave a cada 6 (-g 6: um pulo decodifica no máximo 5 quadros), sem áudio, índice no começo (faststart).
# Gera o .mp4 (H.264) e, ao lado, um .webm (VP9): ponha os dois como <source>, webm primeiro.
#   desktop: até 1280 px de largura, 24 qps · celular: até 720 px, recorte vertical do centro se o vídeo for deitado
#   --quadros <pasta>: também exporta uma sequência webp (quadro-001.webp ...) para o modo <canvas data-rc-quadros>,
#   que é o caminho mais seguro em celular antigo.
set -euo pipefail
[ $# -ge 2 ] || { echo "uso: $0 <entrada> <saida.mp4> [desktop|celular] [--quadros <pasta>]" >&2; exit 2; }
ent=$1; sai=$2; modo=${3:-desktop}; quadros=""
[ "${4:-}" = "--quadros" ] && quadros=${5:-}
command -v ffmpeg >/dev/null || { echo "precisa do ffmpeg" >&2; exit 2; }
mkdir -p "$(dirname "$sai")"

if [ "$modo" = "celular" ]; then
  # deitado → recorta um 9:16 do meio; em pé → só reduz
  filtro="crop='if(gt(iw,ih),ih*9/16,iw)':'ih',scale=720:-2:flags=lanczos,fps=24,format=yuv420p"
  crf=26
else
  filtro="scale='min(1280,iw)':-2:flags=lanczos,fps=24,format=yuv420p"
  crf=26
fi

ffmpeg -v error -y -i "$ent" -an -vf "$filtro" -c:v libx264 -preset slow -crf "$crf" \
  -g 6 -keyint_min 6 -sc_threshold 0 -bf 0 -movflags +faststart "$sai"
webm="${sai%.mp4}.webm"
ffmpeg -v error -y -i "$ent" -an -vf "$filtro" -c:v libvpx-vp9 -b:v 0 -crf $((crf + 12)) -g 6 -row-mt 1 -deadline good -cpu-used 2 "$webm"
echo "ok: $webm  $(du -k "$webm" | cut -f1) KB"

if [ -n "$quadros" ]; then
  mkdir -p "$quadros"
  ffmpeg -v error -y -i "$ent" -vf "scale='min(1280,iw)':-2:flags=lanczos,fps=24" -c:v libwebp -quality 78 "$quadros/quadro-%03d.webp"
  echo "quadros: $(ls "$quadros" | wc -l) em $quadros  (use data-rc-quadros=\"$quadros/quadro-%03d.webp\" data-rc-total=\"$(ls "$quadros" | wc -l)\")"
fi

dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$sai")
tam=$(du -k "$sai" | cut -f1)
echo "ok: $sai  ${dur}s  ${tam} KB"
[ "$tam" -lt 12000 ] || echo "aviso: acima de 12 MB; considere encurtar ou baixar a resolução"
