---
name: modelhub-film-deck
description: Build video-style ModelHub presentations - self-playing animated HTML slides where each click plays a timed sequence (typing, count-ups, headline swaps, product simulations, optional live three.js scenes) and then holds. Covers the cinematic stage pitch, the click-through film deck that splits those slides into one idea per click for sharing, and the one-slide looping video poster built around a product film. Use when someone wants a pitch that plays like a film, an animated or self-playing ModelHub deck, live 3D in slides, a deck that will become videos or a PowerPoint of videos, or a booth-screen slide. For ordinary reports, briefings and customer slides use modelhub-slides instead; route with modelhub-presentation when unsure.
---

# ModelHub film deck

Video-style presentations: a fixed 1920x1080 stage in one offline HTML file, where each slide plays a short
timeline of numbered steps and then waits for a click. This is the high-effort track. Use it for a persuasive
talk of a few minutes, a film-like deck to share, or a looping screen; use `modelhub-slides` for everything else.

The shared standard lives in the sibling skill and applies here: read
`modelhub-presentation/references/copywriting.md` and `design-standard.md` before writing slides, write the
text and any speech script with `modelhub-copywriting` (a pitch is Plain register), and
`lessons-learned.md` before the first build of a session.

## Three things this skill makes

| Design set | What | Start from |
|---|---|---|
| 7 Cinematic pitch | Five animated slides plus cover and closing, for a 3 to 5 minute talk | `templates/starter-deck` |
| 8 Click-through film deck | The same slides split into one idea per click, faster, no sound or notes | `starter-deck` with `segments` in `deck.json` |
| 9 Looping video slide | One dark slide around a product film, with seamless ambient loops | `templates/video-slide` |

Examples built to the standard, with sample data: `examples/benchmarks/` (open `benchmarks.jpg` first).

## Workflow

| Stage | Do | Read |
|---|---|---|
| 1. Story | One sentence per slide, following the pitch arc below | `modelhub-presentation/references/copywriting.md` |
| 2. Steps | For each slide, the order things appear: one step per spoken sentence | `references/animation.md` |
| 3. Build | Slide files, `deck.json`, `hooks.js`, then build | `references/deck-engine.md` |
| 4. Check | Play test, tablets, PDF, then your own eyes | `references/qa-checklist.md` |
| 5. Deliver | Speech timing, MP4 per slide, PowerPoint | the `modelhub-deck-delivery` skill |

```bash
cp -r templates/starter-deck  <project>/<YYMMDD>-<Title>/
python kit/build_deck.py <project>/<YYMMDD>-<Title>/           # one self-contained HTML; stops on rule violations
node scripts/check_deck.mjs <deck.html> <outDir>                # needs "npm install" once in the repo root
```

The starter shows every standard move (cover, dark hook slide with typing and count-up, headline swap, dashboard
with bars, three steps with a call to action, closing with the live 3D mark and URL), and its `deck.json` shows
how one animated slide becomes two click-through slides. Replace its content; keep its structure.

## The pitch arc

Keep the roles even when the topic changes.

1. **Hook.** An ordinary moment that goes wrong, shown happening; then two or three numbers proving it is real.
2. **Cause, then answer.** Why nobody sees the problem, then the product as the single fix. One headline swaps for the other in place.
3. **Proof they can watch.** The same input run twice: without the product it fails, with it the problem is stopped. Use a real product screen.
4. **Proof in numbers.** The dashboard, with real figures and the conclusions written beside the chart.
5. **Impact and ask.** What already runs today, three next steps, one call to action.
6. **Closing.** One line naming what the product is, the tagline, the URL.

## Rules for this track

- **Motion means something.** Every animation shows cause and effect in the story. If you cannot say what a movement means, remove it.
- **One step, one sentence.** Plan steps in the order a speaker would say them.
- **Faster means shorter gaps, never shorter animations.** Typing, counts, glides and 3D moves keep their length.
- **A pause goes before the first visible sign of a transition,** and the transition keeps its own speed. When "before X" could mean two moments, ask.
- **Every hook works both ways:** animate when played forward, and set the finished state instantly for Prev, deep links, screenshots and the PDF.
- **Live 3D, never pasted video frames.** At most two or three 3D moments in a deck.
- **Deterministic motion only,** so the deck can be rendered to video (`references/animation.md`, section 6).
- **Sound and notes are off** for anything shared or recorded.
- **Do not touch the stage fit.** The engine keeps the slide whole and 16:9 on tablets and phones.

## What is in this skill

```
kit/         deck.js (engine), deck.css (tokens and components), build_deck.py (builder and validator)
templates/   starter-deck/ (animated deck), video-slide/ (looping video poster)
assets/      3d/ (three.js with the ModelHub film scene kit), sfx/ (step sounds)
scripts/     check_deck.mjs, lib.mjs
references/  animation, deck-engine, qa-checklist
examples/    benchmarks/ (a full pitch as 5 slides and as 11 clicks, and a video slide, all with sample data)
```

Fonts, logos and icons come from the sibling skill `modelhub-presentation/assets`.
