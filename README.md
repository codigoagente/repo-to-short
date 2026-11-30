# repo-to-short

**Turn a GitHub repo, a README, a changelog or a blog post into a 30-second vertical Short.** Local free voice, word-by-word subtitles, music and real screenshots. No API keys, no paid services. A skill for Claude Code and any agent that reads `SKILL.md` skills.

[Español](#español) · [What you get](#what-you-get) · [Install](#install) · [Use it](#use-it) · [How it works](#how-it-works) · [Credits](#credits)

![Three frames of real Shorts made with this engine: a big number, a project name and a real screenshot, with the ~/ mascot and big subtitles](examples/shots/ejemplos-reales.png)

_Frames from real Shorts made with this engine for [codigoagente.blog](https://codigoagente.blog), where it has made the videos of more than 100 posts._

## What you get

- **Two videos per project**: a YouTube Short (28-37 s, for developers) and a Reel/TikTok (22-28 s, for everyone else, readable without sound).
- **Local voice** with [Supertonic 3](https://github.com/k2-fsa/sherpa-onnx) (31 languages, OpenRAIL-M model, commercial use allowed) and a **Whisper check** of every line, so the agent knows when a name is mispronounced.
- **Nine scene types**: big title, number counting up, checklist, numbered cards, before/after, real screenshot with zoom, terminal that types itself and two CTAs.
- **A dark terminal look** with a mascot (`~/`, a terminal window with a face), music, whooshes on every cut and loudness normalised to -14 LUFS.
- **Real screenshots only**: `scripts/capture.mjs` takes the README or any page of the project with Playwright.

## Install

Claude Code plugin:

```bash
/plugin marketplace add codigoagente/repo-to-short
/plugin install repo-to-short@codigoagente
```

Or with the skills CLI (Claude Code, Codex, Cursor and other agents):

```bash
npx skills add codigoagente/repo-to-short
```

Or copy `skills/repo-to-short/` into `.claude/skills/` of your project.

Then, once per machine:

```bash
bash skills/repo-to-short/scripts/setup.sh
```

Requirements: Python 3.10+, Node 20+, ffmpeg, git, and Playwright with Chromium (`npm i -g playwright && npx playwright install chromium`). The setup downloads the voice and Whisper models from GitHub releases (about 550 MB on disk once unpacked).

## Use it

Ask your agent:

```text
Make a Short of https://github.com/<owner>/<repo>
```

The skill reads the repo, captures real screenshots, writes two scripts (YouTube and Reels), generates the voice, checks it with Whisper, shows you a contact sheet (`look.png`) and renders both MP4s to `./shorts/<id>/`. A render takes about 10 minutes on 4 CPUs.

You can also run the engine by hand with a spec:

```bash
SH=skills/repo-to-short/engine/short.py
python3 $SH examples/repo-to-short-youtube.json check
python3 $SH examples/repo-to-short-youtube.json gen
python3 $SH examples/repo-to-short-youtube.json look
python3 $SH examples/repo-to-short-youtube.json render
```

The two specs in `examples/` are the real ones used to announce this repo. Spec format and scene types: [`skills/repo-to-short/SKILL.md`](skills/repo-to-short/SKILL.md).

## How it works

```text
repo / README / post ──► agent writes spec.json (lines + scenes)
                              │
          Supertonic 3 ──► voice per line ──► Whisper check (OK / MAL)
                              │
   animate engine (canvas) ──► frames synced to each word ──► ffmpeg ──► youtube.mp4 / facebook.mp4
```

Every element of a scene appears on a word of the narration (`"en": "word"`), so the picture always follows the voice.

## Credits

- Animation engine: [cth9191/animate](https://github.com/cth9191/animate) (MIT), pinned to a tested commit.
- Voice and speech recognition: [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) with Supertonic 3 and Whisper small.
- Made by [codigoagente.blog](https://codigoagente.blog). MIT license.

---

## Español

**Convierte un repo de GitHub, un README, un changelog o un post en un Short vertical de 30 segundos**, con voz local gratuita, subtítulos palabra a palabra, música y capturas reales. Sin claves de API ni servicios de pago.

Instálalo con `npx skills add codigoagente/repo-to-short` (o como plugin de Claude Code, arriba), corre una vez `bash skills/repo-to-short/scripts/setup.sh` y pídele a tu agente:

```text
Haz un Short de https://github.com/<usuario>/<repo>
```

Saca dos vídeos: un Short de YouTube (28-37 s, para quien programa) y un Reel/TikTok (22-28 s, para todos, se entiende sin sonido). La voz habla español y otros 30 idiomas; la skill trae una tabla de cómo escribir nombres en inglés para que suenen bien en español («Clod Cod», «Guit Jab»).

Guía completa y paso a paso: [codigoagente.blog/repo-to-short-skill-shorts-desde-un-repo](https://codigoagente.blog/repo-to-short-skill-shorts-desde-un-repo).
