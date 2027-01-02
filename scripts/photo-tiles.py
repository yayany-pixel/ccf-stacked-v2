#!/usr/bin/env python3
"""Twelve colour tiles per class photograph, shown until the photograph arrives.

Each photo becomes a 4 x 3 mosaic of its own colours (36 hex digits), so a slow
connection shows a tiled wall instead of grey boxes. Re-run after adding photos:

    python3 scripts/photo-tiles.py
"""
import json
import sys
from pathlib import Path

from PIL import Image

root = Path(__file__).resolve().parent.parent / "public"
tiles = {}
for folder in ("images/classes", "images/cobalt-clay", "images/van-gogh"):
    for file in sorted((root / folder).glob("*")):
        if file.suffix.lower() not in {".webp", ".jpg", ".jpeg", ".png"}:
            continue
        try:
            small = Image.open(file).convert("RGB").resize((4, 3), Image.Resampling.BOX)
        except OSError as error:
            print("skipped", file.name, error, file=sys.stderr)
            continue
        tiles[f"/{folder}/{file.name}"] = "".join("%x%x%x" % tuple(round(c / 17) for c in small.getpixel((x, y))) for y in range(3) for x in range(4))
out = Path(__file__).resolve().parent.parent / "lib" / "studio" / "tiles.json"
out.write_text(json.dumps(tiles, indent=0, separators=(",", ":")) + "\n")
print(len(tiles), "photographs,", out.stat().st_size, "bytes")
