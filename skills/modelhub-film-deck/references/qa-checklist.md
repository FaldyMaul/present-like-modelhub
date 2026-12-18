# QA checklist (video-style decks)

Run the script, then do the checks only a person (or a careful agent looking at the screenshots) can do.
Report the result honestly: what passed, what you could not test.

## 1. Automated

```bash
python kit/build_deck.py <deck folder>                 # must finish with no "BUILD FAILED"; read every "note:"
node scripts/check_deck.mjs <deck.html> <outDir>       # must end "All checks passed"
```

`check_deck.mjs` covers:

- every click-through slide plays to its hold, in the right order, with no page errors;
- no text outside the 1920x1080 stage, no clipped text, a warning for text under 14 px;
- Prev from slide 2 returns to the cover;
- the stage shows whole and 16:9 on an iPad and an Android tablet in both orientations, a phone in landscape, and a 1366x768 laptop;
- the PDF has one page per click-through slide.

## 2. Look at every slide

Open the screenshots in `<outDir>` (`slide-01-cover.png` onward). For each one:

- [ ] The headline is a sentence, fits two lines, has one red phrase.
- [ ] One focal point. Nothing competes with it.
- [ ] The body fills its area; nothing is crammed at the top or touching the footer.
- [ ] Text is readable at arm's length when the screenshot is shown at a quarter of its size.
- [ ] Nothing overlaps. No orphan word alone on a line in a headline.
- [ ] Logos are the right version for the background.
- [ ] The final state is complete: every element that should be visible at the end is visible.

## 3. Watch it play

Open the HTML and click through once at normal speed.

- [ ] Each step lands when a speaker would say it. Nothing appears before the thing it explains.
- [ ] Fixed-length animations finish before the next step starts (typing, counts, glides, 3D moves).
- [ ] The last step of each slide stays long enough to read before you would click.
- [ ] Prev, Replay and a click in the middle of an animation all behave.
- [ ] With a speech: read the script aloud with a timer. The estimate is a model, not a measurement.

## 4. Content

- [ ] Every number matches the source, and matches itself on every slide where it appears.
- [ ] Every data slide names its source and period.
- [ ] Names and lists come from the source, in the requested order, with the user's own short names.
- [ ] Nothing promises what is not live. No "our team", no "claim", no named sources of feedback.
- [ ] No em dashes. No leftover template text ("Your headline question", "Replace this").
- [ ] Sample data in simulations is obviously fictional.
- [ ] The deck ends on one call to action and the URL.

## 5. Delivery

- [ ] The file opens offline from a different folder (nothing loads from the network).
- [ ] The file name is `YYMMDD-Title-vN.html` and earlier versions are untouched.
- [ ] Hand edits made to the previous built file are carried into this one.
- [ ] Save PDF: cover first, one page per click-through slide, closing last.
- [ ] If it will be shown on a tablet or a projector you do not control, it has been opened on that device or the handover says it has not.
- [ ] For a shared deck: no sound, no notes, no presenter hints.
- [ ] The handover message lists what was verified and what was not.
