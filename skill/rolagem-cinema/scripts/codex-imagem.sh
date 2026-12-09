#!/usr/bin/env bash
# codex-imagem.sh — gera UMA imagem pelo Codex (ferramenta image_gen, pela sua assinatura do ChatGPT/Codex).
#   bash codex-imagem.sh <saida.png|jpg> <formato: 16:9|9:16|1:1|4:5> <transparente: sim|nao> "<estilo>" "<cena>"
# O <estilo> é o mesmo texto em todas as imagens do site (é o que faz parecer uma sessão de fotos só).
# Sai com código 1 se o arquivo não aparecer ou se pediu transparência e o PNG veio sem alfa.
set -euo pipefail
[ $# -eq 5 ] || { echo "uso: $0 <saida> <formato> <transparente sim|nao> \"<estilo>\" \"<cena>\"" >&2; exit 2; }
saida=$(realpath -m "$1"); formato=$2; transp=$3; estilo=$4; cena=$5
dir=$(dirname "$saida"); nome=$(basename "$saida")
mkdir -p "$dir"
command -v codex >/dev/null || { echo "codex não encontrado (instale o Codex CLI e faça login)" >&2; exit 2; }

if [ "$transp" = "sim" ]; then
  fundo="Peça fundo transparente (PNG com canal alfa) e confira que as bordas ficaram limpas. Nada de chão, sombra projetada ou quadriculado desenhado."
else
  fundo="Imagem cheia, sem transparência."
fi

timeout 900 codex exec -s workspace-write --skip-git-repo-check -C "$dir" - >"$dir/.$nome.log" 2>&1 <<EOF && rc=0 || rc=$?
Use a ferramenta image_gen para gerar UMA imagem e salve exatamente como $nome nesta pasta.
Proporção $formato. $fundo
Não escreva texto, letras, números, marcas ou logotipos na imagem. Sem pessoas.

ESTILO: $estilo

CENA: $cena

Responda só com o nome do arquivo salvo.
EOF

[ -s "$saida" ] || { echo "falhou: $saida não foi criado (codex saiu com $rc; últimas linhas de $dir/.$nome.log abaixo)" >&2; tail -n 5 "$dir/.$nome.log" >&2; exit 1; }
# a proporção pedida (ex.: 3:2) tem de bater, com 8% de folga
python3 - "$saida" "$formato" <<'PY' || exit 1
import sys
from PIL import Image
w, h = Image.open(sys.argv[1]).size
a, b = (float(x) for x in sys.argv[2].split(":"))
if abs((w / h) / (a / b) - 1) > 0.08:
    sys.exit(f"falhou: {sys.argv[1]} saiu {w}x{h}, não {sys.argv[2]} (refaça ou recorte)")
PY
if [ "$transp" = "sim" ]; then
  python3 - "$saida" <<'PY' || exit 1
import sys
from PIL import Image
im = Image.open(sys.argv[1])
if im.mode != "RGBA" or im.getchannel("A").getextrema()[0] > 10:
    sys.exit(f"falhou: {sys.argv[1]} sem transparência de verdade ({im.mode})")
PY
fi
echo "ok: $saida"
