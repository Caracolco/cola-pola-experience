#!/usr/bin/env bash
# Codificación de entrega del spot (H.264 2 pasadas + AAC 48 kHz estéreo + faststart) y pósteres.
# Toma el máster de Remotion (CRF 14) y el audio masterizado original (public/audio/mix.wav),
# para no recodificar el audio dos veces. Objetivo: ≤ 18 MB por versión (45 s).
#
# Uso (desde video/):
#   bash scripts/encode_final.sh <master16x9.mp4> <master9x16.mp4>
set -euo pipefail
cd "$(dirname "$0")/.."
M16=${1:?máster 16:9}
M9=${2:?máster 9:16}
OUT=../public/media
MIX=public/audio/mix.wav
VBR=${VBR:-2850k}   # vídeo; + 192k de audio ≈ 17.2 MB en 45 s
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

enc() { # <entrada> <salida>
  local in=$1 out=$2
  local common=(-map 0:v:0 -c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p
    -b:v "$VBR" -maxrate 4500k -bufsize 6000k -g 60 -x264-params aq-mode=3:aq-strength=0.9
    -fps_mode cfr -r 30)
  ffmpeg -hide_banner -loglevel error -y -i "$in" "${common[@]}" -pass 1 -passlogfile "$TMP/x" -an -f mp4 /dev/null
  ffmpeg -hide_banner -loglevel error -y -i "$in" -i "$MIX" "${common[@]}" -pass 2 -passlogfile "$TMP/x" \
    -map 1:a:0 -c:a aac -b:a 192k -ar 48000 -ac 2 -t 45 \
    -metadata title="Cola & Pola × PRISA Media — propuesta conceptual (confidencial)" \
    -metadata comment="Locución sintética temporal (scratch) — reemplazar por locutor profesional colombiano antes de cualquier uso público. Música original sintetizada." \
    -movflags +faststart "$out"
}

enc "$M16" "$OUT/colapola-45s-16x9.mp4"
enc "$M9" "$OUT/colapola-45s-9x16.mp4"

# Pósteres: fotograma del cierre (marca + lata + leyenda legal completa).
POSTER_T=${POSTER_T:-44.2}
ffmpeg -hide_banner -loglevel error -y -ss "$POSTER_T" -i "$M16" -frames:v 1 -vf "scale=1600:-2:flags=lanczos" -q:v 4 "$TMP/p16.png"
ffmpeg -hide_banner -loglevel error -y -ss "$POSTER_T" -i "$M9" -frames:v 1 -vf "scale=1080:-2:flags=lanczos" -q:v 4 "$TMP/p9.png"
python3 - "$TMP" "$OUT" <<'EOF'
import sys
from PIL import Image
tmp, out = sys.argv[1], sys.argv[2]
for a, b in (("p16", "colapola-45s-16x9-poster.jpg"), ("p9", "colapola-45s-9x16-poster.jpg")):
    Image.open(f"{tmp}/{a}.png").convert("RGB").save(f"{out}/{b}", quality=82, optimize=True, progressive=True)
EOF
ls -la "$OUT"/colapola-45s*
