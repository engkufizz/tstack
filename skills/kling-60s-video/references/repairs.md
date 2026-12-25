# Repairing a finished film

These repairs cost no credits. Work on a copy, save as `-v2`, `-v3`, and check **every frame** of the repaired shot, not samples: a drop of water once survived in the last three frames because the shot ended 0.13 s later than assumed.

Find ffmpeg with `python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"`.

**Shot boundaries first:** `film.py cuts <film.mp4>`. Limit each repair to its shot.

**Frame strip of a shot:** `film.py zoom <film.mp4> strip.png --from 46.7 --to 49.7 --crop 220:620:80:80` tiles every frame.

## Small unwanted object (drop, speck, stray mark)

```
-vf "delogo=x=242:y=620:w=36:h=46:enable='between(t,46.8,47.95)',delogo=x=246:y=644:w=30:h=46:enable='between(t,47.9,49.575)'"
```

Use one box for each stretch of movement, slightly larger than the object and away from strong edges. It suits smooth areas such as skin, walls and sky.

## Misspelled text

Do not redraw a line in another font; move the letters already there.

1. Enlarge the word with `zoom`, then measure ink per pixel column (background minus grey, summed down the word) to find the gaps between letters. Guessing the cut by eye made letters overlap.
2. **Extra letter:** cut from gap to gap and shift the rest. **Missing letter:** copy the same letter from the same line, with its side gaps. Then shift both halves so the line is centred again.
3. Do it on RGB frames (OpenCV, or `format=gbrp` first). In yuv420 ffmpeg rounds odd positions to even ones and slices letters.
4. If the camera moves, take one frame of the shot as reference, build the repair there, find each frame's movement with `cv2.findTransformECC` (affine), and warp the repair onto it. Fill erased strokes from clean paper beside them; `cv2.inpaint` smears nearby ink.
5. Decode the original clips, not an already repaired file, so quality is lost only once.

If the text is Kling's own end card, it is simpler to cover it with ours: `film.py join` with a `--cover` long enough.

## Subtitles

Only when asked. Use the word times from `film.py speech --words`; whole-segment times are up to 2.5 s early. Show each line 0.1 s before the voice, then burn it in:

```
-vf "subtitles=sub.srt:force_style='FontName=Arial,FontSize=20,Bold=1,Outline=2,MarginV=22'"
```

Run ffmpeg from the folder that holds the `.srt`, because a Windows drive colon breaks the filter.

## Audio

Copy it unchanged with `-c:a copy` when only the picture is repaired. A mispronounced line cannot be repaired here; offer to regenerate the clip and state the price.
