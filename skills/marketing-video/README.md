# marketing-video

Make a finished vertical promo video, 1080x1920 MP4 with original music and
sound effects, for any app, shop or service. It is built from your **real**
screens, photos and facts, animated in HTML and rendered with Chrome and
ffmpeg. No stock footage, no AI actors, no made-up claims.

## Before you start

- [Node.js](https://nodejs.org), then once: `npm install` in [scripts](scripts).
- Chrome or Edge. Set `CHROME` to the browser's path if it is not found.
- [ffmpeg](https://ffmpeg.org). Set `FFMPEG` if it is not on your `PATH`.
- Python 3 with `pip install numpy scipy`, for the music.

Check everything with:

```
node ~/.claude/skills/marketing-video/scripts/video.mjs doctor
```

## How to use it

Open Claude Code in your project folder and ask. For example:

```
Make a marketing video for this app.
```

```
Buat video promosi 30 saat untuk kedai dobi ni. Ini gambar kedai: photos/
```

```
Another one, but a different idea from last time.
```

```
Make a video like this ad, but for our product.   (attach or link the ad)
```

## What happens

1. **Learns the business.** Claude reads your README, pricing, live site, logo
   and colours. It takes prices and features from the source and asks one
   short question if something like the price or link is missing.
2. **Picks one idea.** Unless you said "just make it", you get two or three
   ideas, one line each, to choose from. Formats include a tour, a countdown,
   a chat, a boss fight, and before and after (see
   [references/concepts.md](references/concepts.md)).
3. **Collects real material.** For an app or site it takes phone-size
   screenshots with demo data, never real customers. For a shop it uses your
   photos.
4. **Builds and checks.** It animates the scenes, then checks contact sheets
   and single frames for text that is cut off, covered, or wrong.
5. **Renders** the MP4 plus a smaller `-share` copy under 10 MB, and checks
   frames from the finished file.

## What you get

- `<brand>-<idea>-<seconds>s.mp4` and a `-share` copy, saved where the project
  keeps marketing files.
- A one-line summary of the idea, a caption, and a first comment with the
  link.

Claude cannot hear audio, so listen to the music once yourself. It does not
post anything. To publish on Threads, ask for it next and `threads-post` takes
over.

## Commands

The skill runs these for you. `SKILL` is this folder.

| Command | Does |
|---|---|
| `node SKILL/scripts/video.mjs doctor` | Checks ffmpeg, Python and Chrome |
| `node SKILL/scripts/capture.mjs shots.json shots/` | Phone screenshots of a site or app |
| `node SKILL/scripts/video.mjs new <dir>` | Copies the starter video into a new folder |
| `node SKILL/scripts/video.mjs sheet <dir>` | Contact sheet plus a layout check |
| `node SKILL/scripts/video.mjs frame <dir> <t>` | One full-size frame at time `t` |
| `node SKILL/scripts/video.mjs render <dir>` | Music, frames, the MP4 and the `-share` MP4 |
