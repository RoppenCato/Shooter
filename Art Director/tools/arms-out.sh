#!/bin/bash
# One or more weapons of the hand written out small, their hands lent (three at a time at most):  bash tools/arms-out.sh quick marshal     Virgil, AD, 2026-12-30
cd "$(dirname "$0")/.."; T=$(mktemp -d)
for g in "$@"; do (node tools/shot.js "stage/arms-export.html?gun=$g" 2>&1 | grep "\[page\]" | cut -c1-420; node tools/glb-small.mjs out/$g/$g.glb --points --hand; python - "$g" <<'P'
import json,sys,os
g=sys.argv[1]; p=f'out/{g}/{g}.json'; d=json.load(open(p,encoding='utf8')); d['bytes']=os.path.getsize(f'out/{g}/{g}.glb'); d['hands']="not in this file: hang the six-shooter's hand mesh (its geometry) on this file's skin-skin"; json.dump(d,open(p,'w',encoding='utf8',newline='\n'),indent=2,ensure_ascii=False)
P
) > "$T/$g.txt" 2>&1 & done; wait; for g in "$@"; do cat "$T/$g.txt"; done
