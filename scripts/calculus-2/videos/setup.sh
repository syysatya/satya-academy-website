#!/bin/sh
# Prepares /tmp/v for making lesson videos (voice model 350 MB, fonts, tools). Run once in a session: sh scripts/calculus-2/videos/setup.sh
set -e
D=$(cd "$(dirname "$0")" && pwd); mkdir -p /tmp/v/f; cp "$D"/*.py /tmp/v/; cp "$D"/../../../public/logo.webp /tmp/v/f/; cd /tmp/v
for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -s $f ] || curl -sSfL -o $f https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f; done
python3 -c "import kokoro_onnx, soundfile" 2>/dev/null || pip install --break-system-packages -q kokoro-onnx soundfile
[ -f package.json ] || npm init -y >/dev/null; npm i --silent katex @fontsource/figtree @fontsource/bricolage-grotesque
for w in 400 600 700; do cp node_modules/@fontsource/figtree/files/figtree-latin-$w-normal.woff2 f/; done; cp node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff2 f/
echo ready
