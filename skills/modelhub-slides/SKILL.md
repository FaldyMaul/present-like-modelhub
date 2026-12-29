---
name: modelhub-slides
description: Build ModelHub and AI Playground HTML slides that people read and click through (no video-style timelines) - external decks for customers and partners, compact one or two page reports, technical research reports with tables and sources, compact dark decks, detailed internal weekly or monthly reports, internal research reports that end in a recommendation, technical completion reports with a contents sidebar, and scrolling how-to guides. Eight design sets, each with its own theme and a working template rebuilt from delivered decks, a slides engine with reveal, notes, page numbers, contents search and print to PDF, one self-contained offline HTML file. Route with modelhub-presentation first when the kind of deck is not yet decided.
---

# ModelHub slides

HTML slides for reading and presenting: one click or arrow key per slide, elements rising in gently, notes,
page numbers, Save PDF. No timelines, no rendering. This is the right tool for most ModelHub decks.

These are **reading decks**. A slide carries a headline that states its conclusion and enough evidence to stand
without a speaker: diagrams, tables, metric tiles, status chips, sources. Expect 200 to 450 words a slide, laid
out so the eye finds the conclusion first.

If the design set is not decided yet, route first with `modelhub-presentation` (its `references/routing.md`).
The shared standard lives there and applies here: read `modelhub-presentation/references/copywriting.md` and
`design-standard.md` before writing slides, write the text with `modelhub-copywriting` (register by reader,
English or Indonesian) and run its `scripts/check_copy.py` on the built file, and `lessons-learned.md` before the first build of a session.

## The eight design sets

| # | Set | Template | Theme | Layout | Reader |
|---|---|---|---|---|---|
| 1 | External deck | `templates/external` | `external` | stage | Customers and partners |
| 2 | Compact report | `templates/compact-report` | `compact-report` | stage | Leaders, one or two printed pages |
| 3 | Technical research report | `templates/research` | `research` | stage | Technical leaders choosing between options |
| 4 | Compact deck | `templates/compact-deck` | `compact-dark` | stage | Anyone, one or two dense dark slides |
| 5 | Internal report | `templates/internal-report` | `internal` | stage | Leaders, weekly or monthly review |
| 6 | Internal research report | `templates/internal-research` | `internal` | stage | Leaders deciding on an opportunity |
| 7 | Technical report for internal | `templates/completion` | `completion` | sidebar | Reviewers of work done |
| 8 | Guide | `templates/guide` | | guide | People following steps |

Each template is a working deck with sample content, rebuilt from a family of delivered decks. Open its built
`.html` before starting. `references/design-sets.md` gives each set's structure slide by slide and its rules.

## Workflow

1. **Copy the template** of the chosen set into the project as `YYMMDD-Title/`.
2. **Write the outline first:** one sentence per slide, each a conclusion. Agree it before building a long deck.
3. **Fill the slides.** One `<section class="slide">` per file in `slides/`, listed in `deck.json`. Reuse the
   set's components (`references/components.md`). Keep each slide's skeleton: eyebrow, headline, evidence,
   takeaway or source line.
4. **Build:**
   ```bash
   python engine/build_slides.py <deck folder>          # one self-contained HTML; read every "note:"
   ```
5. **Check:**
   ```bash
   node scripts/check_slides.mjs <deck.html> <outDir>   # needs "npm install" once in the repo root
   ```
   It screenshots every slide, fails on text outside the stage, clipped text and content over the footer, warns
   on text under 13 px, tests tablets, a phone and a laptop, and counts PDF pages. Then look at every screenshot.
6. **Hand over** with what was verified and what was not. A new round of changes gets a new file name.

## Rules for every set

- **The headline is the conclusion,** one sentence of 16 words or fewer. Most sets put one phrase in red
  (`<em>`); the technical research report uses no colour in headlines.
- **Evidence, then meaning.** A chart or table sits beside or above the line that says what it shows: insight
  cards, boxed conclusions, or a takeaway bar.
- **Status is a word with a colour,** used exactly: only "Ready" or "Live" means in production. "In test",
  "Partner", "Planned" and "Not available" are different things; never round them up.
- **Ours on the left, the partner on the right,** each stated exactly. Never present a partner's feature as ours.
- **Every data slide names its source,** period and date read. Sample or illustrative content is labelled.
- **Never a real key, token, password or personal record** in a slide, including in "proof" slides. Replace them with labels.
- **Dense is designed, not crammed.** If the check reports overflow, cut words or split the slide; do not shrink the type below the theme's sizes.
- **Every icon gets a size** where it is used.
- **Clicking a slide does nothing,** so text can be selected and links work.

## Reference

| Read | For |
|---|---|
| `references/design-sets.md` | Each set: when to use it, its slide-by-slide structure, its rules |
| `references/components.md` | The shared components and each theme's own, with markup |
| `references/slides-engine.md` | `deck.json`, themes, layouts, placeholders, keys, print, build messages |

## What is in this skill

```
engine/      slides.js, slides.css (base), guide.js, guide.css, build_slides.py
themes/      external, compact-report, research, compact-dark, internal, completion
templates/   external, compact-report, research, compact-deck, internal-report, internal-research, completion, guide
scripts/     check_slides.mjs, lib.mjs
references/  design-sets, components, slides-engine
```

Fonts, logos and icons come from the sibling skill `modelhub-presentation/assets`.
