# threads-post

Write, prepare and publish posts on Threads through your real Chrome: captions,
pictures, carousels, app recordings, first comments, replies and leads. Claude
always shows you the draft and posts only after your yes.

## Before you start

- Chrome with the **Claude in Chrome** extension, signed in.
- In that Chrome, sign in to <https://www.threads.com> with the account you
  post from.
- The `marketing-video` skill installed beside this one, plus Node.js and
  ffmpeg: the media tools reuse its scripts.

The first time, Claude asks which Threads account belongs to the project and
remembers it, along with the voice, price and link.

## How to use it

```
Post this video on Threads.   (attach or name the file)
```

```
Buat post pasal keputusan SPM yang keluar hari ni.
```

```
Make a post like this one, for our app: https://www.threads.com/@someone/post/...
```

```
Reply to the comments on my last post.
```

```
What should I post next?
```

## What happens

1. **Checks the account and facts.** Claude looks at the profile to see what
   went out recently, and takes prices and dates from the source.
2. **Makes the post.**
   - For a video or picture, it watches or opens it first, then writes a
     caption that fits.
   - For a topic or news, it checks two sources, then usually makes a
     carousel with the source and date on it.
   - For someone else's post, it studies what works (hook, format, length)
     and writes our own version. It never copies their words or pretends to
     be a customer.
3. **Shows you the draft:** account, caption, first comment, topic and media.
   It posts nothing until you say yes, and shows it again if anything changes.
4. **Publishes and checks.** It posts, opens the live post, checks the text,
   media order and first comment, and gives you the link.

## Good to know

- Writing rules and example posts: [references/writing.md](references/writing.md).
- Replies, "dm" and "pm" leads: [references/replies.md](references/replies.md).
- Step-by-step Chrome notes: [references/chrome-steps.md](references/chrome-steps.md).
- It will not solve CAPTCHAs, sign in for you, post on a schedule by itself,
  or like and follow in bulk.

## Commands

The skill runs these for you. `SKILL` is this folder.

| Command | Makes |
|---|---|
| `node SKILL/scripts/media.mjs new <dir>` | A starter carousel to edit |
| `node SKILL/scripts/media.mjs cards <file.html> <outDir>` | Carousel PNGs, 1080x1350, with a layout check |
| `node SKILL/scripts/media.mjs record clip.json out.mp4` | A silent phone recording of a real app |
| `node SKILL/scripts/media.mjs shrink video.mp4` | A copy under the 10 MB upload limit |
| `node SKILL/scripts/media.mjs peek video.mp4 out.png` | Twelve frames in one picture |
