# tstack

The agent skills I use every day, written for Claude Code. Some market my
projects: make the pictures, make the video, then post it, all through my own
signed-in Chrome with Claude in Chrome, so no API keys are needed. Others spend
spare quota fixing bugs while I sleep. More are coming.

## Skills

| Skill | Say | What it does |
|---|---|---|
| [`gemini-image`](skills/gemini-image/README.md) | "buat gambar", "Gemini", "Nano Banana" | Generates or edits images with your own Gemini in Chrome, downloads them into the project, and cuts transparent sprites and animation layers from green-screen renders. |
| [`marketing-video`](skills/marketing-video/README.md) | "buat video marketing", "promo", "reel" | Makes a finished 1080x1920 promo MP4 with original music and sound effects from the business's real screens, photos and facts. Animated in HTML, rendered with Chrome and ffmpeg. |
| [`video-malay-audio`](skills/video-malay-audio/README.md) | "video dengan suara", "voice over", "suara bahasa Melayu" | Makes a promo video with a spoken Malay narrator and character dialogue, or adds a Malay voice to an existing video, with free offline Tiny-TTS voices. Every line is checked by a speech recogniser. |
| [`threads-post`](skills/threads-post/README.md) | "post dekat threads", "buat posting" | Writes, prepares and publishes Threads posts: captions, carousels, app recordings, first comments, replies and leads. Shows you the draft and posts only after your yes. |
| [`kling-20s-video`](skills/kling-20s-video/README.md) | "video Kling 20 saat", "pendek", "Pixar" | Writes a four-scene story and makes a 20-second 3D animated advert with Kling 4.5 in your own signed-in Kling account, then downloads and checks it. |
| [`kling-60s-video`](skills/kling-60s-video/README.md) | "boleh buatkan", "lagi yang lain", "episod seterusnya" | Invents an original story and makes a finished 60-second 3D animated short film: two Kling clips joined with a brand end card, every frame and line of speech checked, small faults repaired. |
| [`burn-bugs`](skills/burn-bugs/README.md) | `/burn-bugs`, `/burn-bugs deep`, `/burn-bugs loop` | Finds up to six real bugs, fixes them in two waves of three parallel workers with a regression test each, checks every fix with an adversarial verifier, and merges the ones that pass. Commits stay local; it never pushes. |
| [`setup-overnight-swarm`](skills/setup-overnight-swarm/README.md) | `/setup-overnight-swarm`, `dry-run`, `remove` | Schedules `burn-bugs` to run unattended every night in the current repository: five daily tasks in Windows Task Scheduler or `crontab`, one phase each. |

Click a skill's name for its own guide: what you need, example requests, what
happens and what you get.

`burn-bugs` and `setup-overnight-swarm` run only when you type them; Claude
never starts them by itself.

Some skills use others. Install the ones they need too:

- `marketing-video` uses `gemini-image` for illustrations, when it is installed.
- `video-malay-audio` uses `marketing-video` for the picture, music and render, so the two folders must sit side by side.
- `threads-post` uses `marketing-video`: its scripts load `marketing-video/scripts`, so the two folders must sit side by side.
- `kling-20s-video` and `kling-60s-video` share one log, `marketing/kling-prompts.md` in your project, so neither repeats a story and both follow the rules you saved there.
- `setup-overnight-swarm` runs `burn-bugs`, so the two folders must sit side by side.
- `burn-bugs` uses the `bug-verifier` subagent in [skills/burn-bugs/agents](skills/burn-bugs/agents/bug-verifier.md), and [pstack](https://github.com/michael-denyer/pstack-claude) when it is installed. Without either, it follows the same rules inline and tells you what is missing.

## Install

```bash
git clone https://github.com/engkufizz/tstack
cp -R tstack/skills/* ~/.claude/skills/
mkdir -p ~/.claude/agents && cp tstack/skills/burn-bugs/agents/bug-verifier.md ~/.claude/agents/
cd ~/.claude/skills/marketing-video/scripts && npm install
```

On Windows PowerShell:

```powershell
git clone https://github.com/engkufizz/tstack
Copy-Item -Recurse -Force tstack\skills\* $HOME\.claude\skills\
New-Item -ItemType Directory -Force $HOME\.claude\agents | Out-Null; Copy-Item tstack\skills\burn-bugs\agents\bug-verifier.md $HOME\.claude\agents\
cd $HOME\.claude\skills\marketing-video\scripts; npm install
```

For `burn-bugs`, install pstack too. In Claude Code:

```
/plugin marketplace add michael-denyer/pstack-claude
/plugin install pstack@pstack-claude
```

## Requirements

- Chrome with the Claude in Chrome extension, signed in to the accounts the
  skills use (Gemini, Threads, Kling).
- [Node.js](https://nodejs.org) and Chrome or Edge, for the video and media
  scripts. Set `CHROME` if the browser is not found.
- [ffmpeg](https://ffmpeg.org). Set `FFMPEG` if it is not on your `PATH`.
- For `video-malay-audio`: [Tiny-TTS](https://huggingface.co/Scicom-intl/Tiny-TTS)
  and the `faster-whisper` model `small`, installed as
  [its setup guide](skills/video-malay-audio/references/setup.md) describes.
- For the Kling skills: a [Kling](https://kling.ai) account with credits, signed in
  in Chrome, and `pip install imageio-ffmpeg opencv-python numpy faster-whisper`.
- Python 3 with `numpy` and `scipy` (music), plus `Pillow` (sprites):
  `pip install numpy scipy pillow`.
- For the overnight swarm: the `claude` CLI, signed in, and a git repository
  with a test command.

Run `node ~/.claude/skills/marketing-video/scripts/video.mjs doctor` to check
the video tools.

## Overnight runs skip permission prompts

Scheduled `burn-bugs` runs use `claude -p --dangerously-skip-permissions`,
because nobody is awake to approve anything. The guards are the deny
rules `setup-overnight-swarm` adds to the repository's `.claude/settings.json`
(no `git push`, no reading or editing `.env`), plus the rules in `burn-bugs`
itself: local commits only, one lane per worker, a rollback on red tests, and
a stop on uncommitted work. Read `git log` and `git branch --no-merged` in the
morning before you push.

## Make them yours

These are starting points. Edit them. Some details are mine, like the Gemini
account slot (`/u/3`) and examples written in Malay for my own app. Put
personal settings, like which account to post from, in your `CLAUDE.md` or in
memory, so you can update the skills without losing them.

## License

[MIT](LICENSE)
