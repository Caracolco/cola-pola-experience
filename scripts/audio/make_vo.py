#!/usr/bin/env python3
"""Genera la locución temporal (scratch) frase a frase con Kokoro-82M (Apache-2.0, offline).
Requiere: pip install kokoro-onnx soundfile ; modelos kokoro-v1.0.onnx y voices-v1.0.bin de
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Uso: python3 scripts/audio/make_vo.py <dir_modelos>
Salida: video/public/audio/vo/<id>.wav (48 kHz mono, silencios recortados) + vo_durations.json
"""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, "video", "public", "audio", "vo")
os.makedirs(OUT, exist_ok=True)
cfg = json.load(open(os.path.join(HERE, "vo_lines.json"), encoding="utf8"))
mdir = sys.argv[1]
k = Kokoro(os.path.join(mdir, "kokoro-v1.0.onnx"), os.path.join(mdir, "voices-v1.0.bin"))

def trim(x, sr, thr_db=-42, pad=0.03):
    env = np.abs(x)
    win = int(sr * 0.01)
    rms = np.sqrt(np.convolve(env ** 2, np.ones(win) / win, mode="same"))
    thr = 10 ** (thr_db / 20) * max(1e-9, np.max(np.abs(x)))
    idx = np.where(rms > thr)[0]
    if len(idx) == 0: return x
    a = max(0, idx[0] - int(pad * sr)); b = min(len(x), idx[-1] + int(pad * sr * 2))
    y = x[a:b].copy()
    f = int(0.008 * sr); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y

def resample(x, sr_in, sr_out=48000):
    n = int(round(len(x) * sr_out / sr_in))
    t_in = np.arange(len(x)) / sr_in; t_out = np.arange(n) / sr_out
    return np.interp(t_out, t_in, x).astype(np.float32)

durs = {}
for line in cfg["lines"]:
    s, sr = k.create(line["tts"], voice=cfg["voice"], speed=line.get("speed", cfg["speed"]), lang=cfg["lang"])
    s = trim(np.asarray(s, dtype=np.float32), sr)
    s = resample(s, sr)
    s = s / (np.max(np.abs(s)) + 1e-9) * 0.89
    sf.write(os.path.join(OUT, line["id"] + ".wav"), s, 48000, subtype="PCM_16")
    durs[line["id"]] = round(len(s) / 48000, 3)
    print(line["id"], durs[line["id"]], flush=True)
json.dump(durs, open(os.path.join(OUT, "vo_durations.json"), "w"), indent=1)
