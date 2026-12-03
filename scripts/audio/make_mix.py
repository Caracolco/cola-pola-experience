#!/usr/bin/env python3
"""Mezcla final del spot: locución (scratch) + música original + SFX sintetizados.
- Ubica cada frase de locución en la línea de tiempo (PLAN), detecta los cortes de palabra
  necesarios para sincronizar los sellos, compresión lateral (ducking) de la música bajo la voz,
  masterización con ffmpeg loudnorm (-16 LUFS, -1.5 dBTP).
- Exporta para Remotion: src/data/timeline.json y src/data/vo-env.json (envolvente por frame).
- Exporta subtítulos WebVTT/SRT para el sitio web.
Uso: python3 scripts/audio/make_vo.py <modelos>; python3 scripts/audio/make_music.py; python3 scripts/audio/make_mix.py
"""
import json, os, subprocess, tempfile
import numpy as np
import soundfile as sf
import synth as S

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
VID = os.path.join(ROOT, "video")
VO_DIR = os.path.join(VID, "public", "audio", "vo")
DATA = os.path.join(VID, "src", "data")
MEDIA = os.path.join(ROOT, "public", "media")
os.makedirs(DATA, exist_ok=True); os.makedirs(MEDIA, exist_ok=True)
FPS, DUR = 30, 45.0
N = int(DUR * S.SR)

lines = {l["id"]: l for l in json.load(open(os.path.join(HERE, "vo_lines.json"), encoding="utf8"))["lines"]}

# Inicio (s) de cada frase. Escenas: 0 debate | 6 insight | 12 concepto | 18 participación |
# 26 radio | 34 prueba a ciegas | 39.5 cierre
PLAN = [("l01a", 0.55), ("l01b", 3.05), ("l02a", 6.35), ("l02b", 9.85), ("l03a", 12.35), ("l03b", 15.25),
        ("l04", 18.45), ("l05a", 26.3), ("l05b", 30.75), ("l05c", 31.75), ("l06", 34.4), ("l07a", 39.85), ("l07b", 41.3),
        ("l07c", 42.95)]


def load(i):
    x, sr = sf.read(os.path.join(VO_DIR, i + ".wav"), dtype="float32")
    assert sr == S.SR
    return x


def frame_rms(x, hop):
    n = len(x) // hop
    return np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1))


def gaps(x, min_gap=0.09, thr=0.035):
    """Silencios internos (s) de un clip: lista de (inicio, fin)."""
    hop = int(0.01 * S.SR)
    r = frame_rms(x, hop); r = r / (r.max() + 1e-9)
    quiet = r < thr
    out, start = [], None
    for i, q in enumerate(quiet):
        if q and start is None:
            start = i
        if not q and start is not None:
            if (i - start) * 0.01 >= min_gap and start > 3:
                out.append((start * 0.01, i * 0.01))
            start = None
    return out


vo = np.zeros(N)
segments = []
for lid, t0 in PLAN:
    x = load(lid)
    s = int(t0 * S.SR); e = min(N, s + len(x))
    vo[s:e] += x[: e - s]
    segments.append({"id": lid, "start": round(t0, 3), "end": round(t0 + len(x) / S.SR, 3),
                     "text": lines[lid]["sub"], "gaps": [(round(a, 3), round(b, 3)) for a, b in gaps(x)]})
    assert t0 + len(x) / S.SR <= 44.9, (lid, "se sale del spot")
for a, b in zip(segments, segments[1:]):
    assert a["end"] <= b["start"] + 1e-3, ("solapamiento", a["id"], b["id"])

seg = {s["id"]: s for s in segments}
# sello PERFECTA: inicio de l05b ("perfecta"); sello IMPRESENTABLE: palabra "impresentable" dentro
# de l05c (medido sobre la envolvente: ~0.86 s tras el inicio de la frase)
stamp_perfecta = seg["l05b"]["start"] + 0.05
stamp_impresentable = seg["l05c"]["start"] + 0.86

# ---------- SFX ----------
sfx = np.zeros((2, N))
for t in (0.45, 2.95):
    S.place(sfx, S.pluck(88, 0.25, 1.0), t, 0.5, pan=0.2)
for t in (2.85, 5.85, 17.8, 25.8, 33.8, 39.3):
    S.place(sfx, S.whoosh(0.45, 1.0), t, 0.55, pan=-0.2)
for i, t in enumerate((19.2, 20.0, 20.8, 21.6, 22.4)):
    S.place(sfx, S.blip((1318.5, 1760.0), 0.06, 1.0), t, 0.45, pan=(-0.4 + 0.2 * i))
S.place(sfx, S.blip((880.0, 880.0, 1760.0), 0.08, 1.0), 26.12, 0.6)
S.place(sfx, S.stamp_thud(1.0), stamp_perfecta, 0.95)
S.place(sfx, S.stamp_thud(1.0), stamp_impresentable, 0.95)
S.place(sfx, S.whoosh(0.6, 1.0, up=True), 37.6, 0.5)
S.place(sfx, S.shimmer(1.6, 1.0), 38.0, 0.8, pan=0.15)
sfx = S.reverb(sfx, 1.0, 0.12)

# ---------- mezcla con ducking ----------
music, sr = sf.read(os.path.join(VID, "public", "audio", "stems", "music.wav"), dtype="float32")
music = music.T[:, :N]
hop = int(0.005 * S.SR)
env = np.repeat(frame_rms(vo, hop), hop); env = np.pad(env, (0, N - len(env)))
env = env / (env.max() + 1e-9)
# seguidor con ataque rápido / liberación lenta
g = np.zeros(N); a_att = np.exp(-1 / (0.02 * S.SR)); a_rel = np.exp(-1 / (0.28 * S.SR))
level = 0.0
target = np.clip(env * 4, 0, 1)
dec = target[::hop]
lv = np.zeros(len(dec))
for i, v in enumerate(dec):
    coef = 0.5 if v > level else 0.06  # por bloque de 5 ms
    level += (v - level) * coef
    lv[i] = level
duck_db = -9.5 * np.repeat(lv, hop)[:N]
duck = 10 ** (duck_db / 20)

voice = np.stack([vo, vo]) * 1.0
mix = music * 0.62 * duck + sfx * 0.7 + voice * 1.05
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.9

tmp = tempfile.mkdtemp()
pre = os.path.join(tmp, "pre.wav")
sf.write(pre, mix.T.astype(np.float32), S.SR, subtype="FLOAT")
# loudnorm a dos pasadas
p1 = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", pre, "-af",
                     "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                    capture_output=True, text=True).stderr
js = json.loads(p1[p1.rindex("{"): p1.rindex("}") + 1])
af = ("loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:"
      "measured_thresh={input_thresh}:offset={target_offset}:linear=true").format(**js)
out_mix = os.path.join(VID, "public", "audio", "mix.wav")
subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", pre, "-af", af + ",aresample=48000",
                "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", "-t", "45", out_mix], check=True)
print("mix.wav ok; medido:", js["input_i"], "LUFS ->", "-16 objetivo")

# ---------- datos para Remotion ----------
hopf = S.SR // FPS
venv = frame_rms(vo, hopf)
venv = np.pad(venv, (0, int(DUR * FPS) - len(venv)))[: int(DUR * FPS)]
venv = np.clip(venv / (np.percentile(venv[venv > 0.001], 95) + 1e-9), 0, 1)
json.dump([round(float(v), 3) for v in venv], open(os.path.join(DATA, "vo-env.json"), "w"))


def split_cue(s, split_at_text):
    """Divide un segmento largo en dos subtítulos usando la pausa interna más cercana."""
    txt = s["text"]; k = txt.index(split_at_text)
    frac = k / len(txt)
    dur = s["end"] - s["start"]
    cands = [(a + b) / 2 for a, b in s["gaps"]]
    t = min(cands, key=lambda c: abs(c - frac * dur)) if cands else frac * dur
    m = s["start"] + t
    return [(s["start"], m, txt[:k].strip()), (m, s["end"], txt[k:].strip())]


cues = []
for s in segments:
    if s["id"] == "l04":
        cues += split_cue(s, "de nuestra audiencia")
    elif s["id"] == "l05b":
        continue
    elif s["id"] == "l05c":
        cues.append((seg["l05b"]["start"], s["end"], "perfecta o completamente impresentable."))
    else:
        cues.append((s["start"], s["end"], s["text"]))
# extender cada subtítulo un poco sin pisar el siguiente
final = []
for i, (a, b, t) in enumerate(cues):
    nxt = cues[i + 1][0] if i + 1 < len(cues) else DUR
    final.append((a, min(b + 0.25, nxt - 0.02, DUR - 0.05), t))


def ts(x, sep):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h:02d}:{m:02d}:{int(s):02d}{sep}{int(round((s - int(s)) * 1000)):03d}"


with open(os.path.join(MEDIA, "colapola-45s.es.vtt"), "w", encoding="utf8") as f:
    f.write("WEBVTT\n\nNOTE Locución sintética temporal (scratch). Propuesta conceptual confidencial.\n\n")
    for i, (a, b, t) in enumerate(final, 1):
        f.write(f"{i}\n{ts(a, '.')} --> {ts(b, '.')}\n{t}\n\n")
with open(os.path.join(MEDIA, "colapola-45s.es.srt"), "w", encoding="utf8") as f:
    for i, (a, b, t) in enumerate(final, 1):
        f.write(f"{i}\n{ts(a, ',')} --> {ts(b, ',')}\n{t}\n\n")

timeline = {
    "fps": FPS, "durationInFrames": int(DUR * FPS),
    "vo": segments,
    "cues": [{"start": a, "end": b, "text": t} for a, b, t in final],
    "stamps": {"perfecta": round(stamp_perfecta, 3), "impresentable": round(stamp_impresentable, 3)},
    "sfx": {"notifications": [19.2, 20.0, 20.8, 21.6, 22.4], "onAir": 26.12, "reveal": 38.0},
}
json.dump(timeline, open(os.path.join(DATA, "timeline.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(json.dumps(timeline["stamps"]), len(final), "subtítulos")
