---
name: gemini-image
description: Generate or edit images with the user's own Gemini (Nano Banana) by controlling their real Chrome through Claude in Chrome, then download them into the current project. Also makes transparent sprites and animation layers from green-screen renders. Use when the user asks to generate, edit or "buat/jana gambar", mentions Gemini, Nano Banana, or "control browser" for images, or wants illustrations, hero images, sprites or multi-layer art for a website or app.
---

# Generate images with Gemini in Chrome

The user has a paid Gemini (Education) account signed in to their own Chrome. Use it there; no API key is needed. Reply in the user's language (usually Malay).

## 1. Connect

1. Load the tools in one ToolSearch call:
   `select:mcp__claude-in-chrome__list_connected_browsers,mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__computer,mcp__claude-in-chrome__find,mcp__claude-in-chrome__browser_batch,mcp__claude-in-chrome__file_upload,mcp__claude-in-chrome__tabs_close_mcp`
2. Open `https://gemini.google.com/u/3/app` with `newTab: true`.
3. Take a screenshot. Check that Gemini is signed in and the account shows the EDU badge. `/u/3` is the account's position in Chrome and can change. If it is the wrong account, try `/u/0` to `/u/4`, or ask.

If Chrome is "not connected", ask the user to open Chrome and check that the Claude extension is signed in. Do other work meanwhile, then retry. Do not switch to the built-in browser: Gemini is not signed in there. If a sign-in page appears, the user signs in.

## 2. Generate

Batch these with `browser_batch`:

1. `find` "prompt input text box and hidden file inputs". Refs change on every page load, so never reuse old ones.
2. Click the textbox "Enter a prompt for Gemini", `type` the prompt on one line, then `key` Return.
3. Wait 40-60 seconds (`wait` allows 10 at most, so repeat it), then take a screenshot at scale 0.5. If it is still working, wait again.

Prompt pattern: `Generate an image (square 1:1): <style>. <subject and objects>, centred. Plain <colour> background (#hex), no text, no logos, soft studio lighting.` Take the colours from the project's own theme. For a matching set, repeat the full style description in every prompt, because a new chat does not remember it.

## 3. Edit an existing image

1. Copy the file to the session's scratchpad or working folder. `file_upload` refuses paths the session cannot read.
2. In a new chat, `file_upload` it to the first hidden file input's ref. Never click the upload button, because it opens a system dialog.
3. Wait 2 seconds, then send a prompt starting with **"Edit this image:"**. Other openings ("Turn this image into...") sometimes return text only.

## 4. Download

1. Before downloading, get the user's OK unless their request already covers saving the images.
2. `find` "Download full size image button", `scroll_to` the ref, `left_click` it, then wait 6-10 seconds.
3. Look for the newest `Gemini_Generated_Image_*` file in the user's Downloads folder. Confirm that a new file arrived for every click; one can fail silently. To retry, reopen that chat's URL and click again.
4. Open each file with Read to see which image it is. The names are random, so do not map them by guess or order.
5. Copy it into the project under a clear name, and convert it to webp for the web. Leave the original in Downloads.
6. Close the tab when finished.

## Problems

| Symptom | Fix |
|---|---|
| Image limit or error after about 4 images | Open a new chat at `/u/3/app`. If a new chat also says the limit is reached, stop and tell the user. |
| Text instead of an image | New chat, with a prompt starting "Edit this image:" or "Generate an image" |
| Refused or keeps failing | New chat and a simpler prompt: list plain objects, drop words like "boss battle" |

## Layered art (animation, parallax)

Gemini does not export transparent layers. Ask for each layer on green and key it out:

1. **Main subject:** "Edit this image: keep ONLY <subject>, exactly the same pose, colours and style. Remove everything else. Perfectly flat solid pure green background (#00FF00), no shadows. Full figure inside the frame with margin. Square 1:1."
2. **Props:** "Edit this image: separate the objects so each one stands alone, laid out in a neat 2x3 grid (2 rows, 3 columns) with lots of empty space between them, nothing touching: <list>. Keep exactly the same style and colours. Replace the background with perfectly flat solid pure green (#00FF00), no shadows. Square 1:1." Use 3x3 for up to 9 objects.
3. **Background:** "Background scene only, NO people and NO objects in the middle..." (no green).
4. Cut them out with `cut_sprites.py`, which sits beside this file. `SKILL` is this skill's folder. It needs Pillow, numpy and scipy:

   `python "SKILL/cut_sprites.py" sheet.jpeg out_dir --names trophy,coins,joystick`

   Names go in reading order. Use `--single` for one subject. If it reports the wrong count, change `--grow`: lower when objects merge, higher when one object splits.
5. Look at the results with Read. Green objects will be damaged; use magenta or another backdrop and a different key for those.

In the page, give each sprite its own depth, idle loop and scroll offset, and respect `prefers-reduced-motion`. Working example, if it still exists: `D:\Tengku\Design Baru SBSMK V3` (`src/components/LayerScene.jsx`, `src/data/layerScenes.js`, `src/pages/landing-layers.css`).
