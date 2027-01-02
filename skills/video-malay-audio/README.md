# video-malay-audio

Make a vertical promo video (1080x1920 MP4) that people **hear** as well as
read: a Malay narrator and, where it helps, character dialogue, over motion
graphics, music and sound effects. It can also add a Malay voice to a video you
already have, or make a single voice clip.

The voices come from [Tiny-TTS](https://huggingface.co/Scicom-intl/Tiny-TTS),
a free model that runs offline on your own PC, so nothing is paid per clip. For
a video with music only and no speech, use
[marketing-video](../marketing-video/README.md).

## Before you start

- The [marketing-video](../marketing-video/README.md) skill installed beside
  this one, with its requirements (Node.js, Chrome or Edge, ffmpeg). This
  skill reuses its picture, music and render tools.
- Tiny-TTS installed, about 250 MB. It works on the CPU and offline once it is
  installed. Steps: [references/setup.md](references/setup.md). You can ask
  Claude to install it; it asks before it downloads anything.
- The `faster-whisper` model `small`, which checks that every line was spoken
  clearly.

The skill expects Tiny-TTS in `D:/Tengku/Tiny-TTS`. For another folder, set
`TINY_TTS_HOME`, and change the `V` line near the top of [SKILL.md](SKILL.md)
to your own venv's Python.

Check everything with:

```
V doctor
```

where `V` is your Tiny-TTS venv's Python running `scripts/voice.py`.

## How to use it

Open Claude Code in your project folder and ask, in English or Malay:

```
Buat video promosi yang ada suara untuk app ni.
```

```
Make an advert with a narrator and a mother and child talking.
```

```
Tambah suara bahasa Melayu pada video ni: marketing/promo.mp4
```

```
Tukar ayat ketiga, lepas tu buat semula suara.
```

```
Here is my storyboard with three characters. Make it into a film with voices.
```

## What happens

1. **Idea and script.** Claude picks a situation with a natural reason for a
   voice, such as an announcement, a phone call, a teacher or a commentator.
   It writes about 12 short lines, each under 12 words, with a hook in the
   first 2 seconds.
2. **Voice first.** It writes `voice.json` and runs `make`. Every line is
   spoken, then heard back by a speech recogniser, and lines that do not match
   the script are retried or marked `CHECK`.
3. **Animation to the voice.** Scenes change between lines, and key words
   appear on screen as they are spoken. The video still makes sense with the
   sound off.
4. **Render and mix.** The picture is rendered with `marketing-video`, then
   `mix` puts the voice over the music, which it turns down under speech.
5. **Checks and hands over**, with frames from the finished file. Claude
   cannot hear, so it names the lines most likely to sound odd for you to
   listen to.

To change a line later, only the voice is redone, not the whole video.

## Voices and characters

There are two Malay voices, female and male. More characters come from
changing pitch and speed, keeping the same settings for every line a
character speaks. For example, from the
[lampu-terakhir](examples/lampu-terakhir) film:

| Character | Voice | Pitch | Speed |
|---|---|---|---|
| Father, deep and calm | male | -0.7 | 0.98 |
| Teenage boy | male | 0.5 | 1.06 |
| Teenage girl | female | 0.45 | 1.1 |
| Older narrator | female | -0.35 | 0.97 |

Lines can also carry an acting style ("panicking", "teasing"), a loudspeaker
or telephone effect, and a respelling for hard words. For example, `say`
"Smart Breyn" for the brand SmartBrain. The full `voice.json` format is in
[SKILL.md](SKILL.md).

## Commands

| Command | Does |
|---|---|
| `V doctor` | Checks the voice model, the speech checker and ffmpeg |
| `V styles [female\|male]` | Lists the acting styles |
| `V say "text" out.wav [female\|male] [style]` | One clip |
| `V make <dir>` | Makes and checks every line in `<dir>/voice.json`, writes `voice.wav` and prints the times |
| `V mix <dir>` | Puts the voice over the music in the rendered MP4s |
| `V dub <dir> video.mp4 out.mp4` | Adds the voice to any existing video |

## Good to know

- The voices are for narrators and invented characters. It will not imitate
  a real person or fake a customer testimonial.
- The model's makers ask that listeners be told the voice is AI. Claude
  mentions this the first time in a project and follows your choice.
- [examples/lampu-terakhir](examples/lampu-terakhir) is a finished 74-second
  story film to copy from. Its logo file, `icon-512.png`, is not included.
- It does not post anything. To publish on Threads, ask for it next and
  `threads-post` takes over.
