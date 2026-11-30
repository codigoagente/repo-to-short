---
name: repo-to-short
description: Turns a GitHub repo, README, changelog or blog post into a 30-second vertical Short (YouTube Shorts, TikTok, Reels) with local free voice, word-by-word subtitles, music and real screenshots, no API keys. Use it when someone asks "make a Short of this repo", "video for this release", "announce this project on TikTok/Reels", "haz un Short de este repo" or "vídeo de este post".
---

# repo-to-short

One spec (JSON) becomes one 9:16 MP4. The engine (`engine/short.py`) runs everything locally: Supertonic 3 for the voice, Whisper to check the pronunciation, and the animate engine (canvas → frames → ffmpeg) for the picture. No API keys, no paid services.

Always make **two different videos** for one project, because the audiences are different:

| | YouTube Short | Reels / TikTok / Facebook |
|---|---|---|
| Target length | **28-37 s** (hard limits 26-40) | **22-28 s** (hard limits 20-30) |
| Lines | **7** (6 + CTA) | **6** (5 + CTA) |
| Spoken words (sum of `dice`) | 90-105 | 66-80 |
| Angle | developers: what it does, how to install it, what makes it different | non-developers: time, money, safety; works without sound |
| Last scene | `cta_yt` (types `~/<brand url>`) | `cta_fb` ("link in the first comment") |

## 1. Setup (once per machine)

```bash
bash skills/repo-to-short/scripts/setup.sh     # voice + Whisper models, fonts, animate engine
SH=skills/repo-to-short/engine/short.py
```

Needs Python 3.10+, Node 20+, ffmpeg, git and Playwright with Chromium. Work folders go to `~/.cache/repo-to-short/pieces/` (about 1 GB each until `render` deletes the frames). Videos are delivered to `./shorts/<id>/` (`SHORTS_OUT` changes it).

## 2. Read the source and pick the story

From the repo (README, docs, releases, `package.json`/`pyproject.toml`) or the post, write down:

1. **The pain** in one sentence: what is annoying before this exists.
2. **The fix** in one sentence, with the project name.
3. **How it works**: 2-3 short items.
4. **One verifiable fact** taken from the source (stars, a benchmark the README states, a supported list). Never invent numbers.
5. **The real install or run command**, copied from the README.

Structure that works: hook "does this happen to you?" → the fix → how it works → the fact → "try it" with the real command → CTA. Change the hook type between videos (question, common mistake, number, before/after, myth). The YouTube and the Reels script are two different scripts, not one cut down.

End each line with a short closer ("That's it.", "Look at this.") so the voice does not clip the last word.

## 3. Capture real screenshots

Show only real screens of the project, never a made-up UI presented as the product.

```bash
node skills/repo-to-short/scripts/capture.mjs https://github.com/<owner>/<repo> shots/readme.png --readme
node skills/repo-to-short/scripts/capture.mjs http://localhost:3000 shots/app.png --height 900
```

Put the images next to the spec (or reference them in `assets` with a path relative to the spec and an optional `crop: [x0, y0, x1, y1]`). Tall images: crop to about 1560×1000 and lower `maxh` to 440-480.

## 4. Write the two specs

Start from `examples/` (`repo-to-short-youtube.json`, `repo-to-short-reels.json`) and save one spec per platform.

```json
{ "id": "my-project", "platform": "youtube", "lang": "en",
  "brand": { "url": "github.com/me/my-project", "titulo": "free and open source" },
  "assets": { "readme.png": { "src": "shots/readme.png", "crop": [0, 0, 2560, 1800] } },
  "lines": [ { "id": "hook", "say": "how it is pronounced", "show": "how it is written" }, "…", { "id": "cta", "…": "…" } ],
  "scenes": [ { "line": "hook", "type": "tarjetas", "tag": "sound familiar?", "…": "…" }, "…", { "line": "cta", "type": "cta_yt", "busca": "my-project" } ],
  "texts": "title, description, hashtags and pinned comment for the post" }
```

`lang` is any language Supertonic 3 speaks (`en`, `es`, `pt`, `fr`, `de`, `it`, …). `brand.url` is what the CTA types on screen: the `show` text of the CTA line must contain it. For Reels the CTA line must contain the word in `brand.palabraFb` (default `enlace`; set `"palabraFb": "link"` and `"chipFb": "link in the first comment"` in English).

### One scene per line: types and fields

Every scene has `line`, `type`, `tag` (2-3 words in the pill at the top) and optionally `tilde: {"mood": "wow|happy|think", "arms": "up|point|type|wave|walk"}` for the mascot. Fields named `en`, `…En` and `items[].en` are **the word of that line where the thing appears** (so it pops in sync with the voice).

| type | what it shows | fields |
|---|---|---|
| `titulo` | 1-3 giant lines, one highlighted | `lineas`, `hiLinea`, `en`, `size?` |
| `numero` | a number counting up | `n`, `pre?`, `suf?`, `en`, `dur`, `etiqueta`, `extra?`, `extraEn?` |
| `lista` | 2-4 checks sliding in | `titulo?`, `items: [{s, en, hi?}]`, `isize` (58-66) |
| `tarjetas` | 2-4 numbered cards | `titulo`, `sub`, `subEn`, `items: [text]`, `en` |
| `compara` | left struck out in red, right in green | `izq` / `der: {titulo, items, en}` |
| `captura` | a real screenshot in a card | `img`, `titulo?`, `bajo?`, `bajoEn?`, `maxh` (440-620), `zoom?: {en, x, y, z}` |
| `terminal` | a terminal that types itself | `lineas: [{s, en, col?: ok/warn/err/key/dim, prompt?: true}]`, `size` (30-34) |
| `cta_yt` | `~/<brand.url>` typed with a cursor | `busca` (what to search) |
| `cta_fb` | link in the first comment, with an arrow | nothing else |

Traps that `check` catches:

- `en` is matched against the **`show`** text of the line, with "starts with" and without punctuation. If `show` says "31", `en` is `"31"`, not `"thirty"`. If it does not match, the element appears at the start of the line without warning.
- No `https://` inside scene text: the build rejects it.
- The last scene is `cta_yt` on YouTube and `cta_fb` on Reels/TikTok/Facebook.

### Pronunciation

Write `say` the way it sounds and `show` with normal spelling; numbers in words in `say`, digits in `show`. English names inside a Spanish script need phonetic spelling. Forms that work in Spanish:

| written | `say` (es) |
|---|---|
| Claude Code | Clod Cod |
| skill / skills | skil / skils |
| GitHub | Guit Jab |
| open source | open sors |
| Docker · Python · Node | Doker · Páiton · Nod |
| JSON · HTML · MCP | yéison · hache te eme ele · eme ce pe |
| Cursor · Codex | Kérsor · Códex |

Avoid two long numbers in a row and 3-4 acronyms in a row (show them on screen instead).

## 5. Generate, look, render

```bash
python3 $SH <spec> check        # validate keywords, CTA and script length
python3 $SH <spec> gen          # piece + voice + Whisper check; prints the length
python3 $SH <spec> voice <id>   # after rewriting the `say` of a line marked MAL (bad)
python3 $SH <spec> look         # look.png with one frame per scene: OPEN IT and look at it
python3 $SH <spec> render       # export (-14 LUFS), review and deliver <platform>.mp4 (+ .md)
```

- If `gen` marks a line `MAL`, rewrite its `say` and run `voice <id>`. Do not ship a key word pronounced wrong.
- If the length is outside the target, add or remove words or a line and run `gen` again. `render` refuses outside the hard limits.
- `render` takes about 10 minutes on 4 CPUs. Run the two platforms in parallel; more than 2 at once saves nothing.

## 6. Before delivering

- [ ] `look.png` checked: dark background, mascot visible, nothing cut or hidden by the phone UI, screenshots readable.
- [ ] Length inside the target.
- [ ] Whisper check without `MAL` on names or numbers.
- [ ] `render` review without `FAIL` and without clipped or overlapping text.
- [ ] Give the person a list of words to listen to (every name, acronym and number): you cannot hear the audio, Whisper is your only check.

## Paid voice (optional)

With an ElevenLabs (or similar) key you can generate the same lines with a library voice, save them as `voice/<id>.wav` in the piece and run `node $ANIMATE/tools/voice.mjs <piece>` and then `look`. Never clone a real person's voice without consent.
