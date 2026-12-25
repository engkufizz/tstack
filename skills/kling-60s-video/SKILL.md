---
name: kling-60s-video
description: Invent an original, emotional or exciting short-film story and turn it into a finished 60-second 3D animated marketing video for whatever project or business the user is working on, using Kling 4.5 in their real Chrome plus an ffmpeg end card. Use when the user says "boleh buatkan", "nak lagi yang lain", "lagi yang lain", "hari seterusnya", "episod seterusnya", "buat untuk cerita ni pula", pastes a storyboard, or asks for a cerita, short film, storytelling advert or 60-second/1-minute AI video, in any project, even without naming Kling. Also use for fixing such a video (typos, stray objects, subtitles). For a video they call 20-second or short, use kling-20s-video; for motion graphics made from the product's real screens, use marketing-video.
---

# Kling 60-second story video

One short message from the user ("boleh buatkan", "lagi yang lain") should end in a finished video file. You are the writer, director and editor. People should enjoy the story first and find the brand second.

Reply in the user's language, usually Malay. `SKILL` means this skill's folder.

## What the message means

| User says | Do |
|---|---|
| "Boleh buatkan", "nak lagi yang lain", "hari/episod seterusnya" | Invent a **new** story and make the video |
| A genre or theme ("cerita sedih pula", "ayah dan anak") | New story in that genre, make the video |
| A pasted storyboard ("buat untuk cerita ni pula") | Make that story. Keep its plot and lines; shorten lines only so they fit, and say which |
| "Bagi idea/skrip/cerita je" | Write the story in the format in `references/storytelling.md` and stop |
| "Improve cerita ni", "teruskan" | Improve the same story, or carry on from the last unfinished step |
| "Betulkan ...", with a screenshot | Repair the existing file: `references/repairs.md` |

If "lagi yang lain" follows a 20-second video made in this conversation, that is `kling-20s-video`'s job.

Do not ask for a genre, or for approval of the story: the user chose this skill so they would not have to. Stop for the user only when credits are short, Kling needs a sign-in, or facts about the business are missing and cannot be found.

## 1. Learn the business and what was made before

1. Read `AGENTS.md` / `CLAUDE.md` / `README.md` and the product's own pages. Find: exact brand spelling, who buys, what it truly does, audience rules, brand colour, logo. Never invent a feature, price or claim. In a folder with no project, ask once what the business is.
2. Read `marketing/kling-prompts.md`, the log shared with `kling-20s-video`. Obey its **Rules** section. Its entries, plus the file names in the marketing folder, are the stories you may not repeat. An entry marked **PENDING** is a story the user already asked for: finish it before inventing another when they say "teruskan" or "boleh buatkan".

## 2. Write the story

Read `references/storytelling.md` first, every time you invent a story. Then tell the user the title and the story in two or three lines and keep going.

## 3. Turn it into two prompts

The film is two Kling clips of **29 s** plus an end card made by script: 60 s in total. Split the scenes 3 + 3 at a scene boundary. Kling remembers nothing between clips, so the second prompt must stand alone.

```
Cinematic Pixar-style 3D animation, <mood>, <music>, vertical 9:16. Setting: <place>. Characters: <CHARACTER BLOCK>. Scene 1 (0-9s): <what we see and do>. <Name> says <emotion>: "<line>" Scene 2 (9-19s): ... Scene 3 (19-29s): ... All dialogue spoken in <Bahasa Melayu with a natural Malaysian accent>. No subtitles, no captions, no on-screen text, no logo.
```

- **Character block: copy it word for word into both prompts.** Give age, ethnicity, hair colour and style, and each garment with its colour, collar and trim. Vague words drift: "greying hair" came out dark in one clip and grey in the other, and a plain collar gained blue trim. If clothes change, say so in the scene.
- **1,400-1,800 characters** a clip, on one line (a line break may submit the form).
- **At most about 40 spoken words a clip**, one or two short lines a scene, or speech is rushed or cut. Say "No spoken words in this scene" where silence matters.
- **The brand name is never spoken**; Kling mispronounces it. It appears on the end card.
- **No readable text in the picture.** Kling misspelled it in most films ("Belajaar", "menjada", "Kemanusaan"). Tell the story with objects and faces. If the plot needs a note, use at most four short words and expect to check and repair it.
- **Last scene of clip 2:** action ends by about 24 s, then "the camera slowly pulls away, calm, music resolving" while the narrator says one closing line of 15 words or fewer, written as "Narrator (21-26s)". The end card covers the last 3 s and the sound fades in the last second, so nothing important may happen there.
- Original characters only. Pixar-style describes the look; do not put characters from existing films, anime or games in an advert.

## 4. Generate in Chrome

Kling is signed in in the user's **real Chrome** (Claude in Chrome), not the built-in browser. Load in one call:

`select:mcp__claude-in-chrome__tabs_context_mcp,mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__computer,mcp__claude-in-chrome__browser_batch,mcp__claude-in-chrome__find,mcp__claude-in-chrome__javascript_tool,mcp__claude-in-chrome__tabs_close_mcp`

Click positions move with the window size, so take them from a fresh screenshot.

1. Open `https://kling.ai/app/video/new` with `newTab: true`, wait about 5 s, take a screenshot. The bar at the bottom should read **Video Generation · Kling 4.5 Preview · Keyframes**.
2. Click the settings chip and set **480p Draft**, duration (triple-click the number, type `29`, press Tab), ratio **9:16**, output **1**. Close the menu by clicking the chip again; a click on empty space opens a video from the grid.
3. Click the prompt box and type prompt 1. The Generate button now shows the price. Read the chip and the balance:
   ```js
   [[...document.querySelectorAll('*')].filter(e=>!e.children.length&&/480p Draft/.test(e.textContent)).map(e=>e.parentElement.textContent.trim()).pop(),
    [...document.querySelectorAll('a,div,span')].filter(e=>!e.children.length&&/^\d+$/.test(e.textContent.trim())&&e.getBoundingClientRect().x<70&&e.getBoundingClientRect().width).map(e=>e.textContent.trim())[0]]
   ```
   It must say `480p Draft · 29s · 9:16 · 1`.
4. **Credits.** You need twice the price on the button. On 23 December 2026 it was 4 credits a second, so 232 for two clips; launch offers had halved it before, so trust the button. If the balance is short, generate nothing: tell the user the price, the balance and the gap, and offer the longest version it covers or waiting for a top-up. Save the story and both prompts to the log as **PENDING**. Never buy credits or change the plan.
5. Click Generate and wait for the "Submitted" toast. Then **set the ratio to 9:16 again**: Kling resets it to Auto after each submit. Type prompt 2, check the chip, and generate.
6. Rendering takes 5-15 minutes. Run `sleep 540` with Bash in the background and end the turn with a short status. Take one screenshot on waking; wait again if a tile still says Creating. "Task generation failed. Credits returned" costs nothing: submit that prompt once more.

## 5. Download and join

1. The newest tile is first, so clip 2 is left of clip 1. The user may be generating too: open a tile and match its prompt before pressing **Download**. Download clip 1, close the viewer (X, top left), then clip 2.
2. `ls -t ~/Downloads/kling_*.mp4 | head -2` gives clip 2, then clip 1. Copy them to the scratchpad as `p1.mp4` and `p2.mp4`. Close the Kling tab.
3. Join them and add the end card:
   ```bash
   python SKILL/scripts/film.py join p1.mp4 p2.mp4 --out "marketing/<brand>-iklan-kling-<story-slug>-60s.mp4" \
     --title "<Brand>" --tagline "<short tagline>" [--logo logo.png] [--bg 0xFBF7EE --fg 0x0F1B3D]
   ```
   Without `--bg`, the card sits on a blurred copy of the picture it replaces. Never overwrite a finished video; add `-v2`.

If `film.py` reports a missing package: `python -m pip install imageio-ffmpeg opencv-python numpy faster-whisper`.

## 6. Check it before the user does

```bash
python SKILL/scripts/film.py sheet  <film.mp4> <scratchpad>/sheet.jpg
python SKILL/scripts/film.py speech <film.mp4> --lang ms
```

Read the sheets and look for:

- **Every word on screen**, letter by letter. A contact sheet is too small: enlarge it with `film.py zoom <film.mp4> <out.png> --at 25 --crop x:y:w:h`. "Belajaar" was once reported as correct because nobody zoomed in.
- Characters that change between clips, extra fingers or people, and things that appear from nowhere, such as a water drop on a neck.
- Scenes missing or out of order, and anything culturally wrong (uniform, tudung, signs).
- Speech: every line present and none cut off at 29 s or at the end. The transcript misspells words, so treat a small difference as a doubt to report, not a fault. It also invents "Terima kasih kerana menonton" over silent endings; ignore that.

Fix what `references/repairs.md` covers without being asked, since it costs no credits. Regenerate a clip only if the user agrees, because that does.

## 7. Hand over and log

1. Send the film with `SendUserFile`.
2. Reply briefly: title and story in a line, where the file is, what you repaired, what is still imperfect (with times), where you changed their script, credits used and left. You cannot hear: say the speech was checked by transcript only and name the words to listen for.
3. Mention that **Generate HD** in Kling makes the final 1080p version within 14 days and costs more credits. HD is a new render, so repairs and the join must be redone; keep the commands in the log.
4. Append to `marketing/kling-prompts.md`, creating it if missing with a `## Rules` section at the top:
   ```
   ## <date> 60s: <Title>
   File: `<name>.mp4`   Genre: <genre>
   Story: <problem, turn, ending in one or two lines>
   Problems: <what Kling got wrong; repairs made>
   <both prompts in code blocks, and the join command>
   ```
   When the user states a lasting preference, add it to **Rules** so the next session follows it.

Do not commit videos unless asked.
