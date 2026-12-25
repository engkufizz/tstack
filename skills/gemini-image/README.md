# gemini-image

Make or edit pictures with your own Gemini (Nano Banana) account and save them
straight into your project. Claude drives your real Chrome, so it uses your
Gemini subscription and needs no API key.

## Before you start

- Chrome with the **Claude in Chrome** extension, signed in.
- In that Chrome, sign in to Gemini at <https://gemini.google.com>.
- For transparent sprites only: Python 3 with `pip install pillow numpy scipy`.

The skill opens Gemini at `/u/3/app`, the account slot I use. If yours is
another account, change `/u/3` in [SKILL.md](SKILL.md) to your slot (`/u/0` is
the first Google account in Chrome), or just tell Claude which one to use.

## How to use it

Ask in plain words, in English or Malay. For example:

```
Generate a hero image for the landing page: a cartoon student studying at night, our brand purple.
```

```
Buat 4 ikon untuk menu: buku, jam, trofi, mesej. Gaya flat, latar putih.
```

```
Edit this image: make the background dark blue.   (attach or name the file)
```

```
Make sprites for the parallax header: the mascot, plus coins, trophy and stars as separate layers.
```

## What happens

1. Claude opens Gemini in a new Chrome tab and checks the account.
2. It writes the prompt, using colours from your project's theme, and waits
   for the image (about a minute each).
3. Before downloading, it asks you, unless your request already said to save.
4. It downloads the full-size file, opens it to check which picture it is,
   copies it into the project under a clear name, and converts it to `.webp`
   for the web. The original stays in your Downloads folder.

For sprites and layers, Gemini renders each object on flat green and
[cut_sprites.py](cut_sprites.py) cuts them out as transparent `.webp` files:

```
python cut_sprites.py sheet.jpeg out_dir --names coin,trophy,star
python cut_sprites.py mascot.jpeg out_dir --names mascot --single
```

## Good to know

- Gemini allows a few images per chat. After about four, Claude starts a new
  chat by itself.
- If Gemini answers with text instead of a picture, Claude retries in a new
  chat with "Generate an image..." or "Edit this image:".
- Green objects get damaged by the green key. Ask for a magenta background
  for those.
