#!/usr/bin/env python3
"""Makes web-sized copies of a build's photos. Your originals are never changed.

    python3 src/photos.py ~/Pictures/new-build 5      ->  site/shared/img/b5-1 ... b5-9

Photos are numbered in file-name order. Location data and other hidden info are left out of the copies.
Needs a Pillow that can write AVIF. If yours can't:  python3 -m venv ~/.photos && ~/.photos/bin/pip install pillow
and then run this with  ~/.photos/bin/python  instead of  python3."""
import json, os, re, sys
from PIL import Image, ImageOps, features

if len(sys.argv) != 3 or not sys.argv[2].isdigit(): sys.exit(__doc__)
if not features.check("avif"): sys.exit("This Pillow can't write AVIF.\n\n" + __doc__)
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.dirname(HERE) + "/site/shared/img"; LIST = HERE + "/images.json"
folder, build = os.path.expanduser(sys.argv[1]), sys.argv[2]
natural = lambda f: [int(x) if x.isdigit() else x.lower() for x in re.split(r"(\d+)", f)]
files = sorted((f for f in os.listdir(folder) if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))), key=natural)
known = json.load(open(LIST))
for n, f in enumerate(files, 1):
    name = f"b{build}-{n}"
    if name in known: print(name, "already exists, skipped:", f); continue
    im = ImageOps.exif_transpose(Image.open(f"{folder}/{f}")).convert("RGB"); w0, h0 = im.size; sizes = sorted({min(w, w0) for w in (640, 1200, 2000)})
    for w in sizes: im.resize((w, round(h0 * w / w0)), Image.LANCZOS).save(f"{OUT}/{name}-{w}.avif", quality=52 if w < 1500 else 48, speed=6)
    w = min(1200, w0); im.resize((w, round(h0 * w / w0)), Image.LANCZOS).save(f"{OUT}/{name}.webp", quality=72, method=4)
    known[name] = [w0, h0, "#%02x%02x%02x" % im.resize((1, 1), Image.BOX).getpixel((0, 0)), sizes]; print(name, "<-", f)
json.dump(known, open(LIST, "w"))
print("Now add each photo's description to PHOTOS in src/content.py, then run: python3 src/build.py")
