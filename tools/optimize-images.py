#!/usr/bin/env python3
"""Make the phone-sized copies the game loads (WebP). Needs Pillow.
Portrait shots 540 px wide, squares 400 px, landscape cards 900 px.

  python3 tools/optimize-images.py                       # assets/source -> public/img (base images)
  python3 tools/optimize-images.py SRC DST               # e.g. the look tree: ../strut-looks/looks ../strut-looks/web
"""
import sys
from pathlib import Path
from PIL import Image

SRC, DST = (Path(sys.argv[1]), Path(sys.argv[2])) if len(sys.argv) == 3 else (Path('assets/source'), Path('public/img'))
n = before = after = 0
for f in sorted(SRC.rglob('*.webp')):
    out = DST / f.relative_to(SRC)
    if out.exists() and out.stat().st_mtime >= f.stat().st_mtime:
        continue
    im = Image.open(f).convert('RGB')
    w, h = im.size
    target = 400 if w == h else (540 if h > w else 900)
    im = im.resize((target, round(h * target / w)), Image.LANCZOS)
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, 'WEBP', quality=78, method=6)
    n += 1; before += f.stat().st_size; after += out.stat().st_size
print(f'optimized {n} images: {before/1e6:.1f} MB -> {after/1e6:.1f} MB')
