#!/usr/bin/env bash
# One-time setup for repo-to-short: voice and Whisper models, fonts and the animate engine in $SHORTS_HOME
# (default ~/.cache/repo-to-short). Downloads only from PyPI, npm and GitHub, so it also works in Claude Code on the web.
set -euo pipefail
H="${SHORTS_HOME:-$HOME/.cache/repo-to-short}"
ANIMATE_COMMIT=7e5eb56feb2dd573f890e1b7b34748af43d58263   # cth9191/animate (MIT), versión probada
mkdir -p "$H/models" "$HOME/.fonts" "$HOME/.config/fontconfig"

need() { command -v "$1" >/dev/null || { echo "Missing $1: install it and run setup.sh again"; exit 1; }; }
need node; need ffmpeg; need python3; need git
node -e "require('playwright')" 2>/dev/null || echo "Warning: install Playwright with Chromium (npm i -g playwright && npx playwright install chromium)"

python3 -m pip install -q sherpa-onnx soundfile librosa numpy

dl() { [ -d "$H/models/$1" ] || { curl -sSL -m 600 -o "$H/models/$1.tar.bz2" "$2" && tar xjf "$H/models/$1.tar.bz2" -C "$H/models" && rm "$H/models/$1.tar.bz2"; }; }
# Voice: Supertonic 3 (MIT code, OpenRAIL-M model: commercial use allowed), 31 languages, 10 voices
dl sherpa-onnx-supertonic-3-tts-int8-2026-05-11 https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2
# Whisper small (multilingual) to check pronunciation
dl sherpa-onnx-whisper-small https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2
# only the int8 files are used: drop the full-precision ones (~1 GB)
rm -f "$H/models/sherpa-onnx-whisper-small/small-encoder.onnx" "$H/models/sherpa-onnx-whisper-small/small-decoder.onnx"

# Fonts (OFL / Apache)
[ -f "$HOME/.fonts/Caveat.ttf" ] || curl -sSL -o "$HOME/.fonts/Caveat.ttf" "https://raw.githubusercontent.com/google/fonts/main/ofl/caveat/Caveat%5Bwght%5D.ttf"
[ -f "$HOME/.fonts/PermanentMarker.ttf" ] || curl -sSL -o "$HOME/.fonts/PermanentMarker.ttf" "https://raw.githubusercontent.com/google/fonts/main/apache/permanentmarker/PermanentMarker-Regular.ttf"
[ -f "$HOME/.fonts/JetBrainsMono.ttf" ] || fc-list | grep -q "JetBrains Mono" || curl -sSL -o "$HOME/.fonts/JetBrainsMono.ttf" "https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/fonts/variable/JetBrainsMono%5Bwght%5D.ttf"
cat > "$HOME/.config/fontconfig/fonts.conf" <<'XML'
<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig>
 <alias binding="same"><family>Segoe Print</family><prefer><family>Permanent Marker</family></prefer></alias>
 <alias binding="same"><family>cursive</family><prefer><family>Caveat</family></prefer></alias>
</fontconfig>
XML
command -v fc-cache >/dev/null && fc-cache -f >/dev/null || true

# Animation engine: cth9191/animate (MIT), pinned to a tested commit
if [ ! -d "$H/animate/.git" ]; then git clone -q https://github.com/cth9191/animate "$H/animate"; fi
git -C "$H/animate" fetch -q --depth 1 origin "$ANIMATE_COMMIT" 2>/dev/null || true
git -C "$H/animate" checkout -q "$ANIMATE_COMMIT"

# The "dark" style inside animate (without it the build fails with "unknown style dark")
SK="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$H/animate/plugins/animate/skills/animate/styles"
cp -r "$SK/styles/dark" "$H/animate/plugins/animate/skills/animate/styles/"
python3 -m pip install -q pillow

echo "Ready. ANIMATE=$H/animate/plugins/animate/skills/animate"
