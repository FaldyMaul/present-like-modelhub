# Lessons learned

Each item is a mistake that happened while building the benchmark decks, what it cost, and the rule that prevents it.
Read this before the first build of a session.

## Understanding the request

1. **"Wait longer before X" was applied in the wrong place.** A pause meant for "before the zoom" was put between
   the magnifier appearing and the zoom, so the slide sat on the magnifier. It needed a full re-render.
   → Put a pause before the *first visible sign* of the transition, keep the transition's own speed, and when
   "before X" could mean two moments, ask which. Show the new cue times in a table so the person can check them.
2. **Feedback names things loosely** ("slide 4a", "the closing", "the box on the left").
   → Restate each point in your own words with the step or element it maps to before changing anything.
3. **A pasted list is data, not gospel.** A name in the list turned out not to be an initiative at all.
   → Check lists against the source and say what you found; use the user's short names; sort as asked.
4. **Refining removed things nobody asked to remove.**
   → Add on top. Ask before removing any visible part.

## Content

5. **Labels were invented to make a chart look real** (sample category names on an illustrative ring).
   → An illustration carries no numbers and no made-up names. If you add any placeholder, say so in the handover.
6. **The same figure differed between two slides** after one was edited.
   → After every content edit, search the deck for each changed number and name.
7. **Time limit missed by speeding up speech.** → Cut words. The pace stays slow and clear.
8. **Helper text shipped in the deliverable** ("Click or press → …").
   → No presenter hints on slides or the cover. Controls live in the hover bar only.

## Design

9. **Plain white or gray reads as unfinished.** → Use the house backgrounds: washes on light, navy gradient on dark.
10. **A logo was recoloured to fit a dark background.** → Use the official dark or white version, or a white plate.
    Crop a tagline that cannot be read at the size used.
11. **Fonts fell back and nobody noticed.** → Embed the fonts and confirm in a screenshot that the typeface is right.
12. **Content sat in the top third of the slide.** → Size components for a 1920 stage and centre the body.
13. **Small layout space was wasted around the main visual.** → When one element is the point (a film, a
    dashboard), give it the space: move titles and logos to the corners, drop secondary rows.

## Engine and layout

14. **The slide was cut off on iPads and tablets.** A 1920 px box in normal flow made mobile browsers widen the
    page and report a false window size. → The stage is `position:fixed`, fitted to the smallest of the reported
    sizes, and refitted on rotation. Both engines do this and both QA scripts test it; do not change that part.
15. **3D always rendered at 2x** and tablets ran out of memory. → Pixel ratio follows the displayed size, 1x to 2x.
16. **The video box sat on a fractional pixel**, so the composited film was soft and misaligned.
    → Anything composited later sits on whole pixels with an exact 16:9 size.
17. **A hook only worked when played forward.** Prev, deep links and the PDF showed broken states.
    → Every hook sets the finished state instantly when not playing forward.
18. **The PDF skipped the cover and numbered pages by animated slide.** → One page per click-through slide, cover first.

## Rebuilding

19. **A rebuild would have wiped a hand edit** made directly in the built HTML.
    → Diff the built file against the sources before every rebuild and port the edits in.
20. **An earlier version was overwritten.** → Every round is a new file; old versions stay.
21. **A long chain of patch scripts,** each patching the last, became hard to follow.
    → One source of truth: slide files and `deck.json`, built by the engine's build script.
22a. **A build script's default output path pointed at a delivered file.** Running it for another purpose would have overwritten the delivery.
    → Always pass the output path explicitly when building a variant, and check file times afterwards.

## Rendering and delivery (video-style decks; details in `modelhub-deck-delivery`)

22. **Screen-recorded video stuttered.** → Render frame by frame on a virtual clock.
23. **Rendering took 38 minutes a slide**, then failed. Workers shared one browser (no parallelism); then eight
    encoders ran out of memory. → One Chrome process per worker, frames to disk, one encoder.
24. **"Faster" was done by one global speed factor** and typing or cursor moves were cut off.
    → Shorten gaps between steps; keep floors for fixed-length animations.
25. **A deliverable was described as done without having been played.**
    → Say exactly what was verified ("file structure checked; not played in PowerPoint").
26. **A background check left an application running** on the user's machine.
    → Do not automate desktop apps to verify. Check the file, and ask the person to click through once.
27. **Long silent waits.** → Before a long render, say how long it will take; report when it finishes.

## Asking

28. **Too many questions slow the work; too few cause rebuilds.** → Ask only what changes the build (audience,
    type, limit, format), in one message, with defaults. Decide the rest and state it.

## Choosing the kind of deck

29. **Everything was built as a cinematic pitch** because the first big deck was one. Most decks are reports,
    briefings and customer slides that gain nothing from timelines and cost ten times more to build that way.
    → Route first (`routing.md`). Default to HTML slides; use the video-style track only when motion is the message.
30. **A how-to was forced into slides.** → Instructions are a guide: a scrolling page with steps, not a deck.
31. **A dense one-pager was presented on stage** and nobody could read it. → Dense sets are for reading alone;
    presented slides carry one idea in large type.
32. **Templates were first drawn from thumbnails,** and came out sparse: three cards and a lot of air. The real
    decks are dense reading decks with diagrams, matrices and metric grids. They had to be rebuilt.
    → Study reference decks at full size, read their stylesheets for the actual sizes, and count the words on a
    slide before designing one "like it".
33. **An icon without a size rule filled its container** and pushed a whole slide off the stage.
    → Give every icon a size where it is used; the QA script catches the overflow.
34. **A style rule meant to lift content above a decoration also un-pinned the footer** (`.slide > *` set to
    relative). → After any rule that touches every child of a slide, check the footer, logo and page number.
