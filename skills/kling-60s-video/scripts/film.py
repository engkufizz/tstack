"""Join, inspect and transcribe Kling clips.

  film.py join p1.mp4 p2.mp4 --out film.mp4 --title "Brand" --tagline "..." [--logo l.png] [--bg 0xRRGGBB --fg 0xRRGGBB]
  film.py sheet film.mp4 sheet.jpg [--step 1.5]
  film.py zoom film.mp4 out.png (--at 25 | --from 24 --to 27) [--crop x:y:w:h]
  film.py cuts film.mp4
  film.py speech film.mp4 [--lang ms] [--words]

Needs imageio-ffmpeg, opencv-python and numpy; speech also needs faster-whisper.
"""
import argparse, math, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path

for stream in (sys.stdout, sys.stderr):
    stream.reconfigure(encoding="utf-8")

import cv2
import imageio_ffmpeg
import numpy as np

FF = imageio_ffmpeg.get_ffmpeg_exe()
BOLD = ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf",
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
REGULAR = ["C:/Windows/Fonts/seguisb.ttf", "C:/Windows/Fonts/arial.ttf",
           "/System/Library/Fonts/Supplemental/Arial.ttf",
           "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]


def ff(*args, cwd=None):
    r = subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", *map(str, args)],
                       cwd=cwd, capture_output=True)
    if r.returncode:
        if Path(str(args[-1])).suffix == ".mp4":
            Path(args[-1]).unlink(missing_ok=True)
        sys.exit("ffmpeg failed:\n" + r.stderr.decode("utf-8", "replace"))


def info(path):
    if not Path(path).is_file():
        sys.exit(f"no such file: {path}")
    text = subprocess.run([FF, "-hide_banner", "-i", str(path)], capture_output=True).stderr.decode("utf-8", "replace")
    d = re.search(r"Duration: (\d+):(\d+):([\d.]+)", text)
    v = re.search(r"Video:.*?(\d{2,5})x(\d{2,5})", text)
    fps = re.search(r"([\d.]+) fps", text)
    if not d or not v:
        sys.exit(f"not a readable video: {path}")
    return dict(dur=int(d[1]) * 3600 + int(d[2]) * 60 + float(d[3]), w=int(v[1]), h=int(v[2]),
                fps=float(fps[1]) if fps else 24.0, audio="Audio:" in text)


def frames(path):
    cap, n = cv2.VideoCapture(str(path)), 0
    fps = cap.get(cv2.CAP_PROP_FPS) or 24
    while True:
        ok, f = cap.read()
        if not ok:
            return
        yield n / fps, f
        n += 1


def wrap(text, width):
    lines = [""]
    for word in text.split():
        if lines[-1] and len(lines[-1]) + 1 + len(word) > width:
            lines.append("")
        lines[-1] = (lines[-1] + " " + word).strip()
    return lines


def join(a):
    clips = [info(c) for c in a.clips]
    for path, c in zip(a.clips, clips):
        if not c["audio"]:
            sys.exit(f"{path} has no sound")
        if (c["w"], c["h"]) != (clips[0]["w"], clips[0]["h"]):
            sys.exit("the clips differ in size; check the ratio used in Kling")
    w, h, fps = clips[0]["w"], clips[0]["h"], clips[0]["fps"]
    out = Path(a.out).resolve()
    if out.exists() and not a.force:
        sys.exit(f"{out} exists; choose a new name (-v2) or pass --force")
    out.parent.mkdir(parents=True, exist_ok=True)
    n = len(clips)
    body = sum(c["dur"] for c in clips)
    total = body - a.cover + a.card if a.title else body
    if a.title and not 0 < a.cover <= a.card:
        sys.exit("--cover must be above 0 and no longer than --card")
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        args = []
        for c in a.clips:
            args += ["-i", Path(c).resolve()]
        g = "".join(f"[{i}:v]fps={fps},setsar=1,format=yuv420p[v{i}];"
                    f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo[a{i}];" for i in range(n))
        g += "".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[joined][sound];[joined]fps={fps}[body];"
        if a.title:
            for name, options in (("bold.ttf", BOLD), ("regular.ttf", REGULAR)):
                font = next((p for p in options if os.path.exists(p)), None)
                if not font:
                    sys.exit("no usable font found; add one to the lists in film.py")
                shutil.copy(font, tmp / name)
            if a.bg:
                ff("-f", "lavfi", "-i", f"color={a.bg}:s={w}x{h}", "-frames:v", 1, tmp / "bg.png")
            else:
                last = None
                for t, last in frames(a.clips[-1]):
                    if t >= clips[-1]["dur"] - a.cover:
                        break
                blur = cv2.GaussianBlur(last, (0, 0), w / 16)
                cv2.imwrite(str(tmp / "bg.png"), (blur * 0.5).astype(np.uint8))
            fg = a.fg or ("0x111827" if a.bg else "white")
            draw, y = [], h * (0.45 if a.logo else 0.38)

            def line(text, font, size):
                nonlocal y
                f = f"t{len(draw)}.txt"
                (tmp / f).write_text(text, encoding="utf-8")
                draw.append(f"drawtext=fontfile={font}:textfile={f}:expansion=none:fontsize={size:.0f}:"
                            f"fontcolor={fg}:x=(w-text_w)/2:y={y:.0f}")
                y += size * 1.35

            title = min(w * 0.115, w * 0.86 / (0.6 * len(a.title)))
            line(a.title, "bold.ttf", title)
            y += w * 0.03
            for t in wrap(a.tagline or "", 28):
                line(t, "regular.ttf", min(w * 0.052, w * 0.88 / (0.56 * max(len(t), 1))))
            args += ["-loop", 1, "-framerate", fps, "-t", a.card, "-i", "bg.png"]
            card = ",".join(draw)
            if a.logo:
                args += ["-i", Path(a.logo).resolve()]
                g += (f"[{n + 1}:v]scale={w * 0.3:.0f}:-1[logo];"
                      f"[{n}:v][logo]overlay=(W-w)/2:{h * 0.42:.0f}-h[cb];[cb]{card}")
            else:
                g += f"[{n}:v]{card}"
            g += (f",fps={fps},setsar=1,format=yuv420p[card];"
                  f"[body][card]xfade=transition=fade:duration=0.5:offset={body - a.cover:.3f}[v];"
                  f"[sound]afade=t=out:st={body - 1.2:.3f}:d=1.2,apad=whole_dur={total:.3f}[a]")
        else:
            g += "[body]null[v];[sound]anull[a]"
        ff(*args, "-filter_complex", g, "-map", "[v]", "-map", "[a]", "-t", f"{total:.3f}",
           "-c:v", "libx264", "-crf", 18, "-preset", "slow", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", out, cwd=tmp)
    i = info(out)
    print(f"{out}\n{i['dur']:.2f}s  {i['w']}x{i['h']}  sound: {'yes' if i['audio'] else 'NO'}")


def tile(pics, cols, out):
    while len(pics) % cols:
        pics.append(np.zeros_like(pics[0]))
    grid = np.vstack([np.hstack(pics[i:i + cols]) for i in range(0, len(pics), cols)])
    cv2.imencode(Path(out).suffix or ".png", grid)[1].tofile(str(out))
    print(out)


def label(f, t):
    cv2.putText(f, f"{t:.2f}", (4, 16), 0, 0.5, (0, 0, 0), 3)
    cv2.putText(f, f"{t:.2f}", (4, 16), 0, 0.5, (0, 255, 255), 1)
    return f


def sheet(a):
    i = info(a.video)
    print(f"{i['dur']:.2f}s  {i['w']}x{i['h']}  sound: {'yes' if i['audio'] else 'NO'}")
    pics, due = [], 0.0
    for t, f in frames(a.video):
        if t + 1e-6 >= due:
            pics.append(label(cv2.resize(f, (200, round(200 * i["h"] / i["w"])), interpolation=cv2.INTER_AREA), t))
            due += a.step
    out = Path(a.out)
    for n in range(0, len(pics), 21):
        tile(pics[n:n + 21], 7, out.with_name(f"{out.stem}{n // 21 + 1}{out.suffix}"))


def zoom(a):
    i = info(a.video)
    x, y, w, h = map(int, a.crop.split(":")) if a.crop else (0, 0, i["w"], i["h"])
    if x < 0 or y < 0 or x + w > i["w"] or y + h > i["h"]:
        sys.exit(f"--crop is outside the {i['w']}x{i['h']} picture")
    single = a.at is not None
    if not single and (a.start is None or a.end is None):
        sys.exit("give --at, or both --from and --to")
    lo, hi = (a.at, a.at + 0.5 / i["fps"]) if single else (a.start, a.end)
    k = min(1400 / w, 1400 / h) if single else 140 / w
    pics = []
    for t, f in frames(a.video):
        if t > hi + 1e-6:
            break
        if t >= lo - 0.5 / i["fps"]:
            p = cv2.resize(f[y:y + h, x:x + w], None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)
            pics.append(p if single else label(p, t))
    if not pics:
        sys.exit("no frame at that time")
    tile(pics[:1] if single else pics, 1 if single else 10, a.out)


def cuts(a):
    prev = None
    for t, f in frames(a.video):
        s = cv2.resize(f, (48, 84), interpolation=cv2.INTER_AREA).astype(int)
        if prev is not None and abs(s - prev).mean() > a.threshold:
            print(f"{t:.3f}")
        prev = s


def speech(a):
    from faster_whisper import WhisperModel
    with tempfile.TemporaryDirectory() as tmp:
        raw = Path(tmp) / "a.raw"
        ff("-i", Path(a.video).resolve(), "-ac", 1, "-ar", 16000, "-f", "f32le", raw)
        audio = np.fromfile(raw, np.float32)
    segments, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(
        audio, language=a.lang, word_timestamps=True)
    for s in segments:
        words = s.words or []
        start, end = (words[0].start, words[-1].end) if words else (s.start, s.end)
        print(f"{start:6.2f} - {end:6.2f} {s.text}")
        if a.words:
            print("        " + " ".join(f"{x.word.strip()}@{x.start:.2f}" for x in words))


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
s = p.add_subparsers(required=True)
c = s.add_parser("join"); c.set_defaults(run=join)
c.add_argument("clips", nargs="+"); c.add_argument("--out", required=True)
c.add_argument("--title"); c.add_argument("--tagline"); c.add_argument("--logo")
c.add_argument("--bg"); c.add_argument("--fg"); c.add_argument("--force", action="store_true")
c.add_argument("--card", type=float, default=5, help="seconds the end card lasts")
c.add_argument("--cover", type=float, default=3, help="seconds of the last clip the card covers")
c = s.add_parser("sheet"); c.set_defaults(run=sheet)
c.add_argument("video"); c.add_argument("out"); c.add_argument("--step", type=float, default=1.5)
c = s.add_parser("zoom"); c.set_defaults(run=zoom)
c.add_argument("video"); c.add_argument("out"); c.add_argument("--at", type=float)
c.add_argument("--from", dest="start", type=float); c.add_argument("--to", dest="end", type=float)
c.add_argument("--crop")
c = s.add_parser("cuts"); c.set_defaults(run=cuts)
c.add_argument("video"); c.add_argument("--threshold", type=float, default=25)
c = s.add_parser("speech"); c.set_defaults(run=speech)
c.add_argument("video"); c.add_argument("--lang"); c.add_argument("--words", action="store_true")
a = p.parse_args()
a.run(a)
