# Reels & Videos AI Crew

An AI content crew, run with Claude Code, that plans, scripts, voices, renders and posts short-form video for Instagram Reels and LinkedIn.

The crew works from a written process. Claude Code follows the project skills and the pipeline doc. It drives small Python scripts for narration, video clips and audio mixing. It assembles each video as a Remotion (React) composition. A person approves each step before the next one starts.

For install and render commands, see [SETUP.md](SETUP.md). For the full production recipe, see [video/README.md](video/README.md).

## Features

- **Reel planning skill.** `.claude/skills/viral-reels` turns an idea, article or lesson into hook options, a beat sheet with a visual and a motion for every beat, a voiceover script, a caption and a pre-publish score. References cover hooks, story and persuasion, visuals and motion, a scorecard and content guardrails.
- **Marketing skill.** `.claude/skills/jaredrhod-marketing` holds a third-party marketing playbook (copywriting, content, email, ads, lead magnets). It is licensed CC BY-SA 4.0; see its `LICENSE`.
- **Narration.** ElevenLabs text-to-speech with word-level timestamps. The timestamps time the on-screen words. Skits with two speakers are voiced from a `timeline.json` per episode.
- **Generated footage.** Kling text-to-video and image-to-video. Each new shot can start from the last frame of the previous one, so shots join without jumps.
- **Clip and video checks.** `check_clip.py` finds sudden jumps inside a clip. `scan_jumps.py` lists unplanned picture spikes in a finished video.
- **Audio mix.** ffmpeg scripts level the music, duck it under the voice with a sidechain compressor, and normalise the final loudness.
- **Remotion compositions.** Vertical 1080x1920 reels at 30 fps, plus single-frame compositions for covers, character sheets, LinkedIn images and 3D scenes (`@remotion/three`).
- **Covers and captions.** HTML covers screenshotted with headless Chrome, or rendered as Remotion stills. Each finished reel has a paste-ready `caption.txt`.
- **LinkedIn.** `linkedin/STRATEGY.md` sets cadence, post lanes, proof rules and the review loop. Each post lives in its own folder with the copy, a source card and a README of where numbers came from.
- **Daily status logging.** A daily task list and log for the crew (see below).

## How it works

Each video moves through the same pipeline. Approval is required at every step.

1. **Idea.** Pick one idea a stranger could repeat in a sentence.
2. **Hook and beat sheet.** Write hook options and one beat per shot, each with a visual and a motion (`viral-reels` skill).
3. **Script.** Write the on-screen text and the voiceover. Score it against the scorecard.
4. **Narration.** Generate the voice with a `narrate_*.py` script (or `make_voices.py` for skits). The script saves word timings as JSON in `video/audio/`; the copy the render reads lives in `video/reel/src/`.
5. **Visuals.** Generate shots with `kling_clip.py` and `kling_i2v.py`. Check every clip with `check_clip.py`.
6. **Remotion render.** Build the composition in `video/reel/src/`, register it in `Root.tsx`, and render it with the Remotion CLI.
7. **Audio mix.** Mix voice and music with a `build_mix_*.py` script. The mix is copied into `video/reel/public/` for the render.
8. **Cover and caption.** Make the cover from `video/cover/*.html` or a Remotion still. Write the caption into `video/reels/<name>/caption.txt`.
9. **Post.** Publish, then record 24-hour and 7-day stats and change one variable for the next video.

Before anything is shown, the render is checked: streams and duration with `ffprobe`, loudness in short windows, and `scan_jumps.py` for unplanned cuts.

## Daily status logging

The crew keeps a daily status log in `agentic-status/`. This folder is git-ignored and is not part of the public repo. It feeds a shared dashboard across several AI crews.

`AGENTS.md` tells the agent what to do each day:

- Start the day with `python3 agentic-status/log.py new`.
- Mark each task in `agentic-status/tasks.md` as done, in progress or skipped.
- Record numbers (for example reels made, posts published, comments, replies, impressions).
- Note anything waiting on the owner.

The daily tasks cover making reels or posts, LinkedIn comments and replies, and reviewing stats for earlier posts.

## Repository layout

| Path | What it holds |
|---|---|
| `AGENTS.md`, `CLAUDE.md` | Agent entry point and the daily status routine |
| `.claude/skills/viral-reels/` | Reel process skill and its references |
| `.claude/skills/jaredrhod-marketing/` | Third-party marketing playbook skill (CC BY-SA 4.0) |
| `video/README.md` | The full production recipe, costs and lessons learned |
| `video/reel/` | Remotion 4 project: `src/` compositions and timing JSON, `public/` assets |
| `video/narrate_*.py` | ElevenLabs narration, one script per video |
| `video/build_mix*.py` | ffmpeg voice and music mix, one script per video |
| `video/kling_clip.py`, `video/kling_i2v.py` | Kling text-to-video and image-to-video |
| `video/check_clip.py`, `video/scan_jumps.py` | Quality checks for clips and finished videos |
| `video/ep*/`, `video/gc1/`, `video/td*/` | Skit episodes: `timeline.json`, `cues.json`, `make_voices.py` |
| `video/cover/` | HTML covers for each reel |
| `video/reels/` | One folder per finished reel with its caption |
| `video/music/SOURCES.md` | Music sources and licences |
| `video/specs/`, `video/research/` | Shot lists and research notes |
| `video/avatar-poc/` | Proof-of-concept scripts for HeyGen and Kling avatars |
| `linkedin/` | LinkedIn strategy and posts |
| `hidden-treasure/`, `endless-becoming/` | Carousel builders (`build.py`) |
| `web/` | Next.js landing page |

## Quick start

```bash
git clone https://github.com/mujtabashamas/reels-videos-ai-crew.git
cd reels-videos-ai-crew/video/reel
npm install
npx remotion studio src/index.ts
```

To generate narration or clips, create `video/.env` with your own API keys first. See [SETUP.md](SETUP.md).

## What is not in this repo

These files are git-ignored and are never committed:

- Media: `mp4`, `mov`, `png`, `jpg`, `webp`, `gif`, `mp3`, `m4a`, `wav`, `pdf`, `psd` and `zip` files. This includes rendered reels, clips, covers, narration and music.
- Voice samples.
- `video/.env` and any other `.env` file.
- `agentic-status/` daily logs.
- `node_modules/` and Remotion `out/` folders.

Because media is ignored, a fresh clone has the code, scripts, timing data and captions, but not the footage, voice files or music. Generate or supply your own before rendering a composition that uses them.
