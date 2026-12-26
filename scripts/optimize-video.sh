#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: bash scripts/optimize-video.sh <input-video.mp4>"
  exit 1
fi

INPUT="$1"
mkdir -p assets/video

# Keyframe-dense H.264 MP4 (GOP=2) for instant forward & reverse scroll scrubbing
ffmpeg -y -i "${INPUT}" \
  -an -vf "scale='min(1280,iw)':-2,fps=24" \
  -c:v libx264 -profile:v high -pix_fmt yuv420p \
  -crf 23 -preset medium -g 2 -keyint_min 2 -bf 0 -sc_threshold 0 \
  -movflags +faststart \
  assets/video/hero-scroll.mp4

# Optional VP9 WebM companion (GOP=4) for Chromium & Firefox
ffmpeg -y -i "${INPUT}" \
  -an -vf "scale='min(1280,iw)':-2,fps=24" \
  -c:v libvpx-vp9 -b:v 0 -crf 33 -g 4 -row-mt 1 -deadline good -cpu-used 3 \
  assets/video/hero-scroll.webm

# Frame-0 WebP LCP poster
ffmpeg -y -i "${INPUT}" -frames:v 1 -vf "scale='min(1600,iw)':-2" -quality 82 assets/video/hero-poster.webp

ls -lh assets/video/
