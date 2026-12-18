---
name: modelhub-deck-delivery
description: Turn a finished ModelHub HTML deck into what the presenter needs on the day - one stutter-free MP4 per slide, a PowerPoint that plays those videos on click, a speech script with every step timed to a spoken sentence, or a one-slide looping video with a product film composited in. Use when someone asks to render or record a ModelHub deck as video, make a PPTX from it, time the animation to a speech or a time limit, add pauses or change pace for a speaker, or produce the booth-screen video. Works on video-style decks built with the modelhub-film-deck skill (plain HTML slides from modelhub-slides need none of this: use their Save PDF).
---

# ModelHub deck delivery

A video-style deck built with `modelhub-film-deck` is an HTML file. This skill produces the other formats, and the timing
that makes a presented deck feel rehearsed. Scripts are in `scripts/`; run `npm install` in the repo root once
(puppeteer-core, ffmpeg-static) and `pip install python-pptx lxml Pillow`.

## Pick the job

| The person wants | Do | Read |
|---|---|---|
| To speak over the deck within a time limit | Time the steps to the speech | `references/speech-timing.md` |
| Videos of the slides | Render per slide, check the joins | `references/video-rendering.md` |
| A PowerPoint | Render every slide, then build the PPTX | `references/video-rendering.md` |
| One looping slide around a film | Render the loop and composite the film | `references/video-rendering.md` |
| A PDF | Nothing here: use the deck's Save PDF button | |

Order matters when several are wanted: **speech timing → rebuild the HTML → check → render → PPTX.**
Rendering is the slow step, so settle the timing in the browser first.

## 1. Time the deck to a speech

Write `speech.json` in the deck folder: one sentence per step, a pace, and any pauses. Then:

```bash
python scripts/speech_timing.py <deck folder>     # rewrites the cue times, writes speech-script.md and notes.json
python <modelhub-film-deck>/kit/build_deck.py <deck folder>
```

The script prints speech and animation length per slide and the total against the limit. The total is a model
(characters per second plus pauses), not a measurement: tell the presenter to rehearse once with a timer.

When the presenter says a transition comes too early, add a pause **before the step that begins it** and leave
the transition's own speed alone. Confirm which moment they mean when there are two candidates, and show the
before and after cue times in a table.

## 2. Render video

```bash
node scripts/record_slide.mjs <deck.html> <videoDir> all --workers 4      # or a slide number
python scripts/seamcheck.py <videoDir>/frames1                             # once per rendered slide
```

Each slide becomes `slideN.mp4` (1920x1080, 30 fps, silent), a poster frame and a small JSON with its length.
Slide 1 opens on the cover for 1.2 s. Every slide ends with a live ending (12 s; 15 s on the last) so the
presenter can keep talking after the last animation. Change with `--ending` and `--last-ending`.

Tell the person how long it will take before starting: about 2 to 3 minutes per slide for plain slides, 10 to 12
minutes per slide with 3D, with four workers. Re-render only the slides whose timing or content changed and
copy the others from the previous version's folder.

## 3. Build the PowerPoint

```bash
python scripts/make_pptx.py <videoDir> <out.pptx> --notes <deck folder>/notes.json
```

One full-screen video per slide. Slide 1 waits on the cover and plays on the first click; each later slide plays
as soon as the click brings it up. The speech lines go into the speaker notes. You cannot play a PPTX from here:
say so, and ask the presenter to click through it once.

## 4. One-slide looping video

```bash
python <modelhub-film-deck>/templates/video-slide/build_video_slide.py --film <film.mp4> --out <slide.html>
node scripts/render_video_slide.mjs <slide.html> <film.mp4> <out.mp4> --workers 6
```

One 21.25 s loop of the slide's ambient animation is rendered and repeated under the film, which is composited
into the video box at full quality with its own audio. The output is exactly as long as the film (48 fps).
After a copy or layout change that does not move the video box, `--composite` redoes only the final step.

## Always

- New output folder and file names for every version (`video25/`, `…-v25.pptx`). Never overwrite a delivered file.
- Sample frames from each rendered video around the moments that changed and look at them before reporting.
- Report what was verified and what was not, and the length of each video.
- Stop only the processes you started. Do not drive PowerPoint or other desktop apps to "check" a file.
