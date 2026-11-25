# Visuals and motion (why most Reels feel boring, and the fix)

Boring = the picture does not change, the words are the content, and nothing is at stake in the frame. Fix all three.

## The beat table (fill every cell)

| # | time | words (max 7) | voiceover | visual (what we SEE) | motion (what MOVES) | emotion |
|---|------|---------------|-----------|----------------------|---------------------|---------|

If the "visual" cell says "text on background", the beat is not designed yet.

## Rules

1. **Change every 2-3 seconds.** A new picture, a cut, a camera move, or a reveal. Zero-change beats longer than 3 s lose people.
2. **One visual metaphor per idea.** A path that keeps lengthening. A circle that lets in light. A small light stepping forward while two giants step back. One image carries the idea; words only label it.
3. **Motion has a job.** Movement should reveal, build tension, or resolve it. Decorative motion (floating particles alone) does not count as motion for retention.
4. **Words are captions, not content.** Max 7 words at once, 60-90 px minimum on a 1080 canvas, high contrast, kept in the safe zone (not under the top 220 px or bottom 300 px where the interface sits).
5. **Voice or no voice, decide up front.** For a story, narration beats reading: people listen while scrolling. For a visual metaphor, music plus very short words. Do not do both heavy narration and heavy text.
6. **Sound is half the Reel.** Plan the first audio hit with the first image. Add the trending/ambient sound in-app (do not bake copyrighted music into the file).
7. **Loop it.** End on an image that connects to the first frame so a replay feels seamless. Replays add watch time.
8. **Pacing curve:** fast start, one breath in the middle (a held, beautiful shot), accelerating payoff, a clean final line with a 1-second hold.

## What each type of beat looks like

- **Hook beat (0-2 s):** the most arresting image + a 4-7 word line. Motion from frame one.
- **Tension beat:** the obstacle shown, not told (distance growing, door closing, light dimming).
- **Turn beat:** the visual flips (dark -> light, scattered -> gathered, away -> toward).
- **Payoff beat:** the repeatable line, big, with a held picture.
- **CTA beat:** one line, calm. Not a banner.

## Making it with our pipeline

| Need | Tool | Notes |
|---|---|---|
| Cinematic footage (stars, ocean, mountains, light, dust, paths) | Kling API via `video/kling_clip.py` | 3-15 s, 9:16, 720p. Abstract/nature only: no people, animals, faces, or any depiction of Allah or the Prophets. Cost is in units; check balance first. Max 5 parallel jobs. |
| Animated diagrams and kinetic type | Remotion project in `video/reel/` | Code-driven scenes: orbits, spiral, paths, particles gathering, light burst, shapes sliding. Scenes can respond to the beat sheet. |
| Narration (non-Quran lines only) | ElevenLabs text-to-speech | Keys in `video/.env`. See guardrails: no AI recitation of Quran. |
| Captions | Remotion text with word-by-word reveal | Match words to the spoken beat. |
| Music | Add in Instagram | Or royalty-free source with a clear licence. |

Prompt pattern for Kling: `[subject], [camera move], [light], [mood], cinematic, [palette], no people, no animals, no text`. Always generate more clips than needed and pick the best 2-3 seconds.

## Pre-render checklist

- Does the first frame show something moving and unusual?
- Is there a picture or motion change in every 2-3 s window?
- Is any beat just words on a background? If yes, redesign it.
- Does the last beat loop to the first?
- Safe-zone check done on a phone-size preview?
