#!/usr/bin/env bash
# foto-em-filme.sh — sem gerador de vídeo: transforma UMA foto num vídeo curto de câmera lenta (aproximação ou deslize).
#   bash foto-em-filme.sh <foto> <saida.mp4> [aproxima|afasta|esquerda|direita] [segundos=8]
# Depois passe pelo codificar.sh como qualquer vídeo. Não inventa nada: só move a câmera sobre a sua foto.
set -euo pipefail
[ $# -ge 2 ] || { echo "uso: $0 <foto> <saida.mp4> [aproxima|afasta|esquerda|direita] [segundos]" >&2; exit 2; }
foto=$1; sai=$2; mov=${3:-aproxima}; seg=${4:-8}
qps=24; n=$((seg * qps))
case "$mov" in
  aproxima) z="1+0.25*on/$n"; x="iw/2-(iw/zoom/2)"; y="ih/2-(ih/zoom/2)";;
  afasta)   z="1.25-0.25*on/$n"; x="iw/2-(iw/zoom/2)"; y="ih/2-(ih/zoom/2)";;
  esquerda) z="1.18"; x="(iw-iw/zoom)*(1-on/$n)"; y="ih/2-(ih/zoom/2)";;
  direita)  z="1.18"; x="(iw-iw/zoom)*on/$n"; y="ih/2-(ih/zoom/2)";;
  *) echo "movimento: aproxima|afasta|esquerda|direita" >&2; exit 2;;
esac
mkdir -p "$(dirname "$sai")"
# sobe a resolução antes do zoompan para o movimento não tremer
ffmpeg -v error -y -loop 1 -i "$foto" -vf "scale=3840:-2:flags=lanczos,zoompan=z='$z':x='$x':y='$y':d=$n:s=1920x1080:fps=$qps,format=yuv420p" \
  -t "$seg" -c:v libx264 -crf 18 -preset slow "$sai"
echo "ok: $sai ($seg s, $mov)"
