#!/usr/bin/env python3
"""Música ORIGINAL de 45 s para el spot (cumbia-pop a 120 BPM, Re mayor / Si menor).
Compuesta y sintetizada por código: guacharaca, bombo, palmas, bajo tumbao, acordeón sintético.
Estructura (s): 0-6 pregunta | 6-12 insight (+subida) | 12 golpe de revelación | 12-26 groove |
26-34 drop de radio (corte 30.55-30.8 antes del sello) | 34-39.5 misterio (prueba a ciegas) |
39.5-44 final | 44.0 remate y cola.
Uso: python3 scripts/audio/make_music.py   ->  video/public/audio/stems/music.wav
"""
import os
import numpy as np
import soundfile as sf
import synth as S

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, "video", "public", "audio", "stems")
os.makedirs(OUT, exist_ok=True)

DUR = 45.0
BEAT = 0.5  # 120 BPM
N = int(DUR * S.SR)
drums = np.zeros((2, N)); bass = np.zeros((2, N)); keys = np.zeros((2, N)); fx = np.zeros((2, N))

CH = {  # acordes (MIDI) y raíz de bajo
    "Bm": ([59, 62, 66], 35), "G": ([55, 59, 62], 31), "A": ([57, 61, 64], 33), "D": ([57, 62, 66], 38),
}
# (inicio, fin, acorde)
CHART = [
    (0, 2, "Bm"), (2, 4, "G"), (4, 6, "A"),
    (6, 8, "Bm"), (8, 10, "G"), (10, 12, "A"),
    (12, 14, "D"), (14, 16, "G"), (16, 18, "A"),
    (18, 20, "D"), (20, 22, "Bm"), (22, 24, "G"), (24, 26, "A"),
    (26, 28, "Bm"), (28, 30, "G"), (30, 32, "D"), (32, 34, "A"),
    (34, 39.5, "Bm"),
    (39.5, 40, "A"), (40, 42, "D"), (42, 43, "G"), (43, 44, "A"), (44, 45, "D"),
]
BREAK = (30.55, 30.8)


def chord_at(t):
    for a, b, c in CHART:
        if a <= t < b:
            return c
    return "D"


def in_any(t, ranges):
    return any(a <= t < b for a, b in ranges)


beats = np.arange(0, DUR, BEAT)
for bt in beats:
    if in_any(bt, [BREAK]):
        continue
    beat_in_bar = int(round(bt / BEAT)) % 4
    c = chord_at(bt)
    notes, root = CH[c]
    mystery = 34 <= bt < 39.5
    full = in_any(bt, [(12, 30.55), (30.8, 34), (39.5, 44)])
    drop = in_any(bt, [(26, 30.55), (30.8, 34)])
    riser_zone = 10.5 <= bt < 12

    # --- bombo ---
    if mystery:
        if beat_in_bar == 0:
            S.place(drums, S.kick(0.55), bt)
    elif drop or 39.5 <= bt < 44:
        S.place(drums, S.kick(0.95), bt)
    elif not riser_zone and bt < 44:
        if beat_in_bar in (0, 2):
            S.place(drums, S.kick(0.85 if full else 0.7), bt)
        if full and beat_in_bar == 3:
            S.place(drums, S.kick(0.45), bt + 0.375)

    # --- palmas / redoblante en 2 y 4 ---
    if (6 <= bt < 10.5 or full) and beat_in_bar in (1, 3) and bt < 44:
        S.place(drums, S.clap(0.8 if full else 0.6), bt, pan=0.05)
        if drop:
            S.place(drums, S.snare(0.35), bt, pan=-0.05)

    # --- guacharaca: larga en el pulso, dos cortas a contratiempo ---
    if bt < 44:
        g = 0.45 if mystery else (0.85 if full else 0.75)
        if riser_zone:
            g *= 0.6
        if not mystery:
            S.place(drums, S.guacharaca(0.2, g), bt, pan=0.35)
        S.place(drums, S.guacharaca(0.06, g * 0.8), bt + 0.25, pan=0.35)
        S.place(drums, S.guacharaca(0.06, g * 0.7), bt + 0.375, pan=0.35)

    # --- hi-hat abierto a contratiempo ---
    if full and bt < 44:
        S.place(drums, S.hat(0.55, open_=True), bt + 0.25, pan=-0.3)

    # --- misterio: tic-tac ---
    if mystery:
        S.place(drums, S.rim(0.55), bt, pan=-0.4)
        S.place(drums, S.rim(0.3), bt + 0.25, pan=0.4)

    # --- bajo tumbao: raíz en 1 y 3, quinta en contratiempo ---
    if bt < 44:
        if mystery:
            if beat_in_bar == 0:
                S.place(bass, S.bass_note(root, 1.8, 0.8), bt)
        elif not riser_zone or beat_in_bar == 0:
            if beat_in_bar in (0, 2):
                S.place(bass, S.bass_note(root, 0.42, 0.95), bt)
            else:
                S.place(bass, S.bass_note(root + 7, 0.2, 0.7), bt + 0.25)

    # --- acordeón: golpes de acorde a contratiempo ---
    if bt < 44 and not mystery and not riser_zone:
        S.place(keys, S.accordion(notes, 0.16, 0.75 if full else 0.6), bt + 0.25, pan=-0.2)

# Pad oscuro del misterio
S.place(keys, S.accordion([47, 54, 59], 5.5, 0.55, bright=900), 34.0, pan=0.0)

# Motivo melódico (respuestas en los huecos de la locución)
MOTIF = [(0, 78, .25), (.25, 76, .25), (.5, 74, .25), (.75, 76, .25), (1.0, 78, .5), (1.5, 81, .5)]
MOTIF2 = [(0, 74, .25), (.25, 71, .25), (.5, 74, .25), (.75, 76, .25), (1.0, 78, .75)]
for start, motif, lvl in [(4.6, MOTIF, 0.7), (11.45, MOTIF2, 0.35), (24.6, MOTIF, 0.7), (33.4, MOTIF2, 0.55),
                          (18.0, MOTIF, 0.25), (20.0, MOTIF2, 0.22), (22.0, MOTIF, 0.22)]:
    for off, m, d in motif:
        S.place(keys, S.accordion([m], d * 0.95, lvl, bright=3400), start + off, pan=0.25)

# FX musicales
S.place(fx, S.riser(1.5, 0.9), 10.5)
for t in (12.0, 26.0, 39.5):
    S.place(fx, S.crash(0.9), t, pan=0.2)
    S.place(fx, S.boom(0.9), t)
# redoble acelerando hacia la revelación
for i, t in enumerate(np.linspace(11.0, 11.94, 12) ** 1.0):
    S.place(drums, S.snare(0.18 + 0.05 * i), t, pan=-0.1)

# Remate final en Re mayor
S.place(drums, S.kick(1.1), 44.0); S.place(fx, S.crash(1.0, 1.0), 44.0)
S.place(bass, S.bass_note(38, 0.9, 1.0), 44.0)
S.place(keys, S.accordion([62, 66, 69, 74], 0.85, 0.95, bright=3800), 44.0)

keys = S.reverb(keys, 1.4, 0.22)
fx = S.reverb(fx, 2.0, 0.25)
drums = S.reverb(drums, 0.8, 0.08)
music = drums * 0.9 + bass * 0.95 + keys * 0.8 + fx * 0.8
# cola: fade a cero en los últimos 0.25 s
fade = int(0.25 * S.SR)
music[:, -fade:] *= np.linspace(1, 0, fade)
music /= np.max(np.abs(music)) + 1e-9
music *= 0.8
sf.write(os.path.join(OUT, "music.wav"), music.T.astype(np.float32), S.SR, subtype="FLOAT")
print("music.wav", music.shape[1] / S.SR, "s")
