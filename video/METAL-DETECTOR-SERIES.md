# Series 2: "The One That Needs Nothing" (five Reels)

Source: the retired article *The Metal Detector Paradox* (git `54ee91d` / `fae7563`, `src/data/posts.ts`). Used as written. No Islamic content added (user decision 2026-10-28). Audience: doubters and neutral viewers as much as believers.

Status: PLAN FOR APPROVAL. Nothing built. The old Reels 1 and 2 were merged on 2026-10-28 and then the metal-detector opener was cut at the user's request, so the series is now five Reels starting on the chain.

## Series 2 template kit (built 2026-10-28, `reel/src/s2/`)

New look, not the old Reel files: ink-navy stage with a faint blueprint grid and drifting specks, cool-white statements in Space Grotesk, emphasis in Instrument Serif italic (white, never gold), mono labels in JetBrains Mono. Gold is reserved for the Necessary only, so viewers learn to wait for it. Left-aligned captions in the lower third, series ticks (01 to 05) top-left inside the safe zone, source tag and brand line bottom-left.
Parts: `theme.ts` (palette, fonts, easing helpers), `Stage.tsx`, `Caption.tsx` (word-timed), `Chrome.tsx` (SeriesTicks, SourceTag, EndCard), `Chain.tsx` (ChainLink, Anchor), `Template.tsx` (14 s demo of the opening of Reel 1, composition `S2Template`, preview at `reel/out/s2/s2-template.mp4`).

## What carries over from Series 1

- Pipeline: Remotion drawn in code, ElevenLabs Voice D (`eleven_v4`, tags), `/with-timestamps` for captions, ffmpeg mix with ducking, 0 Kling clips.
- Rules: no people or animals on screen, no "He" for the divine (this series says "the Necessary" / "It"), one idea per Reel, every chapter's animation distinct, grep earlier scripts before writing (done 2026-10-28: only echo is "question" in Reel 6 of Series 1).
- The eight earlier narration scripts were searched for chain, necessary, anchor, begin, mind, pixel, canvas, logic, cause, hidden, suffer, pain, meaning: none used. "conscious" appears once in Reel 4, "answer" in Reels 1 and 2 of Series 1.

## Series look (so it feels like a sequel, not a copy)

Ink-navy background, cool white for the physical world, **one warm gold element per Reel that is the Necessary** (an anchor point). The gold appears only at the payoff of each Reel, so viewers learn to wait for it. Series 1 was gold-on-black; this is blue-white with a single gold light.

## Count (updated)

Five Reels. The old "wrong tool" Reel survives only as a five-second opener on the chain Reel (less Reel 1, more Reel 2, as the user asked), with no metal detector or plastic wording. The chain is Reel 1. The old 4+5 merge (tuning + code) and the finale merge (pain + final calculation) still stand.

| # | Title | Article source | Length target |
|---|---|---|---|
| 1 | The chain | Opening line + The Chain That Hangs Nowhere | 52 s |
| 2 | Begin | The Scientific Confirmation | 50 s |
| 3 | The design | The Design Bridge (tuning + coded information) | 52 s |
| 4 | The inner light | The Consciousness Bridge | 50 s |
| 5 | The pixel | The Suffering Paradox + The Final Calculation | 56 s |

Each Reel ends on an open loop that the next one answers, and Reel 5's last image (the gold anchor holding one link) closes Reel 1's first frame.
If you want six: split Reel 5 into "the pixel" (pain, zoom out) and "the answer" (final calculation, the "you" that asked). Both would be about 30 s.

---

## Reel 1: The chain

(User notes 2026-10-28: merge the old Reels 1 and 2 with less of the old Reel 1 and more of the chain; no metal detector or plastic wording anywhere. So the old "wrong tool" idea survives only as a five-second opener: science is the finest map of the physical, and this question is about the map itself. About 85% of the Reel is the chain.)

**Feeling / tension / turn.** Vertigo -> everything you see depends on something -> an endless chain explains nothing -> only one thing that depends on nothing makes it make sense.
**Format.** B-with-voice (visual metaphor with narration). **Length** 52 s.
**Open loops:** "where does the chain hang?" (planted 0 s and 22 s, resolved 42 s), and "when did the chain start?" (answered in Reel 2).

**Hooks (pick marked).**
1. Impossible question (PICK): "Where does the chain itself hang?" (on screen at 0 s over a lit map of dots, with the voice opening on the map line)
2. Specific mystery: "Everything you can see is borrowed."
3. Contradiction: "An infinite chain explains nothing."
4. Stakes: "If this question has no answer, nothing does."
5. Visual-first: lights falling upward forever with no top.

**Beat sheet.**

| # | Time | On-screen words | Voiceover | Visual | Motion | Emotion |
|---|---|---|---|---|---|---|
| 1 | 0-4 | Where does the chain hang? | Science is the finest map of the physical we have ever drawn. | A glowing map of dots and fine lines, one dot pulsing | Map draws itself outward, the pulsing dot brightens | Intrigue |
| 2 | 4-8 | But the map cannot hold this. | But some questions are about the map itself. | The map folds away to a single glowing link on black | Fold, one link remains, hangs | Turn |
| 3 | 8-15 | Oxygen. Stars. Gravity. Laws. | Whatever exists, something else made it possible. Oxygen. Stars. Gravity. Laws. | Each name becomes a link, the chain climbs | A link lights per word | Awe |
| 4 | 15-22 | Each link depends on the one above. | Every one depends on the one before. | Camera pans up, links stretching into haze | Slow pan | Vertigo |
| 5 | 22-29 | Hangs from nothing? | Everything you can see is a link in a chain. So where does the chain itself hang? | The top fades into nothing, links begin to blink | Links flicker as the top fades | Unease |
| 6 | 29-36 | The signal never arrives. | A line of soldiers, each waiting for an order from the one behind. The line is infinite. The command never reaches the front. | A row of dim lights, each waiting for the one behind to light | A pulse travels back and back, never arriving | Frustration |
| 7 | 36-42 | Not an answer. A refusal to answer. | An endless chain of things that depend is not an answer. It is a refusal to answer. | Chain breaks into scattered links, falling | Fall | Collapse |
| 8 | 42-47 | One thing that depends on nothing. | It only makes sense if it hangs from one thing that depends on nothing. | A single gold point appears above the dark | Gold ignites | Relief |
| 9 | 47-52 | Not a link. The anchor. | Not a link in the chain. The anchor. | The chain reattaches to the gold and hangs still, then back to the single link of beat 2 | Chain tightens, settles, 2 s hold, loop | Peace |

**Voiceover (about 125 words).**
[calmly] Science is the finest map of the physical we have ever drawn. But some questions are about the map itself. [pause] Whatever exists, something else made it possible. Oxygen. Stars. Gravity. Laws. Every one depends on the one before. [pause] [thoughtful] Everything you can see is a link in a chain. So where does the chain itself hang? [pause] Say it hangs from nothing, going back forever, and you have explained nothing. It is a line of soldiers, each waiting for an order from the one behind, and the line is infinite. The command never reaches the front. [pause] [reverently] An endless chain of things that depend is not an answer. It is a refusal to answer. [pause] [calmly] It only makes sense if it hangs from one thing that depends on nothing. [pause] Not a link in the chain. The anchor.

**Caption.** Where does the chain itself hang?
Everything you see depends on something. Follow it back.
Where does it end for you? Comment it. #TheOneThatNeedsNothing
**Send line:** "An endless chain of things that depend is not an answer. It is a refusal to answer."
**Assets.** Remotion scenes: dot map, fold to one link, chain climb, pan into haze, flicker, waiting-lights row, fall, gold ignite. Voice D. Music: a low pulse bed that opens with a single tone.

| Category | /10 | Evidence |
|---|---|---|
| Hook | 9 | A question on a moving, lit map, 6 words |
| Single idea | 10 | A chain needs an anchor |
| Payoff and turn | 9 | The fold at 4 s and the gold at 42 s |
| Visual story | 9 | Map, fold, chain, pan, flicker, waiting lights, fall, gold |
| Send-ability | 9 | The soldiers line and the closing line |
| Retention design | 9 | Loops at 0 s and 22 s, resolved at 42 s, ends on beat 2 |
| CTA | 8 | One comment question |
| Accuracy | 9 | Every line from the article |
| Caption | 8 | Fits |
| Production | 9 | Remotion only |
| **Total** | **89** | Build as written |

---

## Reel 2: Begin

**Feeling / tension / turn.** Wonder -> the chain was long, but evidence says it started -> something outside time, space, with will, is the cause.
**Format.** A. **Length** 50 s.
**Open loop:** "powerful and willing... but is it intelligent?" (answered in Reel 3).

**Hooks.**
1. Visual-first (PICK): a single point of light, then a scream of expansion; words "The universe said: begin."
2. Contradiction: "The universe is not eternal."
3. Specific mystery: "Three pieces of evidence point to one moment."
4. Stakes: "If it began, something began it."
5. Impossible question: "What happened before time?"

**Beat sheet.**

| # | Time | Words | Voiceover | Visual | Motion | Emotion |
|---|---|---|---|---|---|---|
| 1 | 0-3 | The universe said: begin. | For a long time we could say the chain goes back forever. | A point of white in black | Point holds, tension, hum | Anticipation |
| 2 | 3-9 | Then the evidence came in. | Then the evidence came in. | The point expands, rings outward | Fast burst, then slow | Awe |
| 3 | 9-16 | Galaxies flying apart. | Galaxies are flying apart. Which means they were once together. | Dots fly outward, then the motion reverses | Reverse to a point | Realisation |
| 4 | 16-23 | The afterglow. | A faint glow fills the sky. The leftover heat of a beginning. | A soft field of warm noise fills the frame | Glow spreads and calms | Wonder |
| 5 | 23-30 | It began to be. | The universe is not eternal. It began to be. Everything that begins needs a cause. | A timeline with a left edge appearing | Timeline draws from nothing | Weight |
| 6 | 30-39 | Outside time. Outside space. | Outside time, because it made time. Outside space, because it made space. Powerful enough to bring all energy from nothing. | Three outlines (a clock, a cube, a flare) are drawn and lifted out of a frame | Each lifts up and out | Scale |
| 7 | 39-45 | And willing. | And willing. Only a will can turn eternity into a beginning. | The gold point appears outside the frame, looking in | Gold pulses once | Chill |
| 8 | 45-50 | Science pointed past itself. | Science, aimed at the physical, pointed straight past it. | A thin line of light travels across the physical grid and then angles up and off-screen toward the gold point | Line angles up | Callback |

**Voiceover (about 115 words).**
[calmly] For a long time, we could say the chain goes back forever. [pause] Then the evidence came in. [pause] Galaxies are flying apart, which means they were once together. A faint glow fills the sky, the leftover heat of a beginning. [pause] [thoughtful] The universe is not eternal. It began to be. [pause] And everything that begins to be needs a cause. [pause] [reverently] But look at what that cause must be. Outside of time, because it made time. Outside of space, because it made space. Powerful enough to bring all energy out of nothing. [pause] And willing. Because only a will can turn eternity into a beginning. [pause] [calmly] Science, aimed at the physical, pointed straight past it.

**Caption.** The universe is not eternal. It began to be.
Red-shifted galaxies. The leftover glow. A cause outside time.
Send this to someone who thinks the universe has always been here. #TheOneThatNeedsNothing
**Send line:** "Science, aimed at the physical, pointed straight past it."

| Category | /10 | Evidence |
|---|---|---|
| Hook | 9 | A point and a burst, 5 words |
| Single idea | 9 | The universe began, so it has a cause |
| Payoff and turn | 8 | The turn is "and willing" |
| Visual story | 10 | Expansion, reversal, glow, timeline, three outlines |
| Send-ability | 8 | Closing line forwardable |
| Retention design | 8 | Loop at 3 s, resolves at 39 s |
| CTA | 8 | One send |
| Accuracy | 8 | The step from "needs a cause" to "willing" is the article's argument, contested by some philosophers. Stated as the article states it |
| Caption | 8 | Fits |
| Production | 9 | Remotion |
| **Total** | **85** | Build as written, accuracy line noted |

---

## Reel 3: The design (tuning + code)

**Feeling / tension / turn.** Unease at precision -> the constants and the cell look specified -> in every other field we credit a mind for specified information.
**Format.** A. **Length** 52 s.
**Open loop:** "and what is it that is asking?" (answered in Reel 4).

**Hooks.**
1. Contradiction (PICK): "Change one number and there are no stars."
2. Specific mystery: "One part in ten to the hundred and twenty."
3. Impossible question: "Who writes a code that nobody wrote?"
4. Stakes: "Carbon is not guaranteed."
5. Visual-first: dials slowly drifting while stars wink out.

**Beat sheet.**

| # | Time | Words | Voiceover | Visual | Motion | Emotion |
|---|---|---|---|---|---|---|
| 1 | 0-3 | Change one number. No stars. | Change one number in physics and there are no stars. | A dial labelled with a constant, stars in the field | Dial ticks, stars wink out | Shock |
| 2 | 3-11 | Gravity | A little weaker and no stars form to forge the elements of life. A little stronger and the universe collapses first. | Slider moves left, field stays dark; right, field implodes | Slider sweeps both ways | Fragility |
| 3 | 11-17 | Carbon. | Shift the strong nuclear force and carbon, the basis of all life, cannot exist. | A hexagon of carbon drawn, then dissolving | Dissolve on the dial's drift | Loss |
| 4 | 17-24 | 1 in 10^120 | The expansion rate is tuned to one part in ten to the hundred and twenty. | A number scale of 120 zeros trailing off | Zeros stream and stop | Vertigo |
| 5 | 24-30 | Not order. Specification. | That is not order. That is specification. | A repeating pattern and a specific pattern side by side | The specific one lights | Clarity |
| 6 | 30-38 | A library in every cell. | Inside one cell is a code with more information than a library. | A cell zooms open, lines of code unspool | Code scrolls into a helix | Awe |
| 7 | 38-46 | We never blame the wind. | We never find hieroglyphs on a cave wall and credit wind. A program and credit random flips. A symphony and call it coincidence. | Three cards: wind, flips, coincidence, each crossed through | Three strikes | Rhythm |
| 8 | 46-52 | So why stop asking here? | So why, when the code is more complex than anything we wrote, do we stop asking who wrote it? | Helix glows gold at one point | Gold pulses | Challenge |

**Voiceover (about 128 words).**
[calmly] Change one number in physics and there are no stars. [pause] Make gravity a little weaker, and no stars form to forge the elements of life. A little stronger, and the universe collapses before anything can grow. Shift the strong nuclear force, and carbon, the base of all life, cannot exist. [pause] [thoughtful] The expansion of the universe is tuned to one part in ten to the hundred and twenty. [pause] That is not order. That is specification. [pause] And inside one cell is a code with more information than a library. [pause] We never find hieroglyphs on a cave wall and blame the wind. We never find a program and credit random flips. We never find a symphony and call it coincidence. [pause] [reverently] So why, when we find a code more complex than anything we have written... do we stop asking who wrote it?

**Caption.** Change one number and there are no stars.
Specification, not order. A code in every cell.
Which is harder to believe: chance or a mind? Comment CHANCE or MIND. #TheOneThatNeedsNothing
**Send line:** "We never find a symphony and call it coincidence."

| Category | /10 | Evidence |
|---|---|---|
| Hook | 9 | A dial and stars winking out, 6 words |
| Single idea | 8 | Specification points to a mind. It carries two sub-arguments (tuning and code) |
| Payoff and turn | 8 | The last line turns the evidence into a question |
| Visual story | 8 | Hardest to draw: sliders and zeros are abstract. Needs care |
| Send-ability | 9 | Three crossed-out cards, strong |
| Retention design | 8 | Loop at 0 s, pays off at 46 s |
| CTA | 8 | One comment, two options |
| Accuracy | **6** | The 10^120 figure and "more information than a library" are the article's claims and are contested among scientists. See decision below |
| Caption | 8 | Fits |
| Production | 8 | All drawn, but the helix and code scroll need work |
| **Total** | **80** | Weakest: accuracy, visual story |

**Decision for you on Reel 3.** Keep the article's figures as written (higher punch, higher pushback), or soften to "physicists have noted that small changes would end star formation" and drop the 10^120 figure (safer, less specific). After the fix the score rises to about 84.

---

## Reel 4: The inner light

**Feeling / tension / turn.** Intimacy -> you are not just matter -> either illusion, magic, or a clue about the source -> mind is not an accident of matter.
**Format.** A. **Length** 50 s.
**Open loop:** "and if the source has a mind... why is there pain?" (answered in Reel 5).

**Hooks.**
1. Identity call-out (PICK): "A rock has mass, charge and spin. It has no point of view. You do."
2. Myth-flip: "'I am not conscious' is a conscious statement."
3. Impossible question: "Why does it feel like something to be you?"
4. Specific mystery: "Three answers exist. Only one holds."
5. Visual-first: a grid of dead particles with one lit point that turns.

**Beat sheet.**

| # | Time | Words | Voiceover | Visual | Motion | Emotion |
|---|---|---|---|---|---|---|
| 1 | 0-3 | No point of view. | Everything physics describes has mass, charge, spin. | A grid of dim particles | Grid ticks, labels MASS, CHARGE, SPIN | Cold |
| 2 | 3-9 | None of it has a view from within. | None of it has a point of view. | Particles shown from outside only, a dark interior | Camera tries to enter and finds nothing | Emptiness |
| 3 | 9-14 | But you do. | But you do. | One point lights warm in the grid | Glow turns toward the viewer | Warmth |
| 4 | 14-21 | The red of red. The ache of longing. | You see the red of red. You feel the ache of longing. | A red patch and a slow pulse of a small ache icon (a ripple) | Colour blooms, ripple | Intimacy |
| 5 | 21-28 | A map of neurons is not the feeling. | No map of neurons explains why it feels like something to be you. | A network of lines, the glow stays outside the network | Network brightens, glow unchanged | Gap |
| 6 | 28-40 | Illusion. Magic. A clue. | Three answers. It is an illusion, but "I am not conscious" is itself a conscious statement. It appeared from dead matter, which is magic by another name. Or it is a clue. | Three doors; the first folds in on itself, the second dissolves into smoke, the third opens | Fold, dissolve, open | Decision |
| 7 | 40-46 | Matter is an expression of Mind. | Mind is not an accident of matter. Matter is an expression of Mind. | The gold point appears behind the lit point, then both align | Align | Insight |
| 8 | 46-50 | The ability to ask why. | Your ability to ask why reflects what the answer is made of. | The lit point and gold point merge, a soft ring | Ring expands | Peace |

**Voiceover (about 118 words).**
[calmly] Everything physics describes has mass, charge, spin, momentum. [pause] None of it has a point of view. [pause] But you do. [pause] You see the red of red. You feel the ache of longing. [pause] [thoughtful] No map of neurons explains why it feels like something to be you. There are only three answers. [pause] It is an illusion... but "I am not conscious" is itself a conscious statement. Or it appeared from dead matter, which is magic by another name. [pause] [reverently] Or it is a clue. That mind is not an accident of matter. Matter is an expression of Mind. [pause] [calmly] Your ability to ask why... reflects what the answer is made of.

**Caption.** A rock has no point of view. You do.
"I am not conscious" is a conscious statement.
Send this to someone who has asked "why do I feel like this?" #TheOneThatNeedsNothing
**Send line:** "Your ability to ask why reflects what the answer is made of."

| Category | /10 | Evidence |
|---|---|---|
| Hook | 9 | Warm point on a cold grid, 12 words, over limit: cut to "No view from within. You have one." |
| Single idea | 9 | Consciousness points to a mind at the source |
| Payoff and turn | 9 | The three doors, the third opens |
| Visual story | 9 | Grid, doors, alignment |
| Send-ability | 9 | Personal, forwardable |
| Retention design | 8 | Loop at 3 s, resolves at 28 s |
| CTA | 8 | One send |
| Accuracy | 8 | The "hard problem" is a real debate. The article states a trilemma and picks an answer, we state it as the article does |
| Caption | 8 | Fits |
| Production | 9 | Remotion |
| **Total** | **86** | Build as written, cut the hook to 7 words |

---

## Reel 5: The pixel (finale)

**Feeling / tension / turn.** Anger and grief -> the hardest question -> one inch from a dot you see only dark, zoom out and there is a canvas -> the answer was the one asking.
**Format.** A with a strong visual metaphor. **Length** 56 s, 3 s hold, end card.
**Loop:** closes Reel 1's first image: the single glowing link, now hanging from the gold.

**Hooks.**
1. Impossible question (PICK): "If the source is good, why does a child suffer?"
2. Contradiction: "The hardest objection is not logic. It is pain."
3. Stakes: "This is where most people stop."
4. Visual-first: a black dot filling the whole frame, then pulling back.
5. Identity call-out: "If you have ever been angry at the universe..."

**Beat sheet.**

| # | Time | Words | Voiceover | Visual | Motion | Emotion |
|---|---|---|---|---|---|---|
| 1 | 0-4 | Why does a child suffer? | If the source of everything is all-powerful and good, why does a child feel pain? | One huge black dot, near-total dark | Dot pulses slowly | Weight |
| 2 | 4-10 | The hardest question there is. | It is the hardest question there is. | Silence beat, a cold line of text | Line draws | Honesty |
| 3 | 10-18 | One inch from a single dot. | Imagine a canvas a thousand miles wide. You stand one inch from a single black dot. From here the whole world is dark. | Camera very close to the dot, texture of paint visible | Slow push in | Claustrophobia |
| 4 | 18-26 | You cannot see what the dot is for. | You cannot see that the dot is a shadow that gives the light its shape. | The dot slowly resolves into a small shadow under a brighter shape | Soft resolve | Curiosity |
| 5 | 26-34 | We see a pixel. | We see a pixel. The Necessary sees the panorama. | The camera pulls back fast, revealing a vast painting made of dots | Pull back, painting fills the frame | Awe |
| 6 | 34-42 | Strength needs resistance. | Without resistance, strength has no measure. A world with no stakes might be a world with no meaning. | Two bars: one pushed against, one not; the first grows | Bar grows | Understanding |
| 7 | 42-50 | What else could your existence mean? | So do not ask whether the Necessary exists. Ask: what else could my existence possibly mean? Stop looking at the surface of things. | The painting shrinks to a point; the single link from Reel 1 appears, hanging from nothing | Link hangs, small sway | Release |
| 8 | 50-56 | The answer was the "you" that asked. | The answer was never hidden. It is the canvas the question is written on. It is the "you" that asked. | A gold point lights where the viewer is, the whole frame warms | Gold fills, 3 s hold | Resolution |

**Voiceover (about 130 words, will cut one sentence if over 56 s).**
[calmly] If the source of everything is all-powerful and good... why does a child feel pain? [pause] It is the hardest question there is. [pause] [thoughtful] Imagine a canvas a thousand miles wide. You are standing one inch from a single black dot. From here, the whole world is dark. You cannot see that the dot is a shadow that gives the light its shape. [pause] We see a pixel. The Necessary sees the panorama. [pause] Without resistance, strength has no measure. A world without stakes might be a world without meaning. [pause] [reverently] So do not ask whether the Necessary exists. Ask... what else could my own existence possibly mean? [pause] [calmly] Stop looking at the surface of things. [pause] The answer was never hidden. It is the canvas the question is written on. [pause] It is the "you" that asked.

**Caption.** If the source is good, why does a child suffer?
We see a pixel. The Necessary sees the panorama.
Send this to someone who is carrying a hard year. #TheOneThatNeedsNothing
**Send line:** "It is the canvas the question is written on."
**Tone note:** guardrail 8 (hope, not fear). The Reel answers pain with a frame, not with a promise. It does not claim to explain any one person's suffering. The caption's CTA is gentle.

| Category | /10 | Evidence |
|---|---|---|
| Hook | 10 | A question with real weight, 11 words, a black dot |
| Single idea | 9 | "Zoom out" |
| Payoff and turn | 10 | The pull-back is the turn |
| Visual story | 10 | Push in, resolve, pull back, bars, single link hanging |
| Send-ability | 9 | Forwardable to anyone grieving |
| Retention design | 9 | Loop at 0 s, resolves at 26 s, close at 50 s |
| CTA | 8 | One send |
| Accuracy | 8 | The "might be a world without significance" hedge is the article's own |
| Caption | 8 | Fits |
| Production | 9 | One long camera zoom to build carefully |
| **Total** | **90** | Build as written |

---

## Scores at a glance

| Reel | Score | Weakest category |
|---|---|---|
| 1 The chain | 89 | none |
| 2 Begin | 85 | Accuracy (contested step) |
| 3 The design | 80 | Accuracy 6, visual story 8 (decision below) |
| 4 The inner light | 86 | Hook length (cut to 7 words) |
| 5 The pixel | 90 | none |

## What I need from the user

1. Reel 3 wording: keep the article's figures, or soften (recommended: soften, adds about 4 points).
2. Whether the essay goes back on the site, because every CTA here is a send or a comment.
3. Music: one bed re-cut per Reel, or a track for each. Default: one bed.
4. Five Reels or six (split the finale).
5. Approve scripts, then I build Reel 1 first for a preview.
