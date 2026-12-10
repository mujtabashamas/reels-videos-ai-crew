# Setup

This guide covers installing the tools, adding API keys, and rendering a composition or a still. For the production recipe, see [video/README.md](video/README.md).

## Prerequisites

- **Node.js and npm.** `video/reel/package.json` does not pin a Node version. Use a current LTS release supported by Remotion 4.
- **Python 3.** The scripts use the standard library. `check_clip.py` and `scan_jumps.py` also need `numpy`.
- **ffmpeg and ffprobe** on your `PATH`. Used for mixing, frame grabs and checks.
- **Google Chrome or Chromium** (optional). Used in headless mode to screenshot HTML covers and carousel slides.
- **Claude Code** (optional). Used to run the crew with the skills in `.claude/skills/`.
- **API accounts** (optional): ElevenLabs for narration, Kling for video clips, HeyGen for the avatar proof of concept.

```bash
pip install numpy
```

## Install the Remotion project

```bash
cd video/reel
npm install
```

`package.json` defines no npm scripts for Remotion. Run the Remotion CLI with `npx`, using `src/index.ts` as the entry point.

## Environment variables

The Python scripts read keys from `video/.env`. This file is git-ignored. Never commit it, and never paste its values into issues, logs or chats.

Create `video/.env` with these names and your own values:

| Name | Used by |
|---|---|
| `ELEVENLABS_API_KEY` | Narration scripts (`narrate_*.py`, `make_voices.py`) |
| `ELEVENLABS_VOICE_A` | Voice ID slot A |
| `ELEVENLABS_VOICE_B` | Voice ID slot B |
| `ELEVENLABS_VOICE_C` | Voice ID slot C |
| `ELEVENLABS_VOICE_D` | Voice ID slot D (the narration voice used by the `narrate_*.py` scripts) |
| `KLING_API_KEY` | `kling_clip.py`, `kling_i2v.py`, `avatar-poc/kling_avatar.py` |
| `KLING_BASE_URL` | Kling API base URL |
| `HEYGEN_API_KEY` | `avatar-poc/heygen_avatar.py` |

The format is one `NAME=value` per line, with no quotes.

## Open Remotion Studio

```bash
cd video/reel
npx remotion studio src/index.ts
```

Studio lists every composition registered in `src/Root.tsx`. Use it to preview timing before you render.

## Render a composition

```bash
cd video/reel
npx remotion render src/index.ts <CompositionId> out/<name>.mp4 --codec=h264 --concurrency=4
```

Example:

```bash
npx remotion render src/index.ts Reel1Final out/reel1-final.mp4 --codec=h264 --concurrency=4
```

Composition IDs are the `id` values in `src/Root.tsx`. Most reels are 1080x1920 at 30 fps.

## Render a still

Single-frame compositions (covers, character sheets, LinkedIn images) render with `remotion still`:

```bash
cd video/reel
npx remotion still src/index.ts <CompositionId> out/<name>.png
```

HTML covers in `video/cover/` are screenshotted with headless Chrome at 1080x1920:

```bash
chrome --headless=new --window-size=1080,1920 --virtual-time-budget=9000 \
  --screenshot=video/reels/<name>/<name>-cover.png file://$PWD/video/cover/cover-<name>.html
```

Replace `chrome` with the path to your Chrome or Chromium binary.

## Generate narration, clips and mixes

Run the scripts from the repo root or from `video/`. They resolve paths relative to their own folder.

```bash
# Narration (writes mp3 files and word timings)
python3 video/narrate_reel2.py

# Kling text-to-video, then image-to-video from the last frame
python3 video/kling_clip.py "<prompt>" out.mp4 5 720p 9:16
ffmpeg -sseof -0.08 -i out.mp4 -frames:v 1 last.png
python3 video/kling_i2v.py "<prompt>" last.png next.mp4

# Check a clip, and a finished video
python3 video/check_clip.py next.mp4 last.png
python3 video/scan_jumps.py video.mp4 <planned_cut_seconds ...>

# Voice and music mix
python3 video/build_mix_reel2.py
```

Each `narrate_*.py` and `build_mix_*.py` script belongs to one video and has its text, durations and file names written inside it. Copy one as a template for a new video.

The music tracks are not in the repo. Download them from the sources in `video/music/SOURCES.md`, or use your own licensed track, and place them in `video/music/`.

## Where outputs go

| Output | Location | In git |
|---|---|---|
| Rendered videos and stills | `video/reel/out/` | No |
| Narration and mixes | `video/audio/` | No |
| Mixes used by a render | `video/reel/public/` | No (audio files are ignored) |
| Word timings | `video/audio/` (generated), `video/reel/src/*-words.json` (used by renders) | Only the copies in `src/` |
| Covers and captions | `video/reels/<name>/` | Captions yes, images no |

## Verify a render

```bash
ffprobe -v error -show_entries format=duration:stream=codec_type -of csv=p=0 video/reel/out/<name>.mp4
```

Check that the file has both a video and an audio stream and the expected duration. Then watch and listen to it before posting.
