"""Synthesise original music and sound effects. Usage: python music.py video.json out.wav"""
import json, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

cfg = json.load(open(sys.argv[1], encoding="utf8"))
D = float(cfg["duration"])
M = cfg.get("music", {})
R = 48000
N = int(R * D)
rng = np.random.default_rng(M.get("seed", 7))
buf = np.zeros((N + R * 3, 2))

T = lambda d: np.arange(int(d * R)) / R
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, c, k="low": sosfilt(butter(2, c, k, fs=R, output="sos"), x)
noise = lambda t: rng.normal(size=len(t))
fade = lambda t, d, a=.004, r=.04: np.minimum(1, t / a) * np.minimum(1, (d - t) / r)


def add(x, t, g=1.0, pan=0.0):
    i = int(t * R)
    if 0 <= i < N:
        x = x[: len(buf) - i]
        buf[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2)
        buf[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2)


def kick(): t = T(.32); return np.sin(2 * np.pi * (48 * t + 3.64 * (1 - np.exp(-28 * t)))) * np.exp(-9 * t)
def hat(): t = T(.12); return filt(noise(t), 7500, "high") * np.exp(-45 * t)
def clap(): t = T(.22); return filt(noise(t), [900, 4500], "band") * np.exp(-22 * t)
def rim(): t = T(.07); return (np.sin(2 * np.pi * 1750 * t) + .6 * np.sin(2 * np.pi * 820 * t)) * np.exp(-75 * t)
def bass(m, d): t = T(d); w = hz(m); return np.tanh(1.6 * (np.sin(2 * np.pi * w * t) + .35 * np.sin(4 * np.pi * w * t))) * np.exp(-4 * t) * fade(t, d)
def keys(m, d): t = T(d); w = 2 * np.pi * hz(m) * t; return (np.sin(w + 1.1 * np.exp(-6 * t) * np.sin(w)) + .15 * np.sin(2 * w)) * np.exp(-3.2 * t) * fade(t, d)
def pluck(m, d): t = T(d); return sum(np.sin(2 * np.pi * hz(m) * k * t) / k ** 1.5 * np.exp(-t * (5 + 3 * k)) for k in range(1, 6)) * fade(t, d)
def lead(m, d): t = T(d); p = 2 * np.pi * np.cumsum(hz(m) * (1 + .006 * np.sin(2 * np.pi * 5.5 * t))) / R; return (np.sin(p) + .12 * np.sin(2 * p)) * fade(t, d, .02, .05)
def bell(m, d=1.1): t = T(d); w = 2 * np.pi * hz(m) * t; return (np.sin(w) + .4 * np.sin(2.76 * w) * np.exp(-9 * t)) * np.exp(-4.5 * t) * fade(t, d)


def whoosh(d=.6):
    t = T(d); x = noise(t)
    return sum(filt(x, [c, c * 1.7], "band") * np.exp(-((t / d - p) / .16) ** 2) for c, p in ((500, .3), (1100, .5), (2400, .68), (4500, .8)))


def pop(): t = T(.14); return np.sin(2 * np.pi * np.cumsum(420 + 700 * np.exp(-40 * t)) / R) * np.exp(-28 * t)
def click(): t = T(.06); return (np.sin(2 * np.pi * 1900 * t) + .5 * np.sin(2 * np.pi * 900 * t)) * np.exp(-90 * t)
def tick(): t = T(.05); return np.sin(2 * np.pi * 2100 * t) * np.exp(-120 * t)
def impact(): t = T(.9); return np.sin(2 * np.pi * (42 * t + 4 * (1 - np.exp(-18 * t)))) * np.exp(-4.5 * t) + .3 * filt(noise(t), 900) * np.exp(-14 * t)
def riser(): t = T(1.2); return filt(noise(t), [900, 6000], "band") * (t / 1.2) ** 3
def fail(): t = T(.45); return filt(((hz(50) * (1 - .1 * t) * t) % 1 - .5), 900) * fade(t, .45, .03, .12)
def chime(): return sum(np.pad(bell(m), (i * 3360, (4 - i) * 3360)) for i, m in enumerate((72, 76, 79, 84, 88))) * .5


CUES = {f.__name__: f for f in (whoosh, pop, click, tick, impact, riser, fail, chime, bell, clap, kick)}
CUES["bell"] = lambda: bell(84, 1.6)

# style: chords (notes, bass), then 8-step patterns: bass, chord, kick, snare, hats
S = {
    "bossa": ([([64, 67, 71, 74], 36), ([64, 67, 69, 72], 33), ([62, 65, 69, 72], 38), ([62, 65, 71, 76], 31)], (0, 3, 4, 7), (0, 3, 5, 6), (0, 4), (2, 5), range(8), 120, keys, rim),
    "pop":   ([([60, 64, 67, 71], 36), ([59, 62, 67, 71], 43), ([60, 64, 69, 72], 45), ([60, 65, 69, 72], 41)], (0, 2, 3, 5, 6), (0, 3, 6), (0, 4), (2, 6), range(1, 8, 2), 116, pluck, clap),
    "lofi":  ([([60, 63, 67, 70], 36), ([60, 63, 68, 72], 44), ([58, 62, 65, 69], 34), ([58, 62, 65, 70], 43)], (0, 3), (0, 5), (0, 5), (2, 6), range(0, 8, 2), 84, keys, rim),
    "hype":  ([([57, 60, 64, 69], 33), ([57, 60, 65, 69], 41), ([55, 60, 64, 67], 36), ([55, 59, 62, 67], 43)], range(8), (0, 3, 6), (0, 2, 4, 6), (2, 6), range(1, 8, 2), 128, pluck, clap),
}
style = M.get("style", "pop")
if style != "none":
    if style not in S:
        sys.exit(f"unknown music style {style!r}; use {', '.join(S)} or none")
    ch, pb, pc, pk, ps, ph, bpm, inst, snare = S[style]
    step = 60 / float(M.get("bpm", bpm)) / 2
    intro, end = float(M.get("intro", 2)), D - 1.0
    phrase = [int(rng.integers(0, 4)) if rng.random() < .6 or k % 8 == 0 else None for k in range(16)]
    for e in range(int(end / step)):
        t = e * step; p = e % 8; notes, root = ch[e // 8 % 4]; full = t >= intro
        if p in pb: add(bass(root, step * 1.4), t, .32)
        if p in pc:
            for i, n in enumerate(notes): add(inst(n, .5), t + i * .006, .085, .25 * (i - 1.5))
        if full:
            if p in pk: add(kick(), t, .42)
            if p in ps: add(snare(), t, .16, -.2)
            if p in ph: add(hat(), t, .06, .35)
            if phrase[e % 16] is not None: add(lead(notes[phrase[e % 16]] + 12, step * 1.7), t, .06, .12)
    for i, n in enumerate(ch[0][0]): add(inst(n, 1.4), end + i * .02, .16)
    add(bass(ch[0][1], .8), end, .4)

buf *= float(M.get("level", 1))
for c in cfg.get("cues", []):
    t, name, *o = c
    if name not in CUES:
        sys.exit(f"unknown cue {name!r}; use {', '.join(CUES)}")
    if not 0 <= t < D:
        sys.exit(f"cue {name!r} at {t}s is outside the video")
    add(CUES[name](), t, o[0] if o else .3, o[1] if len(o) > 1 else 0)

x = buf[:N]
sec = np.arange(N) / R
x = x * (np.minimum(1, sec / .02) * np.clip((D - sec) / .5, 0, 1))[:, None]
peak = np.percentile(np.abs(x), 99.9)
if peak > 0:
    x = np.tanh(x * 1.1 / peak); x *= .89 / np.abs(x).max()
wavfile.write(sys.argv[2], R, (x * 32767).astype(np.int16))
print(f"music: {style}, {len(cfg.get('cues', []))} cues, {D}s")
