---
name: kling-20s-video
description: Make a 20-second AI-animated marketing video (3D stylized film, Pixar/Disney-inspired) for any project or business with Kling 4.5 at 480p Draft, through the user's own signed-in Kling account in their real Chrome, then download and check it. Use when the user asks for a short animated, 3D, Pixar or Disney style advert with characters and a spoken story, when they say 20 seconds, 20s, pendek or short, or say "buat lagi", "lagi yang lain" or "versi lain" right after a 20-second video in the same conversation. For a 60-second story film, a pasted storyboard, or a bare "boleh buatkan" / "lagi yang lain" with no length given, use kling-60s-video. For motion graphics built from the product's real screens, use marketing-video instead.
---

# Kling 20-second video

Write a 4-scene story about the user's business, generate it in Kling 4.5 at **480p Draft, 20 s, 9:16**, download it, check it from the file, and hand it over. Reply in the user's language (usually Malay). Spoken lines are in the customers' language.

`SKILL` below means this skill's folder.

## 1. Know the business and what was done before

Read before asking:

- The project's `AGENTS.md` / `CLAUDE.md` / `README.md`, pricing, live site: who buys, the problem they feel, the features that can be **shown**, the brand name, the tagline, audience rules (for example, SmartBrain SMK: say "SPM" only for Form 4-5; it covers Tingkatan 1-5).
- `marketing/kling-prompts.md` in the project (or wherever earlier videos are). It logs every prompt already used. If it does not exist, create it after the first video.

"Boleh buatkan" with no other detail: make a new video in the project's usual style. "Lagi yang lain" / "versi lain": a **new story** (new characters, setting and hook) that keeps every rule the user gave earlier, including the rules in the log. Do not repeat a concept in the log.

Do not ask for approval of the script first unless the user asks; generating is cheap (40 credits) and the user judges the video. Do say the story in one or two lines before generating.

## 2. Write the prompt

English scene directions, spoken lines in quotes in the customers' language. About 1,800 characters. Template:

```
3D stylized animated film, Pixar and Disney inspired, <warm cinematic lighting | vibrant colours>, expressive characters, vertical 9:16 <country> <business type> advert, spoken in <Bahasa Melayu with a natural Malaysian accent>. The brand name is never spoken aloud; it only appears as on-screen text.

Scene 1 (0-5s): <the customer's problem, a named character with age, look, clothes, setting>. <Character> (<emotion>): "<short line>"
Scene 2 (5-10s): <the product arrives, magical but concrete>. <Character>: "<short line>"
Scene 3 (10-15s): <the product's real features shown in action>. Narrator (warm, female): "<what it offers, who it is for>"
Scene 4 (15-20s): <the happy result>. A clean glowing logo with the exact text "<Brand Name>" appears at the top of the frame. Narrator: "<tagline / call to action>"

<Smooth | Dynamic> camera moves, <soft uplifting | upbeat> music, no subtitles.
```

Rules learned the hard way:

- **Never let a voice say the brand name.** Kling mispronounces brand names, so the name appears only as on-screen text in scene 4, with the exact spelling in quotes.
- Four scenes of 5 s each, with times written in. With fewer, vaguer scenes Kling drops one (the first try lost the "features" scene).
- Keep each spoken line short; one line per scene.
- Local detail: names, uniforms (white tudung, blue pinafore), houses, schools of the country.
- Avoid text-heavy props other than the logo. Kling makes up wrong numbers and words (a quiz showed "7y - 5 = 26" with no whole-number answer).

## 3. Generate in Chrome

The user's Kling account is signed in in their **real Chrome** (Claude in Chrome), not in the built-in browser, where Kling shows a sign-in page. Load the tools in one call:

`select:mcp__claude-in-chrome__tabs_context_mcp,mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__computer,mcp__claude-in-chrome__find,mcp__claude-in-chrome__javascript_tool,mcp__claude-in-chrome__tabs_close_mcp`

If Chrome is not connected, ask the user to open Chrome with the Claude extension signed in. If Kling asks to sign in, the user signs in.

1. `navigate` to `https://kling.ai/app/video/new` with `newTab: true`. It opens the creations grid with a prompt bar at the bottom.
2. Screenshot. Check the bottom bar: **Video Generation · Kling 4.5 Preview · Keyframes · 480p Draft · 20s · 9:16 · 1**. The settings sometimes reset (to 720p · 5s · 16:9, or 30s · Auto after a submit), so check every time. If they are wrong, click the settings chip (about x 945, y 778 in a 1427x840 frame) and set:
   - Resolution **480p Draft**
   - Duration: triple-click the number box, type `20`, press Tab
   - Ratio **9:16**, Output **1**
   Then zoom on the chip to confirm it reads `480p Draft · 20s · 9:16 · 1`.
3. Note the credits (green number in the left bar). A 20 s 480p Draft costs **40 credits**; the Generate button shows the cost once a prompt is typed. If credits are below the cost, stop and tell the user. Never buy credits or change the plan.
4. `find` "prompt textbox", click its ref, `type` the prompt, screenshot to confirm, then click **Generate** (about x 1102, y 779).
5. Expect the toast "Submitted..." and a tile "In the queue" / "Creating". Rendering takes about 5 minutes: run `sleep 300` with Bash `run_in_background` and end the turn with a short status (story, settings, credits). Do not poll.

## 4. Download

1. When the wait ends, screenshot. "1/1 completed" means done. If the tile is still creating, wait another 2-3 minutes.
2. Scroll the grid to the top. The newest video is the **top-left** tile; click it. Confirm from the prompt text on the right that it is yours.
3. Click **Download** (top right, about x 1128, y 35). The file lands in the user's Downloads folder as `kling_YYYYMMDD_VIDEO_3D_*_0.mp4`. Take the newest one: `ls -t ~/Downloads/kling_*.mp4 | head -1`, and check its time is from the last minute.
4. Copy it (do not move it) into the project's `marketing/` folder (create it if missing) as `<brand-slug>-iklan-kling-4.5-pixar-20s-v<N>-<short-story-slug>.mp4`, with N one higher than the last version there.
5. Close the tab with `tabs_close_mcp`.

## 5. Check it, from the file

Do not judge frames by seeking the video in the Kling page: the player shows stale frames. Read the file:

```bash
python -I SKILL/scripts/sheet.py <video.mp4> <scratchpad>/sheet.jpg
```

It prints duration, size and whether there is an audio track, and writes a contact sheet at 1, 4, 7, 10, 13, 16, 18, 19.8 s. Open the sheet with Read and check:

- all four scenes are there, in order
- the logo text is spelled exactly right
- no wrong text, numbers or maths on screen, and nothing off-brand or culturally wrong
- duration about 20 s, 9:16, audio track present

You cannot hear the audio. Say so, and ask the user to listen for a spoken brand name and for clear speech.

If a scene is missing or the logo is wrong, say so plainly; regenerate only if the user asks.

## 6. Hand over and log

1. Send the file with `SendUserFile`.
2. Reply briefly: a table of time and what happens, anything wrong (with the time), credits used and left, and: "Kalau OK, tekan **Generate HD** dalam Kling untuk versi akhir; draft boleh dijadikan video akhir dalam masa 14 hari."
3. Append to `marketing/kling-prompts.md`: date, file name, one-line story, the full prompt, and what came out wrong. Add any new rule the user gave (for example "jangan sebut nama jenama") to a **Rules** section at the top of that file, so the next session follows it.

The marketing folder may be git-ignored; never commit videos unless asked.
