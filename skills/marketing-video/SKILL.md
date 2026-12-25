---
name: marketing-video
description: Make a finished vertical promo video (1080x1920 MP4 with original music and sound effects) for any business, app, shop, service or project, using its real screens, photos and facts, animated in HTML and rendered with Chrome and ffmpeg. Use this whenever the user wants a marketing video, promo, advert, reel, TikTok, Shorts, Threads or Instagram video, says "buat video marketing", "buat video iklan", "video promosi", "buat lagi video yang lain" or "video macam ni untuk projek saya", or shares an advert to imitate, even if they do not name a method. Not for AI-filmed footage with actors (Google Vids, Kling, Veo) or for editing existing footage.
---

# Marketing video

Turn a business into a 20-45 second motion-graphics advert built from its **real** screens or photos. Real material is the point: viewers trust it, and nothing in it can be wrong about the product.

Reply in the user's language. Write on-screen text in the customers' language.

Tools, where `SKILL` is this skill's folder:

| Command | Does |
|---|---|
| `node SKILL/scripts/video.mjs doctor` | Checks ffmpeg, Python and Chrome |
| `node SKILL/scripts/capture.mjs shots.json shots/` | Takes phone screenshots of a site or app |
| `... video.mjs new <dir>` | Copies the starter video into a new folder |
| `... video.mjs sheet <dir> [t ...]` | Contact sheet plus a check for text that is cut off or covered |
| `... video.mjs frame <dir> <t>` | One full-size frame |
| `... video.mjs render <dir>` | Music, all frames, full MP4 and a small `-share` MP4 |

Run `doctor` first. If playwright-core is missing, run `npm install` in `SKILL/scripts`. Work in the session's scratchpad or a git-ignored folder, not among the project's source files.

## 1. Learn the business

Read what is there before asking: README or AGENTS.md, the pricing file, the live site, the logo, theme colours and fonts, and earlier videos. You need:

- who buys, and the moment they feel the problem
- what the product does that can be **shown**
- the exact offer: price, terms, address or link
- brand name, colours, logo and tone

Take prices, numbers and features from the source, not from memory. Never invent testimonials, user counts, ratings, results or discounts: a false claim in an advert harms the customer and the owner. If a fact you need (usually the price or link) is nowhere to be found, ask one short question.

## 2. Choose one idea

A feature list is not an idea. Pick one situation the viewer recognises and let the product answer it. Read [references/concepts.md](references/concepts.md) for formats and how to adapt them. When earlier videos exist, use a different format, setting, palette and music, or the feed looks repeated.

If the user already said "just make it" or "another one", choose and go. Otherwise give two or three ideas, one line each, with your pick first.

Then write a beat list with times: hook by 1 s, a change every 1.5-3 s, one message per scene, end card for the last 3-4 s with name, offer and link.

## 3. Collect real material

- **App or website:** write `shots.json` (format at the top of `capture.mjs`). Capture at phone size, light theme, with demo data. Use a local copy or a demo account with a password the user gave for it. Never show a real customer's name, phone number, order or chat.
- **Shop, food or service:** use the owner's photos. If there are none, ask for 3-6, or draw the objects as simple SVG. Do not present a generated picture as the real product.
- **Illustrations or a mascot:** use the project's own, or the `gemini-image` skill if it is available.

Open every image with Read. Look for typos, cut-off text, error messages and private data. If you find a bug in the product, avoid that screen and tell the user.

## 4. Build

Run `new`, copy images into that folder, then edit `index.html` and `video.json`. The starter only shows the mechanics; replace its scenes with your idea instead of filling in its placeholders.

- `render(t)` must draw the whole frame from `t` alone. Several browser pages render different parts at the same time, so CSS animations, timers, `Date`, `Math.random` and values kept from the last frame all break the result. `kit.js` has springs, eases, pops, pulses and wipes.
- Give each element an entrance, some small movement while it stays, and an exit. A frozen frame looks like a slide show.
- Main text 90 px or larger, supporting text 44 px or larger, about seven words at a time. Allow roughly 0.35 s per word, plus half a second.
- Keep important things out of the top 100 px and the bottom 300 px, where phone apps put their buttons. The end card link must be above that.
- Zoom into the part of a screenshot that matters. A whole page is unreadable on a phone.
- Put `data-check` on extra text elements that the layout check should cover; `.c` and `.pill` are covered already.

In `video.json`, `music.style` is `pop`, `bossa`, `lofi`, `hype` or `none`. `cues` are `[time, name, gain, pan]` with `whoosh`, `pop`, `click`, `tick`, `impact`, `riser`, `fail`, `chime`, `bell`, `clap` and `kick`. Put a cue on each visible hit and match its time to the animation. The music is synthesised, so there is no licence to clear. Do not add a commercial song.

## 5. Check, then render

1. Run `sheet` and open the picture. Is the hook clear without sound? Does anything cover text? Is any moment empty? A `CHECK` line during a transition is normal; one that lasts through a scene is a fault. The check covers text only, so the picture still has to be looked at.
2. Open `frame` for the hook, each scene and the end card. Read every word and compare every price and link with the source.
3. Fix and repeat. Checking frames takes seconds; a render takes minutes.
4. Run `render` in the background. Then extract two or three frames from the finished MP4 and look at them, because that file is what people see.

The printed duration should match `video.json`, and loudness should be close to -14 LUFS. You cannot hear the music, so say that and ask the user to listen once.

Copy both files to where the project keeps marketing files, named `<brand>-<idea>-<seconds>s.mp4`. Check that git ignores them before you leave them inside a repository.

## 6. Hand over

Show the video, then give: the idea in one line, a short caption, a first comment with the link, and anything the user should know. The `-share` file is for apps with a small upload limit (10 MB by default, `shareLimitMB`).

Do not post it unless the user asks. For Threads, use the `threads-post` skill: it covers the caption, first comment, publishing and checking.
