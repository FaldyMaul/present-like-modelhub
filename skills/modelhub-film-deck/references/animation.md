# Animation standard

Motion in a ModelHub deck is the story happening on screen: data leaves a building, many doors become one,
a message is stopped. It is never decoration.

## Contents
1. The step model
2. Timing rules
3. Standard moves
4. Hooks: custom motion
5. Live 3D from the film kit
6. Rules that keep a deck recordable
7. Looping motion (one-slide video)

## 1. The step model

Each slide has numbered steps. A cue fires a step at a time in seconds: `[seconds, step]` or `[seconds, step, "sound"]`.

```html
<section class="slide" data-key="see" data-dur="24" data-cues='[[0.3,1],[2.0,2],[6.5,3]]'>
  <div class="hd" data-in="1">…</div>           <!-- appears at step 1 -->
  <div class="kpi" data-in="2">…</div>          <!-- appears at step 2 -->
  <h2 data-out="3">Old</h2><h2 data-in="3">New</h2>   <!-- swap at step 3 -->
</section>
```

One click plays the slide to its end, where it holds until the next click. `data-dur` is the length in seconds
and must leave at least one second after the last cue.

Plan steps as the order in which the speaker would say things. One step is one sentence.

## 2. Timing rules

| Situation | Gap to the next step |
|---|---|
| A card, chip or line simply appears | 1.2 to 1.8 s |
| A number counts up | at least 1.6 s (the count takes 1.4 s) |
| Bars grow | at least 1.4 s |
| A headline swaps | 1.5 s before anything else moves |
| Text is typed | the typing time plus 0.7 s |
| A 3D move or camera move | its own length plus 0.5 s |
| A cursor glides then clicks | the glide (0.75 s) must end before the click step |
| Speech-timed deck | the sentence length (`modelhub-deck-delivery`), never less than the floors above |
| Before a big transition in a presented deck | add 4 to 6 s of pause **before the step that starts the transition** |

- The first cue is at 0.3 s, so the slide is never empty.
- The transition itself keeps its own speed. If a speaker needs time, add the pause before it, not inside it.
  When asked to "wait longer before X", put the pause before the first visible sign of X (for a zoom, before the
  magnifier appears, not between the magnifier and the zoom). If it is unclear which moment is meant, ask.
- A shared, self-paced deck (type H) uses the short gaps; a presented deck follows the speech.
- "Faster" means shorter gaps between steps, never shorter animations: fixed-length animations break if the next
  step arrives early.
- The build prints the shortest gap of every slide. Under one second is almost always a mistake.

Durations and easing (already set in `kit/deck.css`): entrances 0.5 s with a decelerating curve; exits 0.4 s;
slide cross-fade 0.5 s. Elements rise 14 px as they fade in. Staggered groups step by 30 to 50 ms per item.
Only `transform` and `opacity` animate, plus `width` on bars inside a fixed track.

## 3. Standard moves

| Move | How |
|---|---|
| Reveal | `data-in="n"`; add class `fade` to skip the rise |
| Leave | `data-out="n"` |
| Swap two headlines in place | `.swap` with `data-out` and `data-in` on the same step |
| Count up | `<span class="cnt" data-to="186000" data-sep>0</span>` inside an element with `data-in`; `data-dec="1"` for decimals, `data-ms` for speed |
| Bar grows | `<i data-w="64">` inside `.track` inside an element with `data-in` |
| Typing | `Deck.words()` and `Deck.typeStep()` in a hook (see the starter's `hooks.js`) |
| Restart a CSS animation | `Deck.restart(el, "className")` in a hook |
| Two-state slide | A class toggled in a hook from the step number, with CSS transitions between the states |

## 4. Hooks: custom motion

`hooks.js` in the deck folder registers behaviour per slide by `data-key`:

```js
Deck.hook("see", {
  init(sl) {},                         // once, after fonts load
  enter(sl) {}, leave(sl) {},          // slide shown / hidden: start and stop loops here
  step(sl, st, prev, instant) {        // every step change
    const fwd = !instant && prev === st - 1;   // true only when played forward: animate
    // otherwise jump straight to the final look of step st (seeking, Prev, print, ?still)
  },
  print(clone, st) {}                  // optional: fix up a print copy
});
```

Every hook must work both ways: animate when `fwd`, and set the finished state instantly otherwise. A hook that
only works when played forward breaks Prev, deep links, screenshots and the PDF.

Continuous motion (particles, a rotating mark) registers a ticker: `Deck.tickers.push(dt => …)`, and draws only
while its slide is on screen and `Deck.STILL` is false. Clear every timer you start when the step changes.

## 5. Live 3D from the film kit

`assets/3d/mh-kit.js` is one bundle of three.js r187 and the scene kit of the ModelHub product film. Set
`"use3d": true` in `deck.json` and it is inlined as `window.MH = { THREE, kit, scannerState, buildTowerOpening }`.
The source is `assets/3d/kit.ts`; read it for exact signatures.

| Builder | Makes |
|---|---|
| `kit.modelHubMark(size, depth, "color" or "white")` | The 3D ModelHub mark (`.group`) |
| `MH.buildTowerOpening(…)` | The office tower scene from the film opening |
| `kit.person({shirt, pose})`, `kit.desk(parent, screenTex)`, `kit.chair(parent)` | Office figures |
| `kit.serverStack(color)`, `kit.rack(parent)`, `kit.chip(parent)` | Infrastructure |
| `kit.packet(face, color)`, `kit.routingPacket(face, color)`, `kit.apiKey()` | Data in motion |
| `kit.shieldMesh(color)`, `kit.orbi()` | Guardrail shield, the globe |
| `kit.tube(parent, points, radius, material)`, `kit.tubeProgress(path, v)`, `kit.linePath(…)` | Routes that draw in |
| `kit.label(text, opts)`, `kit.canvasTex(w, h, draw)`, `kit.texPlane(tex, w, h)` | Text and screens in 3D |
| `kit.std / glow / basic`, `kit.rbox / box`, `kit.contactShadow` | Materials and primitives |
| `kit.smooth / easeOut / easeInOut / backOut / seg / win / mix` | Easing and time windows |
| `kit.C`, `kit.CSS` | The film's colour constants |

Rules for 3D in a deck:

- Render live. Never paste frames, stills or clips of the film: live scenes stay sharp at any size, match the
  slide's timing and can be re-rendered.
- One `<canvas>` per scene with fixed `width` and `height` attributes, transparent background, placed like any element.
- Pixel ratio is `Math.min(2, Math.max(1, devicePixelRatio * Deck.scale()))`: never below 1x, never above 2x.
  Always-2x exhausts tablet memory.
- Create the renderer with `preserveDrawingBuffer: true` so the PDF and screenshots can copy the canvas.
- Wrap scene setup in `try/catch` and keep a flat fallback (the starter falls back to the flat logo).
- Use 3D for at most two or three moments in a deck. The starter's closing mark is the minimal working example.

## 6. Rules that keep a deck recordable

Video is rendered frame by frame on a virtual clock, in several browser processes at once. That only works when
the timeline is deterministic:

- All motion derives from the engine's `dt` (tickers), CSS animations and transitions, `setTimeout` /
  `setInterval`, `requestAnimationFrame` or `performance.now()`. The recorder controls all of these.
- No `<video>`, GIF or audio-driven motion inside an animated slide.
- `Math.random()` is seeded by the recorder; do not use `crypto.getRandomValues` or time-based seeds for visuals.
- Nothing may depend on real elapsed time, network, or window size.
- Sound effects are not recorded.

## 7. Looping motion (one-slide video)

The video poster (`templates/video-slide`) wraps ambient loops around a film. For a seamless loop:

- Every CSS animation lasts `var(--L)` or `var(--L)` divided by a whole number (L = 21.25 s), so the whole slide
  repeats exactly every L seconds. Phase offsets are negative `animation-delay` values.
- Loops are closed: each keyframe set ends where it began, or moves by exactly one pattern repeat.
- All motion is CSS (no script timers), so any moment can be shown with `window.__seek(t)`.
- Ambient only: drifting glows, a rotating border light, a highlight cycling through the three pillars, light
  pulses along connector lines, a shine on the URL. Nothing that pulls the eye from the film.
- The video box is on whole pixels, exactly 16:9, with nothing overlapping it; the film is composited in by ffmpeg.
- Avoid grain or noise overlays: they make every frame expensive to capture and encode.
