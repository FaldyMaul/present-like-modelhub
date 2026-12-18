# Slides engine: files, settings, build

## A deck folder

```
261218-ModelHub-Progress/
  deck.json                 settings
  slides/01-cover.html …    one <section class="slide"> per file (one <section> per chapter for a guide)
  deck.css                  optional: styles for this deck only
  assets/                   optional: this deck's own images
  261218-ModelHub-Progress.html     the built file ("out")
```

Name folders and outputs `YYMMDD-Title-Hyphenated`; later rounds add `-v2`, `-v3`.

```bash
python engine/build_slides.py <deck folder>            # build
python engine/build_slides.py <deck folder> --check    # validate only
python engine/build_slides.py <deck folder> --out <file>
```

## `deck.json`

| Field | Meaning | Default |
|---|---|---|
| `title` | Browser title; shown in the sidebar and guide header | required |
| `slides` | Files in order | required |
| `layout` | `stage` (slide fills the window), `sidebar` (contents list with search, and a title bar), `guide` (scrolling document) | `stage` |
| `theme` | `external`, `compact-report`, `research`, `compact-dark`, `internal`, `completion`: the design set's look (`themes/<theme>.css`) | none (base styles) |
| `subtitle` | Line under the title in the sidebar or guide header | "" |
| `footer`, `footer_right` | Left and right text of `{{foot}}`, for example `Weekly review · 10 December · Internal` and the unit | the title, empty |
| `date` | Text for `{{date}}` (research theme footers) | empty |
| `notes` | Keep `<aside class="notes">` and the Notes panel | `true` |
| `out`, `lang`, `description` | Output name, `en` or `id`, meta description | |

## Placeholders

| Placeholder | Becomes |
|---|---|
| `{{asset:logos/mh_logo.png}}` | A `data:` URI. Looked up in the deck's `assets/`, then the shared brand assets |
| `{{icon:shield-check}}` | Inline SVG, coloured by the surrounding text |
| `{{pg}}` | Page number, filled as `03 / 12` |
| `{{foot}}` | The footer: logo, `footer`, `footer_right` and the page number |
| `{{date}}` | The deck's `date` |

Assets and icons are listed in `modelhub-presentation/references/assets.md`.

## Using the built file

| Input | Action |
|---|---|
| →, ↓, PageDown, Space / ←, ↑, PageUp | Next / previous slide |
| Home, End | First / last slide |
| N | Speaker notes panel |
| F | Fullscreen |
| S | Show or hide the contents sidebar (sidebar layout) |
| Swipe | Next / previous on touch screens |
| `file.html#7` | Open at slide 7 |
| `?still` | No reveal animation: for screenshots and checks |

Clicking a slide does nothing, on purpose: text can be selected and links followed.
The slide always shows whole and 16:9, on any screen; under 1100 px wide the sidebar hides itself.
Save PDF gives one 1920x1080 page per slide. A guide prints as a normal document.

From code or a test: `Slides.go(index)`, `Slides.state()` returns `{slide, of}`.

## Build messages

| Message | Fix |
|---|---|
| `must start with <section class="slide ...">` | Each slide file is one section |
| `asset not found` / `unknown icon` | Check the path; the message lists the icons |
| `unknown placeholder` | A typo in `{{…}}` |
| note: `headline is over 16 words` | State the conclusion more briefly |
| note: `N words on one slide` | Over 480 on a themed reading deck (150 with no theme): split the slide or cut |
| `unknown theme` | Use one of the names listed in the message |
| note: `contains an em dash` | Use a comma, colon or full stop |
| note: `no footer` | Add `{{foot}}` or a source line |
| `Shared brand assets not found` | Install the whole repository; fonts and logos live in `modelhub-presentation/assets` |

## QA

```bash
node scripts/check_slides.mjs <deck.html> <outDir>
```

Checks every slide (text outside the stage, clipped text, content overlapping the footer, text under 13 px),
five screen sizes, and the PDF page count, and saves a screenshot of each slide. Then:

- [ ] Look at every screenshot. One focal point per slide; nothing crammed; nothing empty.
- [ ] Read the headlines in a row: they make the argument on their own.
- [ ] Every number matches its source and matches itself across slides.
- [ ] Status words are used exactly: only "Ready" means live.
- [ ] No leftover template text ("DD Month YYYY", "Sample data", "Name the standard") unless the deck really is a sample.
- [ ] No real key, token, password or personal record anywhere, including proof slides.
- [ ] The file opens offline from another folder.
- [ ] Hand edits made to the previous built file are carried into this one.

## Versioning and hand edits

Each round of changes builds to a new file name. People edit the built HTML by hand: before rebuilding, compare
the last built file with a fresh build of your sources (strip `data:` URIs so the diff is readable), port every
difference into the slide files, then rebuild.
