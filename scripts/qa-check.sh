#!/usr/bin/env bash
set -euo pipefail

echo "== 1. ES module syntax checks =="
find js -name "*.js" -print0 | xargs -0 -n1 node --check
echo "All JS modules parsed cleanly."

echo "== 2. Required file existence checks =="
REQUIRED=(
  "index.html"
  "project.html"
  "404.html"
  ".htaccess"
  "manifest.webmanifest"
  "robots.txt"
  "sitemap.xml"
  "assets/video/hero-poster.webp"
  "assets/images/brand/logo.svg"
  "assets/images/brand/favicon.svg"
  "assets/images/brand/og-preview.jpg"
  "assets/images/projects/aether-acoustics.webp"
  "assets/images/projects/veloce-ev.webp"
  "assets/images/projects/lumina-optics.webp"
  "assets/images/projects/kinetik-os.webp"
  "assets/images/about/noxframe-studio.webp"
  "vendor/three/three.module.js"
  "vendor/three/three.core.js"
  "assets/fonts/space-grotesk-latin.woff2"
  "assets/fonts/inter-latin.woff2"
  "assets/fonts/jetbrains-mono-latin.woff2"
)
for file in "${REQUIRED[@]}"; do
  if [[ ! -f "${file}" ]]; then
    echo "MISSING: ${file}" >&2
    exit 1
  fi
done
echo "All required core files present."

echo "== 3. Asset budget checks =="
check_max_kb() {
  local path="$1"
  local max_kb="$2"
  if [[ -f "${path}" ]]; then
    local size_kb
    size_kb=$(( ($(wc -c < "${path}") + 1023) / 1024 ))
    printf "  %-45s %5d KB (limit %d KB)\n" "${path}" "${size_kb}" "${max_kb}"
    if (( size_kb > max_kb )); then
      echo "  ERROR: ${path} exceeds budget (${size_kb} KB > ${max_kb} KB)" >&2
      exit 1
    fi
  fi
}

check_max_kb "assets/video/hero-poster.webp" 180
check_max_kb "assets/images/brand/og-preview.jpg" 250
check_max_kb "assets/images/projects/aether-acoustics.webp" 220
check_max_kb "assets/images/projects/veloce-ev.webp" 220
check_max_kb "assets/images/projects/lumina-optics.webp" 220
check_max_kb "assets/images/projects/kinetik-os.webp" 220
check_max_kb "assets/images/about/noxframe-studio.webp" 220
check_max_kb "assets/video/hero-scroll.mp4" 8192
check_max_kb "assets/3d/hero-centerpiece.glb" 3072

echo "== QA PASSED =="
