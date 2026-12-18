# Deck engine: files, settings and build

## Contents
1. A deck folder
2. `deck.json`
3. Anatomy of a slide
4. Attributes
5. Click-through slides (`segments`)
6. Placeholders and assets
7. Controls and URL switches
8. Save PDF
9. Build errors and what they mean
10. Versioning and hand edits

## 1. A deck folder

```
261218-ModelHub-Pitch/
  deck.json          settings
  slides/01-hook.html, 02-…      one <section class="slide"> per file
  deck.css           optional: styles for this deck only
  hooks.js           optional: custom motion (references/animation.md)
  assets/            optional: this deck's own images (they win over the skill's assets)
  261218-ModelHub-Pitch.html     the built deck (from "out")
```

Name the folder and the output `YYMMDD-Title-Hyphenated`. Build with:

```bash
python <skill>/kit/build_deck.py <deck folder>            # writes the HTML
python <skill>/kit/build_deck.py <deck folder> --check    # validate and print timings only
```

The build inlines fonts, images, the engine, your CSS and hooks into one HTML file that opens offline.

## 2. `deck.json`

| Field | Meaning | Default |
|---|---|---|
| `title` | Browser title | required |
| `description` | Meta description | "" |
| `lang` | `en` or `id` | `en` |
| `out` | Output file name (relative to the folder) | `<folder>.html` |
| `cover` | `{ "logo", "title", "accent", "sub" }`: the first screen; `accent` is the red second line | required |
| `slides` | Slide files in order | required |
| `segments` | Split slides into click-through parts (section 5) | one part per slide |
| `sound` | Embed and play step sounds | `false` |
| `notes` | Keep `<template class="notes">` and the Notes panel | `false` |
| `use3d` | Inline the three.js film kit (about 800 KB) | `false` |

Leave `sound` and `notes` off for anything that will be shared or recorded. Turn `use3d` on only when a hook uses it.

## 3. Anatomy of a slide

```html
<section class="slide dark" data-key="hook" data-dur="13.5"
  data-cues='[[0.3,1],[1.4,2],[5.6,3]]'>
  <img class="brand" src="{{asset:logos/mh_logo_dark.png}}" alt="ModelHub">{{pg}}
  <div class="hd" data-in="1">
    <div class="kick">The standard</div>
    <h2>A sentence. <em>The key phrase.</em></h2>
  </div>
  <div class="body vc"> … components with data-in … </div>
  <div class="foot"><span>Source: … , period.</span><span>ModelHub</span></div>
</section>
```

- `data-key` is unique per slide and names its hook.
- `class="slide dark"` for a dark slide; plain `slide` is light.
- `{{pg}}` is the page number; the engine fills it (the cover counts as page 1).
- The closing screen is the last element of the last slide: `<div class="close" data-in="N">`.

## 4. Attributes

| Attribute | On | Effect |
|---|---|---|
| `data-cues='[[t,step,"sound"?],…]'` | section | The timeline. Steps run 1, 2, 3 with no gaps; times increase |
| `data-dur="s"` | section | Slide length; at least 1 s after the last cue |
| `data-in="n"` | any element | Appears at step n (class `shown`) |
| `data-out="n"` | any element | Leaves at step n (class `gone`) |
| `data-w="pct"` | bar fill | Width when its `data-in` parent is shown |
| `class="cnt" data-to="n"` | span | Counts up when shown; `data-dec`, `data-sep`, `data-ms` |
| `data-step` | section (set by the engine) | Current step, for CSS such as `.slide[data-step="4"] …` |

Sounds (only when `"sound": true`): `entry`, `pop`, `keyboard`, `success`, `guard`, `reveal`, `monitor`, `closing`.

## 5. Click-through slides (`segments`)

By default one click plays a whole animated slide. `segments` splits slides so each idea is its own click,
without touching the animation:

```json
"segments": [[0,1,99], [1,1,5], [1,6,99], [2,1,99]]
```

Each entry is `[slide index from 0, first step, last step]`. Above, slide 2 is shown as two click-through slides:
steps 1 to 5, then steps 6 onward. A click plays to the end of the part and holds; the next click carries on
from exactly there, so the transition between the two halves plays as designed. Page numbers, the progress bar,
Prev, Replay and the PDF all follow the click-through count.

Use this to turn a 5-slide pitch into an 11-slide shareable deck. Split at the step where a headline swaps.

## 6. Placeholders and assets

| Placeholder | Becomes |
|---|---|
| `{{asset:logos/mh_logo.png}}` | A `data:` URI. Looked up in the deck's `assets/`, this skill's `assets/`, then the shared `modelhub-presentation/assets` |
| `{{icon:shield-check}}` | Inline SVG from the shared `icons/ui`, coloured by the surrounding text |
| `{{pg}}` | The page-number block |

They work in slide files, `deck.css` and the cover. See `modelhub-presentation/references/assets.md` for what exists.

## 7. Controls and URL switches

| Input | Action |
|---|---|
| Click, →, ↓, PageDown | Next (during an animation: skip to the next slide) |
| ←, ↑, PageUp | Previous slide in its finished state; from slide 2, back to the cover |
| Space | Pause or resume; at the end, replay |
| R / Home / End | Replay this slide / first slide / last slide finished |
| F | Fullscreen |
| `file.html#3@12.5` | Open at animated slide 3, 12.5 s in (`@end` for the end) |
| `?still` | No motion, final states only: for screenshots and checks |
| `?rec` | Recording mode: no controls, no progress lines, no cursor, no sound |

The control bar appears on mouse movement or touch and fades after 2.6 s.

From code or a test: `Deck.state()` returns `{slide, step, t, playing, viewerSlide, of}`.

## 8. Save PDF

The Save PDF button (or the browser's print) gives one 1920x1080 page per click-through slide: the cover first,
each part of a split slide in its finished state, the closing last. The engine builds the extra print copies
itself from `segments`; there is nothing to mark by hand. A hook can adjust a copy through `print(clone, step)`.
3D canvases are copied as they are at print time.

## 9. Build errors and what they mean

| Message | Fix |
|---|---|
| `steps must go 1, 2, 3 … with no gaps` | Renumber the cues; every step has one cue |
| `cue times must increase` | A cue is earlier than the one before it |
| `cue at X s is after the slide ends` | Raise `data-dur` |
| `data-in/data-out use step(s) [...] but the cues stop at step N` | Add cues or lower the step numbers |
| `asset not found` / `unknown icon` | Check the path against `modelhub-presentation/references/assets.md`; the message lists the icons |
| `unknown placeholder {{…}}` | A typo in a placeholder |
| `segments must cover every slide` | Every slide needs at least one segment |
| note: `only X s after the last step` | Give the last step time to be read |
| note: `contains an em dash` | Rewrite with a comma, colon or full stop |

## 10. Versioning and hand edits

- Every round of changes builds to a new file name (`…-v2.html`). Keep earlier versions; people compare them.
- Change content in the slide files and rebuild. Do not patch the built HTML.
- People do edit the built HTML by hand. Before any rebuild, compare the last built file with a fresh build from
  your sources (strip `data:` URIs first so the diff is readable). Port every difference into the sources, then
  rebuild and confirm the result matches their edited file.
- Keep a short handover note beside the deck: latest file, how to build it, what changed, what was not verified.
