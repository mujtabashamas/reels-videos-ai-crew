# Reel pipeline: how Reel 1 was made (approved 2026-10-19)

**Deliverable:** `reel1-final.mp4`: 48.5 s, 1080x1920, narrated, drone music, "You are a reflection of the One, so the point can never be arriving". Cover and caption in `reels/reel1/`.
**Rule of the project:** discuss and get the user's approval before creating anything (idea, script, shots, voice, music). One Reel at a time.

## What is kept in this folder
| Path | What it is |
|---|---|
| `reels/` | Every finished Reel in its own folder: `reels/reel1..6/` (The Final Equation), `reels/antheon-ep1..3/` (Antheon skits), `reels/aiovix-upwork/`; each has the final mp4, the cover png and a paste-ready `caption.txt` |
| `reel/` | Remotion project. `src/Reel1C.tsx` is the Reel (composition id `Reel1Final`); `public/` holds the clip library (Reel 1 shots `r1-*`, the silhouette set `v2-s1..7` and reversed `v2-r*`), the logo and the mixes (mixes are git-ignored; rebuild with `build_mix_reelN.py`); `src/reel1-words.json` is the word timing of the narration |
| `audio/` | Narration: `reel1-v4-partA.mp3`, `reel1-v4-partB.mp3`, joined/levelled `reel1-voice-v4.mp3`, word times `reel1-v4-words.json`; final mix `reel1-mix-m4f.wav` |
| `music/` | The one track used (Pixabay "Drone" by AlexGrohl) and `SOURCES.md` |
| `kling_clip.py`, `kling_i2v.py` | Kling text-to-video, and image-to-video from a first frame |
| `check_clip.py`, `scan_jumps.py` | Quality checks for clips and for the finished video |
| `narrate_reel1_v4.py`, `narrate_reel2.py`, `narrate_reel3.py`, `build_mix.py`, `build_mix_reel2.py`, `build_mix_reel3.py` | Narration generation and the music + voice mix, one pair per Reel |
| `reel2/v2/` | Last frames (`last*.png`) and chain scripts of the silhouette set, to continue it with `kling_i2v.py` |
| `cover/` | HTML + frame for each Reel's cover (headless Chrome screenshot at 1080x1920) |
| `specs/reel1-shotlist.md` | The approved shot list and prompts |
| `ENDLESS-POINTS.md`, `STUDY.md`, `research/33-72-the-trust.md` | Plan for the 6 Reels from the Endless essay, the Instagram account study, and tafsir research for a later Reel |
| `.env` (git-ignored) | `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_A..D`, `KLING_API_KEY`, `KLING_BASE_URL`. Never commit or print it. Rotate keys that were pasted into chats |

Skills (in the repo's `.claude/skills/`): `viral-reels` (the process and scorecard) and `jaredrhod-marketing`.

## The recipe (do these in order; get approval at each step)
1. **One idea, one script.** Take one argument from `ENDLESS-POINTS.md`. Write the on-screen text (<= 7-9 words per beat, essay's own words, source on screen for any verse). Score it with the `viral-reels` scorecard. Verses are text only: no AI voice reads Quran.
2. **Shot list.** One short shot per beat (see `specs/reel1-shotlist.md`). Abstract only: no people, animals, faces, or any depiction of Allah/prophets.
3. **Generate shots with Kling** (key + base URL in `.env`, model `kling-3.0-turbo`, 720p, 9:16, 5 s, 4 units each):
   - First shot: `python3 kling_clip.py "<prompt + style block>" out.mp4 5 720p 9:16`.
   - **Every following shot that must continue the picture**: take the previous clip's last frame (`ffmpeg -sseof -0.08 -i prev.mp4 -frames:v 1 last.png`) and run `python3 kling_i2v.py "<prompt>" last.png next.mp4`. This is what removed the jumps between clips.
   - Style block used: `cinematic, deep black and teal tones with warm gold light, volumetric haze, fine floating dust, shallow depth of field, slow steady camera movement, vertical composition, no sudden changes, no cuts, no people, no animals, no text, no symbols`.
   - **Check every clip before using it:** `python3 check_clip.py clip.mp4 last.png`. Pass = no sudden jumps inside, and (for chained clips) first-frame difference below about 4. Kling clips regularly contain a sudden jump in the middle (3 of the 8 originals did); only a check catches it. Kling allows 5 parallel jobs at once; a 6th fails with "parallel task over resource pack limit".
   - Kling image generation is billed from a separate package; the video package cannot make stills.
4. **Narration (ElevenLabs).** Voice D (`ELEVENLABS_VOICE_D`) on model `eleven_v4`, settings stability 0.5, similarity 0.75, style 0, speaker boost on. Emotion tags in the text: `[calmly]`, `[pause]`, `[thoughtful]`, `[reverently]` (they are not spoken aloud; check the word count). Generate in two parts with `narrate_reel1_v4.py` and insert a **5.2 s silence** where the verse is on screen. Apply gentle compression + loudnorm so the opening is not quiet. The script saves word-level timestamps (`reel1-v4-words.json`), which time the on-screen words.
   - What did not work: `eleven_multilingual_v2` (too fast, flat), `eleven_v3` (too slow), low pitch / slowing in editing (heavier, flatter), the `[softly]` opening tag (opening too quiet), the `[warmly]` tag (made the middle cheerful).
5. **Music.** Real licensed music, not synthesis (synthesised drone/chimes sounded "weird"). Pixabay "Drone" by AlexGrohl (`music/SOURCES.md`). Mix with `build_mix.py`: music loudnorm to -27 LUFS, fades in/out, sidechain-ducked under the voice, final loudnorm -15 LUFS. **Never apply an echo/reverb to the voice** (it doubled the narration). Known pitfall: the sidechain/amix step must use `duration=longest` or the mix is cut short; always check the mix duration.
6. **Assemble in Remotion** (`reel/src/Reel1C.tsx`): each clip plays whole (speed = 5 s / window); chained clips cut hard on identical frames, unmatched cuts get a 0.3 s dip through black; one slow drift for the whole Reel (no per-shot zoom); on-screen words timed to the narrator's word times; text block fixed in place (the small label above it is separate so text never shifts); last line held until after the final word; end card (eclipse logo, name, "Full essay: link in bio") only after that. Render: `cd reel && npx remotion render src/index.ts Reel1Final out/reel1-final.mp4 --codec=h264 --concurrency=4` (about 1.5 minutes).
7. **QA before showing anything:** `ffprobe` has video + audio streams and the expected duration; loudness in 5-6 s windows between about -17 and -23 dB (end fades are lower); `python3 scan_jumps.py reel1-final.mp4 3.8 28.5 34.3 0.3 45.7` shows no unplanned spikes (the planned ones are the three dips, the opening fade and the end-card fade); look at a frames sheet. You cannot hear the result, so ask the user to listen.
8. **Cover and caption (before posting).** Caption: written with the `viral-reels` + `jaredrhod-marketing` skills; it must ADD value, not repeat the video (the reasoning, the verses with references, what it means, a teaser for the next Reel, one CTA, up to 5 hashtags, about 190 words); paste-ready in `reels/reel1/caption.txt`. Bio link: `https://www.thefinalequation.com/blog/the-one-real-reality-our-endless-becoming`. Alt text: "A single golden light in a dark void with four fine threads reaching down to four small glowing orbs." Cover: `cover/cover-reel1.html` (best frame of shot 3 + the hook text) screenshot with headless Chrome: `chrome --headless=new --window-size=1080,1920 --virtual-time-budget=9000 --screenshot=reels/reel1/reel1-cover.png file://.../cover/cover-reel1.html`. Keep text inside the middle of the frame: Instagram crops the grid to 3:4 (y 240-1680) and feed to 4:5 (y 285-1635) of the 1080x1920 cover; the square crop (y 420-1500) would clip the title.
9. **Ship:** caption (hook, short lines, one source line, one CTA, 0-3 hashtags, essay link in bio). Read Insights (retention, sends per reach), change one thing for the next Reel.

## Cost of Reel 1 (for planning)
- **Kling:** 8 shots x 4 units = 32, plus 4 regenerated chained shots x 4 = 16, plus experiments. Plan **about 32 units per Reel if chained from the start** (chain every shot, so no regeneration). The trial package (100 units, $14) expires in 30 days with no rollover.
- **ElevenLabs:** about 700 characters per Reel narration, plus test lines. Credits ran out quickly during voice tests: **test voices in the ElevenLabs app, not through the API**, and test only short lines.

## Hard lessons (do not repeat)
- Text over mood footage looked "random"; the point must be stated plainly in the last 5 seconds.
- Do not build ahead of approval.
- Clips from separate Kling generations do not share framing; chain them with image-to-video.
- Measure, don't assume: check the clip, the mix length and the loudness; but remember measurements are not listening.
- Words must match the sources: do not use the "hidden treasure" saying as a claim, 14:42 for "waiting", or "unjust and ignorant = conditions that make the Trust real" (see `research/33-72-the-trust.md`).

## Next: Reels 2-6
Plan is in `ENDLESS-POINTS.md` (reflection and the paradox done as Reel 1; next: the only being that could fall, forgetting is the price of a knowledge, three ways to know, most becoming, the Highest State). Follow the recipe above, with every shot chained from the start.
