#!/usr/bin/env bash
set -euo pipefail
OUT="kestrel-house-html.zip"
rm -f "${OUT}"
python3 -c "
import os, zipfile
skip_dirs = {'scripts', 'tmp', '.git'}
skip_files = {'${OUT}', '.DS_Store'}
with zipfile.ZipFile('${OUT}', 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk('.'):
        dirs[:] = [d for d in dirs if d not in skip_dirs]
        for f in files:
            if f in skip_files: continue
            p = os.path.join(root, f)
            zf.write(p, os.path.relpath(p, '.'))
print('Wrote ${OUT}:', os.path.getsize('${OUT}'), 'bytes')
"
