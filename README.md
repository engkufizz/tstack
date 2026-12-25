# tstack

The agent skills I use to market my projects: make the pictures, make the
video, then post it. They are written for Claude Code and drive my own signed-in
Chrome through Claude in Chrome, so no API keys are
needed. More are coming.

## Skills

| Skill | Say | What it does |
|---|---|---|
| `gemini-image` | "buat gambar", "Gemini", "Nano Banana" | Generates or edits images with your own Gemini in Chrome, downloads them into the project, and cuts transparent sprites and animation layers from green-screen renders. |
| `marketing-video` | "buat video marketing", "promo", "reel" | Makes a finished 1080x1920 promo MP4 with original music and sound effects from the business's real screens, photos and facts. Animated in HTML, rendered with Chrome and ffmpeg. |
| `threads-post` | "post dekat threads", "buat posting" | Writes, prepares and publishes Threads posts: captions, carousels, app recordings, first comments, replies and leads. Shows you the draft and posts only after your yes. |

Some skills use others. Install the ones they need too:

- `marketing-video` uses `gemini-image` for illustrations, when it is installed.
- `threads-post` uses `marketing-video`: its scripts load `marketing-video/scripts`, so the two folders must sit side by side.

## Install

```bash
git clone https://github.com/engkufizz/tstack
cp -R tstack/skills/* ~/.claude/skills/
cd ~/.claude/skills/marketing-video/scripts && npm install
```

On Windows PowerShell:

```powershell
git clone https://github.com/engkufizz/tstack
Copy-Item -Recurse -Force tstack\skills\* $HOME\.claude\skills\
cd $HOME\.claude\skills\marketing-video\scripts; npm install
```

## Requirements

- Chrome with the Claude in Chrome extension, signed in to the accounts the
  skills use (Gemini, Threads).
- [Node.js](https://nodejs.org) and Chrome or Edge, for the video and media
  scripts. Set `CHROME` if the browser is not found.
- [ffmpeg](https://ffmpeg.org). Set `FFMPEG` if it is not on your `PATH`.
- Python 3 with `numpy` and `scipy` (music), plus `Pillow` (sprites):
  `pip install numpy scipy pillow`.

Run `node ~/.claude/skills/marketing-video/scripts/video.mjs doctor` to check
the tools.

## Make them yours

These are starting points. Edit them. Some details are mine, like the Gemini
account slot (`/u/3`) and examples written in Malay for my own app. Put
personal settings, like which account to post from, in your `CLAUDE.md` or in
memory, so you can update the skills without losing them.

## License

[MIT](LICENSE)
