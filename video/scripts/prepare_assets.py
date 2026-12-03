#!/usr/bin/env python3
"""Prepara los recursos del video en video/public/img a partir de assets/ (no modifica originales).
- Fotos FLUX (fondos cobalto) redimensionadas a 1920 px.
- Recortes de alimentos por croma azul (los fondos se generaron en azul cobalto plano a propósito).
- Lata y logos: versiones EDSR x4 de assets/upscaled (sin redibujar ni alterar las marcas).
- Textura granulada amarilla de las franjas del PPTX (fondo-azul-franjas.jpg).
Uso: python3 video/scripts/prepare_assets.py
"""
import os, numpy as np
from PIL import Image, ImageFilter
VID = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(VID)
RAW = os.path.join(ROOT, "assets", "generated", "raw")
UP = os.path.join(ROOT, "assets", "upscaled")
SRC = os.path.join(ROOT, "assets", "source")
OUT = os.path.join(VID, "public", "img")
for d in ("photo", "cut", "brand", "doodle"):
    os.makedirs(os.path.join(OUT, d), exist_ok=True)

HEROES = ["pizza-pina", "empanadas-aji", "hamburguesa-huevo", "papas", "picada", "chicharron-limon", "crispetas", "arepa-queso", "perro-caliente",
          "mesa-debate", "cabina", "bandeja-misteriosa", "venda", "snacks", "natilla-bunuelo"]
for h in HEROES:
    p = os.path.join(RAW, f"hero-{h}.jpg")
    if not os.path.exists(p):
        print("falta", h); continue
    im = Image.open(p).convert("RGB")
    im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    im.save(os.path.join(OUT, "photo", f"{h}.jpg"), quality=90, optimize=True)

def key_blue(path, out, max_side=900):
    """Clave por tono: el fondo es azul cobalto saturado (también en sombra), la comida no."""
    from scipy import ndimage
    rgbi = Image.open(path).convert("RGB")
    im = np.asarray(rgbi).astype(np.float32) / 255
    hsv = np.asarray(rgbi.convert("HSV")).astype(np.float32) / 255
    hue, sat, val = hsv[..., 0] * 360, hsv[..., 1], hsv[..., 2]
    hue_w = np.clip(1 - (np.abs(hue - 220) - 28) / 14, 0, 1)        # 192..248 grados
    sat_w = np.clip((sat - 0.28) / 0.22, 0, 1)
    bg = hue_w * sat_w
    a = 1 - bg
    hard = a > 0.5
    lab, n = ndimage.label(hard)
    if n > 1:
        sizes = ndimage.sum(hard, lab, range(1, n + 1))
        keep = np.isin(lab, 1 + np.where(sizes >= max(sizes.max() * 0.02, 400))[0])
        a = np.where(keep | (a < 0.5), a, 0) * ndimage.binary_dilation(keep, iterations=3)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    mx = np.maximum(r, g)
    b2 = np.where(b > mx, mx + (b - mx) * 0.3, b)             # quitar contaminación azul en bordes
    rgb = np.stack([r, g, b2], -1)
    A = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    img = Image.fromarray((rgb.clip(0, 1) * 255).astype(np.uint8)).convert("RGBA"); img.putalpha(A)
    arr = np.asarray(A); ys, xs = np.where(arr > 40)
    if len(xs):
        pad = 12
        img = img.crop((max(0, xs.min() - pad), max(0, ys.min() - pad), min(arr.shape[1], xs.max() + pad), min(arr.shape[0], ys.max() + pad)))
    img.thumbnail((max_side, max_side), Image.LANCZOS)
    img.save(out, optimize=True)

for n in ["base-pizza", "base-hamburguesa", "base-empanada", "base-perro", "base-papas", "base-crispetas",
          "base-chicharron", "base-arepa", "ing-pina", "ing-aji", "ing-limon", "ing-codorniz", "ing-queso",
          "ing-papitas", "ing-tocineta", "ing-guacamole", "ing-bocadillo", "ing-maiz", "ing-caramelo", "ing-sal",
          "ing-pan", "ing-bunuelo", "ing-salsa-rosada", "ing-huevo"]:
    p = os.path.join(RAW, n + ".jpg")
    if os.path.exists(p):
        key_blue(p, os.path.join(OUT, "cut", n + ".png"))

def fit(src, dst, h=None, w=None):
    im = Image.open(src).convert("RGBA")
    if h: im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    if w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(dst, optimize=True)

fit(os.path.join(UP, "lata-colapola.png"), os.path.join(OUT, "brand", "lata.png"), h=1500)
fit(os.path.join(UP, "logo-colapola.png"), os.path.join(OUT, "brand", "logo-colapola.png"), w=700)
fit(os.path.join(SRC, "logo-prisa-media-blanco.png"), os.path.join(OUT, "brand", "logo-prisa-blanco.png"), w=1200)
for s in ("los40", "radioacktiva", "tropicana"):
    fit(os.path.join(UP, f"logo-{s}.png"), os.path.join(OUT, "brand", f"logo-{s}.png"), h=160)
for d in ("papas", "hamburguesa", "pollo", "perro", "taco", "pizza"):
    fit(os.path.join(UP, f"doodle-{d}.png"), os.path.join(OUT, "doodle", f"{d}.png"), w=700)

# textura amarilla granulada (franja inferior del fondo original)
bg = Image.open(os.path.join(SRC, "fondo-azul-franjas.jpg")).convert("RGB")
band = bg.crop((0, 672, 1280, 718))
band = band.resize((1280 * 2, 46 * 2), Image.LANCZOS)
band.save(os.path.join(OUT, "textura-amarilla.jpg"), quality=92)
print("ok")
