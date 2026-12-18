# Design standard

A slide is read from across a room, once, in a few seconds. This standard adapts the priority-ordered approach of
the UI UX Pro Max skill (MIT, github.com/nextlevelbuilder/ui-ux-pro-max-skill) from app screens to a 1920x1080
presentation stage, and fixes the visual language to the ModelHub design system (Legion tokens).

When two rules conflict, the lower number wins.

## Contents
1. Priorities
2. Tokens
3. Type scale
4. Layout
5. Components
6. Light and dark
7. Charts and data
8. Icons, logos, images
9. Pre-delivery design check

## 1. Priorities

| # | Category | Impact | Key checks | Anti-patterns |
|---|---|---|---|---|
| 1 | Legibility and access | Critical | Text contrast at least 4.5:1 (3:1 for text over 40 px); text sizes from the scale of the chosen set, never under 13 px; meaning never by colour alone | Gray text on gray; red on navy for body text; tiny source lines nobody can read |
| 2 | One message | Critical | One idea, one focal point, one red accent per slide; headline readable in 3 seconds | Two charts fighting; a wall of cards; several calls to action |
| 3 | Whole on every screen | High | Fixed 1920x1080 stage, always 16:9, nothing outside it, nothing clipped | Layout that depends on window size; content under the footer |
| 4 | Consistent system | High | Tokens only; one typeface; one icon style; same position for logo, page number, headline, footer on every slide | Raw hex values; a second font; emoji as icons; mixed corner radii |
| 5 | Layout and rhythm | High | 96 px side margins; 8 px spacing grid; aligned edges; content vertically centred in the body area | Content hugging the top with an empty lower half; uneven gaps |
| 6 | Type and colour | Medium | The type scale below; weight for hierarchy; tabular figures for numbers | Five sizes on one slide; all bold; light weights on dark backgrounds |
| 7 | Motion | Medium | Movement shows cause and effect; 1 to 2 moving things at a time; reduced-motion honoured | Motion as decoration; everything animating at once; one duration for everything |
| 8 | Data display | Medium | Chart type fits the question; direct labels; conclusion written beside the chart; at most 4 series | Legends far from the data; pie charts over 5 slices; unlabeled axes |

## 2. Tokens

Defined in both engines (`modelhub-slides/engine/slides.css` and `modelhub-film-deck/kit/deck.css`) under the same names. Use the variable, never the hex. The full scale is in `assets/design-system/tokens.css`.

| Role | Token | Value |
|---|---|---|
| Accent, calls to action | `--red` | `#eb1b0a` |
| Accent hover or dark | `--red6` | `#c01a0c` |
| Accent on dark backgrounds | `--d-accent` | `#f97066` |
| Text on light, dark surfaces | `--navy` | `#131a28` |
| Secondary dark | `--navy8`, `--navy6` | `#202b3e`, `#3a4e73` |
| Body text on light | `--g600` to `--g900` | `#475467` to `#101828` |
| Borders, tracks | `--g200`, `--g300` | `#eaecf0`, `#d0d5dd` |
| Muted text | `--g500` (light), `--d-muted` (dark) | `#667085`, `#98a2b3` |
| Body text on dark | `--d-soft` | `#d3dcee` |
| Ready / partial / not available | `--ok`, `--wa`, `--er` with their `50` tints | `#039855`, `#B54708`, `#D92D20` |
| Data series | `--s1` to `--s4` | blue `#3D6FC4`, red, amber `#F79009`, gray |
| Elevation | `--e3`, `--e4` | soft shadows for cards and windows |
| Fonts | `--sans`, `--mono` | Plus Jakarta Sans, JetBrains Mono |

Contrast ratios (WCAG formula, computed from the token values): navy on white 17.4; `--g600` on white 7.7;
`--g500` on white 5.0; white on the dark background 17.0; `--d-soft` on dark 12.3; `--d-muted` on dark 6.6;
`--d-accent` on dark 6.1; white on `--red` 4.5; `--red` on white 4.5. Two pairs fail and are not used for text:
`--g400` on white (2.6) and brand `--red` on dark (3.8, which is why dark slides use `--d-accent`).

## 3. Type scale (px on the 1920 stage)

Two scales are in use, and the design set decides which:

- **Stage scale** (the table below): video-style sets 9 to 11, where one idea fills the slide.
- **Reading scale:** slide sets 1 to 7. These decks are dense and are read as much as presented. Measured from
  the delivered decks: headline 48 to 58, lead 22 to 25, card title 21 to 34, body text 16 to 21, chips and
  small caps labels 13 to 15, footer 14 to 15.5. The floor is 13 px, and only for labels; running text stays at
  16 px or more. Each theme file in `modelhub-slides/themes/` carries its own sizes.

| Use | Size / weight | Notes |
|---|---|---|
| Closing statement | 104 / 800 | Two lines, second in red |
| Cover headline | 84 / 800 | |
| KPI number | 92 / 800 | Tabular figures; unit in a smaller size beside it |
| Slide headline (`h2`) | 54 / 800 | Letter-spacing −0.028em; up to two lines |
| Card title | 36 / 800 | |
| Lead paragraph | 30 / 500 | One or two lines under a headline or at the end |
| Body in cards | 25 / 500 | Line height 1.45 |
| Labels, chips | 17 to 24 / 600 | |
| Kicker | 16 / 700 caps | Letter-spacing 0.14em |
| Footnote, source | 15 / 500 | Never below 14 |
| Code, prompts, typed text | `--mono` 24 to 32 | Only for things a person types or a machine prints |

One typeface (Plus Jakarta Sans) with weight carrying hierarchy: 800 for headlines and numbers, 600 to 700 for
labels, 500 for text. No italics; emphasis is red or bold. The same font as the product film, so decks and
videos look like one family.

## 4. Layout

```
 96 px                                                    96 px
 ┌───────────────────────────────────────────────────────────┐
 │ logo (top 44, height 36)                        3 / 11    │
 │ KICKER                                                    │  headline block: top 108
 │ Headline in one or two lines, key phrase in red.          │
 │                                                           │
 │   body area: top 268 to bottom 72, content centred        │
 │                                                           │
 │ Source: ...                                     ModelHub  │  footer: bottom 22
 └───────────────────────────────────────────────────────────┘
```

- The logo, page number, headline and footer never move between slides. The eye learns the frame once.
- Fill the body area. Centre content vertically (`class="vc"`); a slide whose content sits in the top third looks unfinished.
- Columns: 2, 3 or 4 equal columns with 24 px gaps. Dashboards use a wide chart column and a 520 to 600 px insight column.
- Cards: 18 px radius, 36 px padding, 1 px border, soft shadow. No coloured stripe on one edge; set a card apart with a tint, an icon or a number.
- Spacing steps: 8, 12, 16, 24, 32, 40, 48. Between blocks use 24 to 40.
- Keep a 40 px clear zone above the footer.
- At most six objects of the same kind in a row or grid. More than that becomes a list of chips or a second slide.

## 5. Components

The table shows the film-deck markup (`data-in` steps). The slides engine has the same components with `rv` instead of steps, plus tables, status chips, comparisons, roadmaps and covers: see `modelhub-slides/references/components.md`.

| Component | Markup | Use |
|---|---|---|
| Kicker | `<div class="kick"><i>2</i>See</div>` | Section name; the numbered dot is optional |
| Headline swap | `<div class="swap"><h2 data-out="6">…</h2><h2 data-in="6">…</h2></div>` | Tension turning into resolution on one slide |
| Lead | `<p class="lead">` | One summary line |
| Card | `<div class="card"><div class="ic">{{icon:users}}</div><h3>…</h3><p>…</p></div>` | A point with support; `.n` gives a numbered dot |
| KPI | `<div class="kpi"><b><span class="cnt" data-to="42">0</span></b><span>label</span></div>` | A number to remember; `.hot` makes it red |
| Bars | `<div class="bar"><span>Label</span><div class="track"><i data-w="64"></i></div><b>64%</b></div>` | Ranking and share; `.hot` marks the one to notice |
| Insight | `<div class="ins"><b>Conclusion.</b><p>Evidence.</p></div>` | The reading of a chart, beside it |
| Chips, tags | `.chip`, `.tag.ok / .am / .bad / .wt` | Names; status with its word |
| Window | `<div class="win"><div class="top">Title</div>…</div>` | A product screen or simulation |
| Call to action | `<div class="callout"><b>…</b><span>…</span></div>` | One per deck |
| Closing | `<div class="close" data-in="N">` | Last step of the last slide |

New components go in the deck's own `deck.css`, built from the tokens, with class names that do not collide with the kit's.

## 6. Light and dark

- A dark slide is `class="slide dark"`. Components restyle themselves; do not hand-colour text.
- Use the dark logo (`mh_logo_dark.png`) on dark and the colour logo on light. Never recolour a logo.
- On dark, cards are translucent white at 5% with a 12% border; shadows are dropped.
- Red on dark is `--d-accent` (lighter), because brand red on navy fails contrast for text.
- Do not put a white card full of body text on a dark slide unless it is a product screen (`.win`).

## 7. Charts and data

- Pick by question: change over time is a line or columns; ranking is horizontal bars; share of a whole is one
  stacked bar (a donut only for 2 to 4 parts); a single figure is a KPI, not a chart.
- Label directly on or beside the mark. No separate legend when direct labels fit.
- Highlight one thing in red; everything else is blue or gray.
- Write the conclusion beside the chart as insight cards. The audience should not have to work it out.
- Bars grow and numbers count up as they appear, once. No looping on data.
- Show the period and the source in the footer.
- Numbers use tabular figures and thousands separators (`data-sep` on a count-up).

## 8. Icons, logos, images

- Icons are inline SVG line icons from `assets/icons/ui` (32 px grid, 1.7 stroke, round caps), inserted with
  `{{icon:name}}`. One style only. Never emoji.
- Model icons (`assets/icons/models`) sit inside white chips so they stay legible on any background.
- Product screens are rebuilt in HTML or shown as real screenshots inside `.win`; never a blurry capture.
- 3D is rendered live from the kit (`modelhub-film-deck/references/animation.md`), never pasted in as video frames or stills from a film.
- Photos are rare. If one is used, it fills a rounded frame and never sits behind text.

## 9. Pre-delivery design check

- [ ] Each slide has one focal point and at most one red accent group.
- [ ] Headline fits in two lines and reads as a sentence.
- [ ] Body content fills and is centred in the body area; no empty lower half.
- [ ] Logo, page number, headline, footer are in the same place on every slide.
- [ ] Text sizes follow the set's scale; nothing under 13 px, running text at least 16 px on reading decks.
- [ ] No raw hex colours, no second font, no emoji, no coloured edge stripes.
- [ ] Every status colour has its word. Every number has a source.
- [ ] Dark slides use the dark logo and the on-dark tokens.
- [ ] Charts are labelled directly and have their conclusion beside them.
- [ ] The same figure is identical everywhere it appears.
