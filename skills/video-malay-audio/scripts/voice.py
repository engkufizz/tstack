"""Malay voice-over for a video folder. Usage: voice.py doctor | styles [voice] | say "text" out.wav [voice] [style] | make <dir> | mix <dir> | dub <dir> video.mp4 out.mp4"""
import difflib, glob, hashlib, json, os, re, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, resample_poly, sosfilt

sys.stdout.reconfigure(encoding="utf-8")
HOME = os.environ.get("TINY_TTS_HOME", "D:/Tengku/Tiny-TTS")
MODEL = os.path.join(HOME, "model")
ENV = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "marketing-video", "scripts", "env.mjs")
R = 48000
FX = {"": None, "pa": ([330, 4600], 3, .22, ((.11, .2), (.23, .1), (.37, .05))), "phone": ([400, 3200], 2, .0, ())}
die = lambda m: sys.exit("ERROR: " + m)


def tts():
    if not os.path.exists(MODEL + "/xl/pytorch/am.pt"):
        die(f"Tiny-TTS is not in {HOME}; see references/setup.md")
    sys.path.insert(0, MODEL)
    from tinytts.synth import Synth
    d = MODEL + "/xl/pytorch/"
    return Synth(d + "am.pt", d + "voc.pt", d + "meta.json", "cpu")


def whisper():
    from faster_whisper import WhisperModel
    return WhisperModel("small", device="cpu", compute_type="int8", local_files_only=True)


def hear(w, x, rate, **k):
    x = resample_poly(x, 16000, rate).astype(np.float32)
    return list(w.transcribe(x, language="ms", beam_size=3, **k)[0])


def ffmpeg():
    u = "file:///" + os.path.abspath(ENV).replace("\\", "/")
    p = subprocess.run(["node", "--input-type=module", "-e", f"import('{u}').then(m=>console.log(m.findFfmpeg()||''))"], capture_output=True, text=True).stdout.strip()
    return p or die("ffmpeg not found; run the marketing-video doctor")


def styles(voice):
    return list(json.load(open(MODEL + "/xl/pytorch/styles.json", encoding="utf-8"))["prompts"]["malay_" + voice])


def words(s):
    return re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " "))


def speak(T, l, seed):
    return T(l.get("say", l["text"]), voice="malay_" + l.get("voice", "female"), lang=l.get("lang", "ms"), style=l.get("style"),
             intensity=l.get("intensity", 1), speed=l.get("speed", 1), gap=l.get("pause", 1), pitch_shift=l.get("pitch", 0), seed=seed)


def bell(hz, d=1.4):
    t = np.arange(int(d * R)) / R
    return (np.sin(6.2832 * hz * t) + .4 * np.sin(6.2832 * 2.76 * hz * t) * np.exp(-9 * t)) * np.exp(-4 * t) * np.minimum(1, t / .004)


def make(d):
    cfg = json.load(open(f"{d}/voice.json", encoding="utf-8"))
    video = json.load(open(f"{d}/video.json", encoding="utf-8")) if os.path.exists(f"{d}/video.json") else {}
    L = cfg["lines"]
    if len({l["id"] for l in L}) != len(L): die("two lines have the same id")
    for l in L:
        v = l.get("voice", "female")
        if v not in ("female", "male"): die(f"line {l['id']}: voice must be female or male")
        if l.get("style") and l["style"] not in styles(v): die(f"line {l['id']}: unknown style {l['style']!r}; run: voice.py styles {v}")
        if l.get("fx", "") not in FX: die(f"line {l['id']}: fx must be pa or phone")
    os.makedirs(f"{d}/voice", exist_ok=True)
    W, T = whisper(), None
    placed, t = [], 0.0
    for l in L:
        # A take is kept until something that changes the reading changes.
        key = hashlib.sha1(json.dumps([l.get(k) for k in ("say", "text", "voice", "lang", "style", "intensity", "speed", "pause", "seed", "takes", "pitch")]).encode()).hexdigest()[:12]
        f = f"{d}/voice/{l['id']}-{key}.wav"
        if os.path.exists(f):
            x = wavfile.read(f)[1].astype(float)
        else:
            T = T or tts(); best = None
            for seed in [l["seed"]] if "seed" in l else range(1, l.get("takes", 3) + 1):
                x = speak(T, l, seed).astype(float); h = " ".join(s.text.strip() for s in hear(W, x, 24000))
                score = difflib.SequenceMatcher(None, words(l["text"]), words(h)).ratio()
                if best is None or score > best[0]: best = (score, h, x)
                if score >= .97: break
            score, h, x = best
            # Digits for spoken numbers lower the score without being a fault.
            print(f"{'CHECK' if score < .85 else 'ok   '} {l['id']} {score:.2f} heard: {h}", flush=True)
            for old in glob.glob(f"{d}/voice/{glob.escape(l['id'])}-*.wav"): os.remove(old)
            wavfile.write(f, 24000, x.astype(np.float32))
        x = resample_poly(x, 2, 1); loud = np.flatnonzero(np.abs(x) > .02)
        if not len(loud): die(f"line {l['id']} is silent")
        x = sosfilt(butter(2, 90, "high", fs=R, output="sos"), x[max(0, loud[0] - 1500):loud[-1] + 5000])
        x = np.tanh(x * .11 / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)) * 1.6) / 1.6
        n = len(x); fx = FX[l.get("fx", "")]
        if fx:
            band, drive, dry, echo = fx
            y = np.tanh(sosfilt(butter(2, band, "band", fs=R, output="sos"), x) * drive) / 2.6 * .85
            z = np.pad(y + x * dry, (0, R // 2))
            for delay, g in echo: z[int(delay * R):int(delay * R) + n] += y * g / .85
            x = z
        at = l.get("at", t + cfg.get("gap", .35) if placed else cfg.get("start", .3))
        if placed and at < t: print(f"CHECK {l['id']} starts at {at}s, before the previous line ends at {t:.2f}s")
        placed.append((l, at, at + n / R, x)); t = at + n / R
    D = video.get("duration", t + 1.2)
    if D < t: print(f"CHECK the video is {D}s but the speech ends at {t:.2f}s")
    mix = np.zeros(int(max(D, t + 1) * R))
    def put(x, at): i = int(at * R); x = x[:len(mix) - i]; mix[i:i + len(x)] += x
    for _, at, _, x in placed: put(x, at)
    for c in cfg.get("chime", []): put(bell(659) * .11, c); put(bell(523) * .11, c + .4)
    wavfile.write(f"{d}/voice.wav", R, mix.astype(np.float32))
    print("\nline  start    end  text")
    for l, a, b, _ in placed: print(f"{l['id']:>4} {a:6.2f} {b:6.2f}  {l['text']}")
    print("\nwords:")
    for s in hear(W, mix, R, word_timestamps=True): print("  " + " ".join(f"{w.word.strip()}@{w.start:.2f}" for w in s.words))
    print(f"\nspeech ends at {t:.2f}s; a duration of about {t + 1.2:.0f}s leaves time for the end card")


def duck(d, m, level):
    """Voice over a bed that drops while someone speaks."""
    v = wavfile.read(f"{d}/voice.wav")[1].astype(float)[:len(m)]; v = np.pad(v, (0, len(m) - len(v)))
    e = np.convolve(np.abs(v)[::48], np.ones(250) / 250, "same"); e = np.interp(np.arange(len(v)) / 48, np.arange(len(e)), np.clip(e / .03, 0, 1))
    bed = m * (level * (1 - .68 * e))[:, None]; x = bed + (v * 2.4)[:, None]; x /= max(1, np.abs(x).max() / .95)
    wavfile.write(f"{d}/mix.wav", R, (x * 32767).astype(np.int16))
    on = np.abs(v) > .02; b = np.std(bed[on])
    print("no sound under the voice" if b < 1e-5 else f"voice is {20 * np.log10(np.std(2.4 * v[on]) / b):.0f} dB above the background (12 or more is clear)")


def mux(ff, d, src, dst, rate, D):
    tmp = dst[:-4] + ".tmp.mp4"
    r = subprocess.run([ff, "-v", "error", "-y", "-i", src, "-i", f"{d}/mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                        "-ar", "48000", "-c:a", "aac", "-b:a", rate, "-t", str(D), "-movflags", "+faststart", tmp], capture_output=True, text=True)
    if r.returncode: die(r.stderr)
    os.replace(tmp, dst); print(f"{dst}  {os.path.getsize(dst) / 1e6:.1f} MB")


def listen(ff, d, f):
    subprocess.run([ff, "-v", "error", "-y", "-i", f, "-ar", "16000", "-ac", "1", f"{d}/heard.wav"], check=True)
    print("heard in the finished file:")
    for s in hear(whisper(), wavfile.read(f"{d}/heard.wav")[1] / 32768, 16000): print(f"  {s.start:5.1f}  {s.text.strip()}")


def mix(d):
    d = os.path.abspath(d); cfg = json.load(open(f"{d}/video.json", encoding="utf-8")); D = cfg["duration"]; o = f"{d}/out"
    files = [f"{o}/{cfg['name']}.mp4", f"{o}/{cfg['name']}-share.mp4"]
    for f in files + [f"{d}/voice.wav"]:
        if not os.path.exists(f): die(f"{f} is missing; run make, then render")
    ff = ffmpeg()
    own = f"{d}/score.wav"  # a soundtrack made for this video replaces the generated music
    if not os.path.exists(own):
        r = subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(ENV)), "video.mjs"), "music", d], capture_output=True, text=True)
        if r.returncode: die(r.stderr)
    rate, m = wavfile.read(own if os.path.exists(own) else f"{o}/music.wav")
    if rate != R or m.dtype != np.int16 or m.ndim != 2: die("score.wav must be 48 kHz, 16-bit, stereo")
    m = m[:int(D * R)]; m = np.pad(m, ((0, int(D * R) - len(m)), (0, 0)))
    duck(d, m / 32768, .5)
    for f, rate in zip(files, ("192k", "128k")): mux(ff, d, f, f, rate, D)
    listen(ff, d, files[1])


def dub(d, src, dst):
    if not dst.endswith(".mp4") or os.path.abspath(src) == os.path.abspath(dst): die("give a different .mp4 name for the result, so the original is kept")
    if not os.path.exists(f"{d}/voice.wav"): die("run make first")
    ff = ffmpeg(); info = subprocess.run([ff, "-i", src], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    h = re.search(r"Duration: (\d+):(\d+):([\d.]+)", info) or die(f"cannot read {src}")
    D = int(h[1]) * 3600 + int(h[2]) * 60 + float(h[3]); m = np.zeros((int(D * R), 2))
    if "Audio:" in info:
        subprocess.run([ff, "-v", "error", "-y", "-i", src, "-vn", "-ar", str(R), "-ac", "2", "-c:a", "pcm_s16le", f"{d}/bed.wav"], check=True)
        x = wavfile.read(f"{d}/bed.wav")[1][:len(m)] / 32768; m[:len(x)] = x
    if len(wavfile.read(f"{d}/voice.wav")[1]) / R > D + 1.5: print("CHECK the speech may run past the end of the video")
    duck(d, m, .6); mux(ff, d, src, dst, "160k", D); listen(ff, d, dst)


def doctor():
    ok = True
    for name, test in (("Tiny-TTS", lambda: os.path.exists(MODEL + "/xl/pytorch/am.pt") and len(tts()("Selamat pagi.", voice="malay_female", lang="ms")) > 0), ("speech check", whisper), ("ffmpeg", ffmpeg)):
        try: good, why = bool(test()), "see references/setup.md"
        except (Exception, SystemExit) as e: good, why = False, str(e)
        print(f"{'ok     ' if good else 'MISSING'} {name}{'' if good else ' -> ' + why}"); ok &= good
    sys.exit(0 if ok else 1)


a = sys.argv[1:]
if a[:1] == ["doctor"]: doctor()
elif a[:1] == ["styles"]: print("\n".join(styles(a[1] if len(a) > 1 else "female")))
elif a[:1] == ["say"] and len(a) >= 3:
    l = {"text": a[1], "voice": a[3] if len(a) > 3 else "female", "style": a[4] if len(a) > 4 else None}
    x = speak(tts(), l, 1); wavfile.write(a[2], 24000, x); print(f"{a[2]}  {len(x) / 24000:.1f}s")
elif a[:1] == ["make"] and len(a) == 2: make(a[1])
elif a[:1] == ["mix"] and len(a) == 2: mix(a[1])
elif a[:1] == ["dub"] and len(a) == 4: dub(*a[1:])
else: die(__doc__)
