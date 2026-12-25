# kling-20s-video

Make a 20-second 3D animated advert, in a Pixar and Disney inspired style, for
any project or business. Claude writes a four-scene story with spoken lines,
generates it with Kling 4.5 through your own signed-in Kling account in Chrome,
downloads it and checks it.

For a longer 60-second story film, use
[kling-60s-video](../kling-60s-video/README.md). For motion graphics built
from your product's real screens, use
[marketing-video](../marketing-video/README.md).

## Before you start

- Chrome with the **Claude in Chrome** extension, signed in.
- In that Chrome, sign in to <https://kling.ai> with enough credits. One
  20-second 480p Draft costs about **40 credits**. Claude never buys credits.
- Python 3 with `pip install opencv-python numpy`, to check the video.

## How to use it

Open Claude Code in your project folder and ask, in English or Malay:

```
Make a 20-second Pixar-style video for this business.
```

```
Buat video Kling 20 saat untuk app ni.
```

```
Lagi yang lain.   (right after a 20-second video: a new story, same rules)
```

## What happens

1. **Learns the business** from your README, `CLAUDE.md`, pricing and live
   site, plus the log of earlier videos in `marketing/kling-prompts.md`, so it
   never repeats a story.
2. **Writes the story** in four 5-second scenes: the problem, the product
   arrives, the features in action, the happy ending with your logo. It tells
   you the story in a line or two, then goes ahead.
3. **Generates in Kling** at 480p Draft, 20 s, 9:16. It checks the settings
   and your credits first, then waits about 5 minutes for the render.
4. **Downloads** the video and copies it into `marketing/` as
   `<brand>-iklan-kling-4.5-pixar-20s-v<N>-<story>.mp4`.
5. **Checks the file** with a contact sheet: all four scenes, the logo spelled
   right, no wrong text or numbers on screen, about 20 s with sound.
6. **Hands it over** and adds the prompt and what went wrong to the log.

## Good to know

- Voices never say the brand name, because Kling mispronounces it. The name
  appears only as on-screen text at the end.
- Claude cannot hear the audio, so listen once yourself for clear speech.
- If you like the draft, press **Generate HD** in Kling for the final version
  within 14 days. That costs more credits.
- Tell Claude a rule once ("jangan sebut nama jenama") and it saves it in the
  log's **Rules** section for every later video.
- Check a video yourself, from this folder:

  ```
  python -I scripts/sheet.py video.mp4 sheet.jpg
  ```
