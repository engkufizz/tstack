# kling-60s-video

Turn one short message into a finished 60-second 3D animated short film for
your project or business. Claude invents an original story worth watching for
its own sake, generates it as two Kling 4.5 clips through your own signed-in
Kling account in Chrome, joins them with a brand end card, checks every frame
and the speech, and repairs small faults for free.

For a quick 20-second advert, use
[kling-20s-video](../kling-20s-video/README.md).

## Before you start

- Chrome with the **Claude in Chrome** extension, signed in.
- In that Chrome, sign in to <https://kling.ai> with enough credits. Two
  29-second 480p Draft clips cost about **232 credits** (4 a second in
  December 2026; Claude reads the real price from the Generate button). Claude
  never buys credits.
- Python 3 with:

  ```
  pip install imageio-ffmpeg opencv-python numpy faster-whisper
  ```

## How to use it

Open Claude Code in your project folder and ask, in English or Malay:

| Say | Claude does |
|---|---|
| "Boleh buatkan", "lagi yang lain", "episod seterusnya" | Invents a new story and makes the video |
| "Cerita sedih pula", "ayah dan anak" | A new story in that genre or theme |
| Paste a storyboard + "buat untuk cerita ni pula" | Makes your story, keeping its plot and lines |
| "Bagi idea cerita je" | Writes the script only, and stops |
| "Teruskan" | Finishes the last unfinished video |
| "Betulkan ejaan pada 0:25" + a screenshot | Repairs the existing video |

It does not ask you to approve the story first. It stops only when credits are
short, Kling needs you to sign in, or facts about the business are missing.

## What happens

1. **Learns the business** and reads `marketing/kling-prompts.md`, the log
   shared with `kling-20s-video`, so it obeys your saved rules and never
   repeats a story.
2. **Writes the story**: six scenes with a real character, conflict and an
   earned ending (see [references/storytelling.md](references/storytelling.md)).
   It tells you the title and story in two or three lines, then goes ahead.
3. **Generates two 29-second clips** in Kling at 480p Draft, 9:16, with the
   same character description in both so the characters stay the same. If
   credits are short, it saves both prompts as PENDING and tells you the gap.
4. **Joins them** with an end card showing your brand and tagline, 60 s in
   total, saved in `marketing/` as `<brand>-iklan-kling-<story>-60s.mp4`.
5. **Checks it**: a contact sheet, a zoom on every word on screen, and a
   transcript of the speech to find lines that are missing or cut off.
6. **Repairs** stray objects and misspelled text at no credit cost (see
   [references/repairs.md](references/repairs.md)). It regenerates a clip only
   if you agree, because that costs credits.
7. **Hands it over** with what it fixed, what is still imperfect, and the
   credits used, and logs the story and prompts.

## Good to know

- Voices never say the brand name; it appears on the end card.
- Claude checks speech by transcript only, so listen once yourself.
- **Generate HD** in Kling makes the final 1080p version within 14 days. It is
  a new render, so the join and repairs must be redone; the commands are in the
  log.
- The tools, run from this folder:

  | Command | Does |
  |---|---|
  | `python scripts/film.py join p1.mp4 p2.mp4 --out film.mp4 --title "Brand" --tagline "..."` | Joins the clips and adds the end card |
  | `python scripts/film.py sheet film.mp4 sheet.jpg` | Contact sheet |
  | `python scripts/film.py zoom film.mp4 out.png --at 25 --crop x:y:w:h` | Enlarges part of a frame |
  | `python scripts/film.py cuts film.mp4` | Lists shot boundaries |
  | `python scripts/film.py speech film.mp4 --lang ms` | Transcribes the speech |
