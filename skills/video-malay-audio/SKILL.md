---
name: video-malay-audio
description: Make a finished vertical promo video (1080x1920 MP4) with spoken Malay voice-over and character dialogue, or add a Malay voice to a video that already exists, using the free Tiny-TTS voices on this PC plus motion graphics, music and sound effects. Use this whenever the user wants a marketing video, advert, reel, TikTok or Threads video "dengan suara", "ada audio", "ada orang cakap", "voice over", "suara bahasa Melayu", "dialog", "narator" or "TTS", says "buat lagi video yang ada suara", asks to add, change or redo the voice in an advert, or asks for a Malay voice clip on its own. For a video with music only and no speech, use marketing-video.
---

# Video with Malay audio

An advert that is **heard** as well as read: a narrator and, where it helps, a second voice for a character. Reply in the user's language. Scripts and on-screen text are in everyday Malay unless the customers use another language.

This skill adds the voice. Everything about the picture (learning the business, choosing an idea, collecting real screens, building, checking, rendering) follows the `marketing-video` skill beside this one: read `../marketing-video/SKILL.md` first. The differences are below.

`V` is `D:/Tengku/Tiny-TTS/venv/Scripts/python <this skill>/scripts/voice.py`. Run it with `PYTHONUTF8=1`.

| Command | Does |
|---|---|
| `V doctor` | Checks the voice model, the speech checker and ffmpeg |
| `V styles [female\|male]` | Lists the acting styles |
| `V say "text" out.wav [female\|male] [style]` | One clip, for a sample |
| `V make <dir>` | Reads `<dir>/voice.json`, makes and checks every line, writes `<dir>/voice.wav`, prints start, end and word times |
| `V mix <dir>` | Puts the voice over the music in the rendered MP4s, without rendering the picture again, then checks the finished file |
| `V dub <dir> video.mp4 out.mp4` | Adds the voice to any existing video. Its own sound is kept and turned down under speech |

If `doctor` says the model is missing, see [references/setup.md](references/setup.md).

## Order of work

The voice sets the timing, so it comes before the animation.

1. **Idea and script.** Write it as people speak. Pick a situation with a natural reason for a voice: an announcement, a phone call, a mother and child, a teacher, a sports commentator. Check memory for formats already used. About 12 short lines fill 40-45 seconds; keep each line under 12 words, one thought each. The first line must hook within 2 seconds.
2. **`voice.json`**, then `make`. Fix any line it marks `CHECK`.
3. **Animation.** Use the printed times: scenes change in the gap between lines, and each word on screen appears when it is spoken. Show the key words, not a full transcript, but the video must still make sense with the sound off, because many people watch that way.
4. **`video.json`** for music and effects as usual. `mix` lowers the music and turns it down further under speech, so leave the music level alone. Keep loud cues (`impact`, `clap`) off the middle of words.
5. `sheet`, `frame`, `render` from `marketing-video`.
6. **`mix`**. To change a line later, edit `voice.json`, run `make` and `mix` again. Render again only if the times or the words on screen changed.
7. Look at frames from the finished MP4, then hand over.

For a video that already exists, view it first (`media.mjs peek` in `threads-post`), write lines that fit its scenes with `at` times, then `make` and `dub`. If it already has speech, tell the user the two voices will overlap.

## voice.json

```json
{"gap": 0.35, "chime": [0.02], "lines": [
  {"id": "01", "voice": "female", "fx": "pa", "at": 0.95, "speed": 1.05, "text": "Perhatian. Perhatian kepada semua mak ayah."},
  {"id": "02", "voice": "male", "style": "panicking, breathing fast", "intensity": 0.8, "text": "Alamak! Itu buku saya!"},
  {"id": "03", "voice": "female", "text": "Dalam SmartBrain SMK, ada nota ringkas.", "say": "Dalam Smart Breyn SMK, ada nota ringkas."}
]}
```

- `at` is the start time in seconds. Leave it out and the line follows the one before after `gap` seconds.
- `say` is a respelling for the voice only; `text` stays as the correct wording used for the check.
- `fx`: `pa` (school loudspeaker), `phone` (telephone), or none. `chime` plays a "ding dong" at those times.
- `speed` 1.05 to 1.12 suits a narrator. `pause` (default 1) is the silence between sentences inside a line.
- `takes` (default 3) is the most readings that are tried; it stops at the first clear one; `seed` fixes one reading.

## Getting a good reading

- **Names and English words** are the weak spot. The Malay voice says "Brain" as "bra-in"; "Breyn" is right. Try a respelling with `say`, and listen to what the check heard.
- **Numbers and prices:** `RM29` and `Tingkatan 1` are read correctly. Write a web address as words, or only show it.
- **Styles** work when the words fit the feeling. Use them for characters, at intensity 0.7 to 0.9, and leave the narrator plain. Above 1.1 words start to slip.
- **Voices:** there are only two Malay ones, female and male. For more people, see "More characters from two voices".
- A line marked `CHECK` only because numbers were heard as digits ("1-5", "29") is fine.
- The check compares the script with what a speech recogniser hears. It finds missing or garbled words, not odd intonation, and it may misspell names and write numbers as digits. Read its text before you redo a line.

You cannot hear the result. Say so, and ask the user to listen once, naming the lines most likely to sound odd.

## More characters from two voices

Change `pitch` (-1 to 1; negative is deeper, positive is younger) and a little `speed`. These settings were used together in `examples/lampu-terakhir/`:

| Character | `voice` | `pitch` | `speed` |
|---|---|---|---|
| Father, deep and calm | male | -0.7 | 0.98 |
| Teenage boy | male | 0.5 | 1.06 |
| Teenage girl, a friend | female | 0.45 | 1.1 |
| Older narrator, warm | female | -0.35 | 0.97 |

- Write the character list before the script, and put the same three values on every line that character speaks. Only `style` and `intensity` change with the mood.
- Two characters who talk to each other need to sound clearly different: use the female and the male voice, or keep their pitches about 1 apart, like the father and son above.
- Two to four characters is a good limit. Beyond that they start to sound alike, so give a small part to a caption instead.
- The speech check cannot tell whether two characters sound different. Ask the user to listen for that, and tell them in one line that the characters come from two voices with changed pitch.

## Story films

When the user hands over a storyboard with characters, keep their lines and say how long the film becomes: dialogue needs about 0.4 s per word plus pauses, so a 60-second storyboard with 18 lines ran 74 s. `examples/lampu-terakhir/` is a finished one to copy from: `art.js` draws posable people, a motorcycle, a school and a house as functions of time, `index.html` holds the shots, captions and lip movement from the voice level, and `score.py` writes the piano, rain and engine. Put a `score.wav` (48 kHz, 16-bit, stereo) in the video folder and `mix` uses it instead of the generated music.

## Limits

- The voices are for narrators and invented characters. Do not imitate a real person, and do not present a made-up voice as a real customer's testimonial.
- The makers of the model ask that listeners be told the voice is AI. Mention it to the user the first time in a project and follow their choice; platforms such as TikTok have their own AI label at upload.
- Prices, features and links come from the source, in speech as well as on screen.
- Do not post the video unless the user asks; then use `threads-post`.
