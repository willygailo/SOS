#!/usr/bin/env bash
set -euo pipefail
# scroll-world GOP-8 Blob-seekable encoder (crf 20, unsharp, no audio, faststart)
if [[ $# -lt 2 ]]; then
  echo "Usage: bash scripts/encode-clips.sh <input.mp4> <assets/video/world/leg_0.mp4>"
  exit 1
fi
ffmpeg -y -i "$1" -an -vf "unsharp=5:5:0.8:5:5:0.0" \
  -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p \
  -g 8 -keyint_min 8 -sc_threshold 0 -movflags +faststart "$2"
ls -lh "$2"
