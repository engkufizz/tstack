"""Contact sheet of a video, read from the file itself.

Usage: python -I sheet.py <video.mp4> <out.jpg> [t1 t2 ...]

Prints duration, size and whether the file has an audio track, then writes a
grid of frames labelled with their time. Default times suit a 20 s video.
Needs opencv-python and numpy.
"""
import sys

import cv2
import numpy as np

video, out = sys.argv[1], sys.argv[2]
times = [float(t) for t in sys.argv[3:]] or [1, 4, 7, 10, 13, 16, 18, 19.8]

cap = cv2.VideoCapture(video)
if not cap.isOpened():
    sys.exit(f"cannot open {video}")
fps = cap.get(cv2.CAP_PROP_FPS) or 24
duration = cap.get(cv2.CAP_PROP_FRAME_COUNT) / fps
w, h = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
with open(video, "rb") as f:
    head = f.read()
audio = b"SoundHandler" in head or b"mp4a" in head
print(f"duration {duration:.2f}s  size {w}x{h}  audio track: {'yes' if audio else 'NO'}")

tw = 180
th = int(tw * h / w) if w else 320
frames = []
for t in times:
    cap.set(cv2.CAP_PROP_POS_MSEC, min(t, duration - 0.05) * 1000)
    ok, f = cap.read()
    if not ok:
        f = np.zeros((h or th, w or tw, 3), np.uint8)
    f = cv2.resize(f, (tw, th))
    cv2.putText(f, f"{t:g}", (5, 20), 0, 0.6, (0, 255, 255), 2)
    frames.append(f)
while len(frames) % 4:
    frames.append(np.zeros_like(frames[0]))
rows = [np.hstack(frames[i:i + 4]) for i in range(0, len(frames), 4)]
cv2.imwrite(out, np.vstack(rows))
print(out)
