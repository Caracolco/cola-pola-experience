#!/usr/bin/env python3
"""Escala x4 (EDSR, OpenCV dnn_superres) la lata y los logos del PPTX, que vienen en baja
resolución. NO redibuja ni altera las marcas: solo interpolación por red neuronal del
mismo bitmap. Reemplazar por los archivos vectoriales oficiales cuando el cliente los entregue.
Uso: python3 scripts/upscale-brand.py <ruta_modelo_EDSR_x4.pb>
"""
import sys, os, cv2, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "source"); OUT = os.path.join(ROOT, "assets", "upscaled")
sr = cv2.dnn_superres.DnnSuperResImpl_create(); sr.readModel(sys.argv[1]); sr.setModel("edsr", 4)
for name in ["lata-colapola.png", "logo-colapola.png", "logo-los40.png", "logo-radioacktiva.png",
             "logo-tropicana.png", "logo-prisa-media-color.png", "doodle-papas.png", "doodle-hamburguesa.png",
             "doodle-pollo.png", "doodle-perro.png", "doodle-taco.png", "doodle-pizza.png"]:
    im = cv2.imread(os.path.join(SRC, name), cv2.IMREAD_UNCHANGED)
    bgr, a = im[:, :, :3], im[:, :, 3]
    # pre-multiply edge color bleed: fill transparent pixels with nearby colour to avoid dark halos
    mask = (a < 8).astype(np.uint8)
    bgr = cv2.inpaint(bgr, mask, 3, cv2.INPAINT_TELEA)
    up = sr.upsample(bgr)
    au = cv2.resize(a, (up.shape[1], up.shape[0]), interpolation=cv2.INTER_CUBIC)
    # crisp alpha edge (logos/doodles are hard-edged artwork)
    au = np.clip((au.astype(np.float32) - 128) * 2.2 + 128, 0, 255).astype(np.uint8) if "lata" not in name else au
    out = np.dstack([up, au])
    cv2.imwrite(os.path.join(OUT, name), out)
    print(name, im.shape[:2], "->", out.shape[:2], flush=True)
