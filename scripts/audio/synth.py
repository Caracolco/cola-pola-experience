"""Pequeña librería de síntesis (numpy/scipy) usada por make_music.py y make_sfx.py.
Todo el audio del video es ORIGINAL y se genera aquí: sin samples ni loops de terceros."""
import numpy as np
from scipy import signal

SR = 48000
rng = np.random.default_rng(20261203)


def t_axis(dur):
    return np.arange(int(dur * SR)) / SR


def env_ad(n, attack=0.005, decay=0.2, curve=4.0):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    d = np.exp(-np.maximum(t - attack, 0) * curve / max(decay, 1e-4))
    return a * d


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype="bandpass", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype="highpass", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype="lowpass", fs=SR, output="sos"), x)


def midi_hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def saw(freq, t, detune=0.0):
    ph = (freq * (1 + detune)) * t
    return 2 * (ph - np.floor(ph + 0.5))


def square(freq, t, pw=0.5):
    ph = (freq * t) % 1.0
    return np.where(ph < pw, 1.0, -1.0)


# ---------- instrumentos ----------

def kick(level=1.0):
    n = int(0.42 * SR); t = np.arange(n) / SR
    f = 46 + 110 * np.exp(-t * 32)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * env_ad(n, 0.001, 0.32, 5)
    click = hp(rng.standard_normal(n), 2500) * env_ad(n, 0.0005, 0.008, 6) * 0.35
    return (body + click) * level


def snare(level=1.0):
    n = int(0.25 * SR); t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 185 * t) * env_ad(n, 0.001, 0.08, 5) * 0.6
    nz = bp(rng.standard_normal(n), 1500, 9000) * env_ad(n, 0.001, 0.16, 5)
    return (tone + nz) * level * 0.8


def clap(level=1.0):
    n = int(0.3 * SR)
    out = np.zeros(n)
    for i, off in enumerate([0, 0.011, 0.023]):
        s = int(off * SR)
        burst = bp(rng.standard_normal(n - s), 900, 5000) * env_ad(n - s, 0.0005, 0.03 if i < 2 else 0.18, 5)
        out[s:] += burst * (0.7 if i < 2 else 1.0)
    return out * level * 0.7


def hat(level=1.0, open_=False):
    n = int((0.22 if open_ else 0.05) * SR)
    return hp(rng.standard_normal(n), 7000, 3) * env_ad(n, 0.0005, 0.18 if open_ else 0.03, 5) * level * 0.5


def guacharaca(length=0.07, level=1.0):
    """Raspador (guacharaca) — el sello rítmico de la cumbia: ruido filtrado con 'dientes'."""
    n = int(length * SR); t = np.arange(n) / SR
    teeth = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 62 * t))  # rugosidad de las ranuras
    nz = bp(rng.standard_normal(n), 2600, 7800) * teeth
    shape = np.sin(np.pi * np.clip(t / length, 0, 1)) ** 0.6
    return nz * shape * level * 0.42


def rim(level=1.0):
    n = int(0.06 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1700 * t) * 0.6 + bp(rng.standard_normal(n), 2000, 6000) * 0.4) * env_ad(n, 0.0005, 0.02, 5) * level * 0.5


def bass_note(midi, dur, level=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = midi_hz(midi)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.18 * saw(f, t)
    x = lp(x, 900)
    e = env_ad(n, 0.004, dur * 0.9, 2.2)
    e[-int(0.01 * SR):] *= np.linspace(1, 0, int(0.01 * SR))
    return x * e * level * 0.55


def accordion(midis, dur, level=1.0, bright=2600):
    """Timbre tipo acordeón: dientes de sierra desafinados + trémolo, filtrado."""
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for m in midis:
        f = midi_hz(m)
        x += saw(f, t) + saw(f, t, 0.0045) * 0.8 + square(f * 2, t, 0.3) * 0.12
    x /= max(1, len(midis))
    x *= 1 + 0.18 * np.sin(2 * np.pi * 6.2 * t)  # trémolo de fuelle
    x = lp(x, bright)
    e = env_ad(n, 0.012, dur * 0.85, 1.8)
    e[-int(0.015 * SR):] *= np.linspace(1, 0, int(0.015 * SR))
    return x * e * level * 0.35


def pluck(midi, dur=0.35, level=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = midi_hz(midi)
    x = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t) + 0.2 * np.sin(2 * np.pi * 3 * f * t))
    return x * env_ad(n, 0.002, dur * 0.5, 5) * level * 0.4


def crash(level=1.0, dur=2.2):
    n = int(dur * SR)
    x = hp(rng.standard_normal(n), 4500, 2) + 0.3 * bp(rng.standard_normal(n), 3000, 8000)
    return x * env_ad(n, 0.002, dur, 3.2) * level * 0.32


def boom(level=1.0, dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 32 + 70 * np.exp(-t * 9)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, dur, 3.5)
    x += lp(rng.standard_normal(n), 400) * env_ad(n, 0.001, 0.25, 5) * 0.5
    return x * level


def riser(dur=1.5, level=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    out = np.zeros(n)
    # barrido de filtro por bloques
    blocks = 40
    for i in range(blocks):
        a, b = i * n // blocks, (i + 1) * n // blocks
        fc = 400 * (12000 / 400) ** (i / blocks)
        out[a:b] = bp(nz[a:b], fc * 0.6, min(fc * 1.6, 20000))
    return out * (t / dur) ** 2 * level * 0.5


def whoosh(dur=0.45, level=1.0, up=True):
    n = int(dur * SR); t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    out = np.zeros(n)
    blocks = 24
    for i in range(blocks):
        a, b = i * n // blocks, (i + 1) * n // blocks
        k = i / blocks if up else 1 - i / blocks
        fc = 500 * (9000 / 500) ** k
        out[a:b] = bp(nz[a:b], fc * 0.5, min(fc * 1.5, 20000))
    shape = np.sin(np.pi * t / dur) ** 1.5
    return out * shape * level * 0.6


def stamp_thud(level=1.0):
    n = int(0.6 * SR)
    x = boom(1.0, 0.6)[:n] * 0.9
    x[: int(0.05 * SR)] += bp(rng.standard_normal(int(0.05 * SR)), 300, 3000) * env_ad(int(0.05 * SR), 0.0005, 0.03, 5) * 0.8
    return x * level


def blip(freqs=(1046.5, 1568.0), dur=0.09, level=1.0):
    out = []
    for f in freqs:
        n = int(dur * SR); t = np.arange(n) / SR
        out.append(np.sin(2 * np.pi * f * t) * env_ad(n, 0.002, dur, 3))
        out.append(np.zeros(int(0.03 * SR)))
    return np.concatenate(out) * level * 0.35


def shimmer(dur=1.4, level=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for i, m in enumerate([86, 90, 93, 98, 102]):
        s = int(i * 0.06 * SR)
        nn = n - s; tt = np.arange(nn) / SR
        x[s:] += np.sin(2 * np.pi * midi_hz(m) * tt) * env_ad(nn, 0.003, 0.9, 4)
    return x * level * 0.18


def place(buf, clip, t0, gain=1.0, pan=0.0):
    """Suma un clip mono en un buffer estéreo (2, N) en el segundo t0."""
    s = int(round(t0 * SR))
    if s >= buf.shape[1]:
        return
    e = min(buf.shape[1], s + len(clip))
    c = clip[: e - s] * gain
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    buf[0, s:e] += c * l * 1.4142
    buf[1, s:e] += c * r * 1.4142


def reverb(x, seconds=1.6, mix=0.18):
    n = int(seconds * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.5 / seconds)
    ir = lp(ir, 6000); ir /= np.sqrt(np.sum(ir ** 2))
    wet = np.stack([signal.fftconvolve(x[0], ir)[: x.shape[1]], signal.fftconvolve(x[1], ir[::-1])[: x.shape[1]]])
    return x * (1 - mix) + wet * mix
