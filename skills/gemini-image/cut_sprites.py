"""Cut a green-screen (#00FF00) render into transparent webp sprites.

usage: python cut_sprites.py sheet.jpeg out_dir --names a,b,c [--grow 9] [--max-side 560]
       python cut_sprites.py subject.jpeg out_dir --names hero --single --max-side 1100
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

ap = argparse.ArgumentParser()
ap.add_argument("image")
ap.add_argument("out_dir")
ap.add_argument("--names", required=True, help="comma separated, in reading order")
ap.add_argument("--single", action="store_true", help="the whole image is one subject")
ap.add_argument("--grow", type=int, default=9, help="pixels used to join loose parts of one object")
ap.add_argument("--max-side", type=int, default=560)
args = ap.parse_args()
names = [n.strip() for n in args.names.split(",")]
if args.single and len(names) != 1:
    ap.error("--single takes exactly one name")

rgb = np.asarray(Image.open(args.image).convert("RGB")).astype(np.float32)
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
other = np.maximum(r, b)
dom = g - other
alpha = np.clip((110.0 - dom) / 75.0, 0, 1)
# despill: pull leaked green down to the other channels
g = np.where(dom > 0, other + dom * (1 - np.clip(dom / 60, 0, 1)), g)
solid = alpha > 0.5

if args.single:
    lab, n = ndimage.label(solid)
    sizes = np.bincount(lab.ravel())
    sizes[0] = 0
    solid &= sizes[lab] > 400
    if not solid.any():
        sys.exit("no subject found")
    lab = np.ones_like(lab)
    ids = [1]
else:
    grown = ndimage.binary_dilation(solid, iterations=args.grow) if args.grow > 0 else solid
    lab, n = ndimage.label(grown)
    ids = [i for i in range(1, n + 1) if ((lab == i) & solid).sum() >= 1500]

objs = []
for i in ids:
    ys, xs = np.where((lab == i) & solid)
    objs.append((ys.mean(), xs.mean(), i, ys.min(), ys.max() + 1, xs.min(), xs.max() + 1))

# reading order: bands of centre-y, then left to right
objs.sort()
rows = []
for o in objs:
    if rows and o[0] - rows[-1][-1][0] <= rgb.shape[0] * 0.12:
        rows[-1].append(o)
    else:
        rows.append([o])
ordered = [o for row in rows for o in sorted(row, key=lambda o: o[1])]

if len(ordered) != len(names):
    sys.exit(f"found {len(ordered)} objects, expected {len(names)}; nothing written. Adjust --grow or --names.")

os.makedirs(args.out_dir, exist_ok=True)
h, w = solid.shape
for name, (_, _, i, y0, y1, x0, x1) in zip(names, ordered):
    box = np.s_[max(0, y0 - 6):min(h, y1 + 6), max(0, x0 - 6):min(w, x1 + 6)]
    a = alpha[box] * (lab[box] == i) * 255
    im = Image.fromarray(np.dstack([r[box], g[box], b[box], a]).clip(0, 255).astype(np.uint8))
    im.thumbnail((args.max_side, args.max_side), Image.LANCZOS)
    path = os.path.join(args.out_dir, f"{name}.webp")
    im.save(path, "WEBP", quality=88, method=6)
    print(path, im.size)
