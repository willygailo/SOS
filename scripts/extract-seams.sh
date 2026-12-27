#!/usr/bin/env bash
set -euo pipefail
# Extract start & end boundary frames from every leg in assets/video/world/ for seam inspection
OUT="tmp/seams"
mkdir -p "${OUT}"
for f in assets/video/world/leg_*.mp4; do
  [[ -e "${f}" ]] || { echo "No leg_*.mp4 files in assets/video/world/"; exit 0; }
  base=$(basename "${f}" .mp4)
  ffmpeg -y -ss 0 -i "${f}" -frames:v 1 "${OUT}/${base}_first.png" >/dev/null 2>&1
  ffmpeg -y -sseof -0.15 -i "${f}" -frames:v 1 "${OUT}/${base}_last.png" >/dev/null 2>&1
  echo "Extracted ${base}_first.png & ${base}_last.png"
done
