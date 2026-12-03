#!/usr/bin/env python3
"""Recorta (alpha) los platos base-* e ingredientes ing-* generados sobre azul plano.
Usa rembg (MIT) con el modelo isnet-general-use; refina el borde quitando el
derrame azul (despill) para que floten limpios sobre el azul de la marca.
Salida: assets/generated/cutouts/<id>.png
"""
import os, glob, numpy as np
from PIL import Image
from rembg import remove, new_session
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "generated", "raw"); OUT = os.path.join(ROOT, "assets", "generated", "cutouts")
os.makedirs(OUT, exist_ok=True)
sess = new_session("isnet-general-use")
ONLY = set(filter(None, os.environ.get("ONLY", "").split(",")))  # ONLY=ing-maduro recorta solo esos
for f in sorted(glob.glob(os.path.join(SRC, "base-*.jpg")) + glob.glob(os.path.join(SRC, "ing-*.jpg"))):
    if ONLY and os.path.splitext(os.path.basename(f))[0] not in ONLY:
        continue
    im = Image.open(f).convert("RGB")
    cut = remove(im, session=sess, post_process_mask=True)
    a = np.asarray(cut).astype(np.float32)
    rgb, al = a[..., :3], a[..., 3:4] / 255.0
    # despill: where blue dominates on semi-transparent edges, pull blue down to max(r,g)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    lim = np.maximum(r, g) * 1.05
    edge = (al[..., 0] < 0.98)
    b2 = np.where(edge & (b > lim), lim, b)
    rgb = np.stack([r, g, b2], -1)
    out = np.concatenate([rgb, al * 255], -1).clip(0, 255).astype(np.uint8)
    img = Image.fromarray(out, "RGBA")
    bbox = img.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox()
    if bbox:
        pad = 16; x0, y0, x1, y1 = bbox
        img = img.crop((max(0, x0 - pad), max(0, y0 - pad), min(img.width, x1 + pad), min(img.height, y1 + pad)))
    name = os.path.splitext(os.path.basename(f))[0]
    img.save(os.path.join(OUT, name + ".png"), optimize=True)
    print(name, img.size, flush=True)
