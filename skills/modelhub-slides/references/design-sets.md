# The eight slide design sets

Each set was rebuilt from a family of delivered decks: its sizes, colours and components come from those decks.
All share the brand (Plus Jakarta Sans, a red accent, navy for depth, status as a word with a colour). They
differ in reader, density, structure and layout. Pick by who reads it and why.

## Contents
1. External deck
2. Compact report
3. Technical research report
4. Compact deck
5. Internal report
6. Internal research report
7. Technical report for internal
8. Guide
9. Variants and mixing

## 1. External deck  (`templates/external`, theme `external`)

**Reader:** customers and partners meeting the product. **Read how:** presented in a meeting, then left behind.
**Look:** navy `#0d2740` and red `#cf2333`, green for the sovereign route, blue for the global route. Light slides
on `#f5f7fa` with a soft circle top right; dark slides with a faint grid for the cover, the pillars, the
dashboard and the close. Eyebrow with a red dash, headline 54 px, a lead line with the key words in bold, and a
footer with the logo, the tagline, the URL and the page.

| Slide | Pattern | Notes |
|---|---|---|
| Cover | `dark hero` + SVG | The promise, one sentence, three pillar chips; the gateway drawn with people left and routes right |
| Why now | `.stats` + `.gaps` | Four published figures with dot matrices (one in red), then the three gaps they create |
| The control layer | `.layer` | People and apps → the navy ModelHub panel with six tiles → approved routes; a strip and four benefits |
| Three pillars | `dark` + `.pillars` | Icon, large faded number, four checks, and the question each pillar answers |
| Routing | `.routing` | Request → three numbered checks → sovereign and global route cards with example data classes |
| AI Command Center | `dark` + `.mock` | The dashboard drawn in HTML, marked "Illustrative data", beside three questions it answers |
| Start small | `.stairs` | Four stages rising to the right, each with output and charging; what every trial includes |
| Closing | `dark closing` | One next step, three small steps, the URL |

A full deck adds: silos without control, the model catalog, enterprise controls, value by role, use cases,
what you would otherwise assemble yourself. Keep the cover, the control layer, the pillars and the close.

**Rules:** lead with their situation; every market figure names its survey and year; the product screen is drawn
and marked illustrative, never a screenshot of real customer data; name the regulations that apply to the
customer rather than a generic list; one next step at the end.

## 2. Compact report  (`templates/compact-report`, theme `compact-report`)

**Reader:** leaders, in a pack or on paper. **Read how:** alone, once, in two minutes.
**Look:** a white page with a faint dot grid and a navy and red line across the top. Header: logo left, the
report name and month right. Then a red eyebrow, the finding as a 58 px headline with the consequence in red, and
a lead line with the cause in bold.

| Zone | Pattern | Notes |
|---|---|---|
| Left column | `.lyr` rows | The subject layer by layer; the layer the report is about is red |
| Centre column | `.plat` | The platform as a diagram: audiences, the gateway, the two routes with status pills |
| Right column | `.stt` + `.verdict` | Status lines with pills, then a red verdict box: what is ready, what is not, and why |
| Timeline | `.tl` | Past events as dots, key events as red diamonds, what is next as open red circles |
| Footer | `.foot` | Sources, what is an assessment or a target, the page number |

**Rules:** one finding per page; state the cause, not only the status; every figure says whether it is built,
planned or a target; a second page is a second finding (for example, what the leads want), not overflow.

## 3. Technical research report  (`templates/research`, theme `research`)

**Reader:** technical leaders choosing between options. **Read how:** alone, carefully, checking sources.
**Look:** a white page with a red spine on the left; alternate pages on a very light gray. Header row: the section
in small caps left, `MODELHUB / RESEARCH` right. Sentence headlines in navy, no red phrase. Footer on every page:
`Sources: [1] [3]` left, the date and page right.

| Slide | Pattern | Notes |
|---|---|---|
| Cover | `rcover` | Title, kind of document and date, a red rule, one scope sentence, the three parts, the evidence base |
| Current state | two `.tbox` tables | Side by side; a `.fnote` states units and what is still to be reconciled |
| Research (one per topic) | `.chartbox` dot plot + `.tbox` + `.concl` | The finding as the headline; three boxed conclusions labelled select, select, reserve; one footnote |
| Recap | one `.tbox` | Every decision: capability, model, priority tag, status, justification or release condition |
| Sources | `.tbox` | Number, publisher, what it is, date read; the authors' own assessments are listed as such |

**Rules:** every number carries a source number; benchmarks state their settings; do not combine different
metrics into one ranking; say what was excluded and why; a placeholder is called a placeholder.

## 4. Compact deck  (`templates/compact-deck`, theme `compact-dark`)

**Reader:** anyone who needs the argument in one look. **Read how:** a link, an image in a chat, a PDF.
**Look:** dark navy with a red glow bottom right and a faint grid. Logo top left, a small-caps label top right, a
two-line 58 px headline with a coral phrase, a lead line.

| Slide | Pattern | Notes |
|---|---|---|
| Value proposition | `.cards3` of `.dcard` + `.dflow` + `.outcome` | Three numbered blocks, each with a question in quotes and a small illustration; the flow that links them; the outcome |
| Before and after | `.ba` + `.goal` | The buyer's problem, the product panel, the outcome in a light card; the strategic goal as three steps |

Other slides in this set: a market view (three sized markets and a ramp), an ecosystem impact map (four
audiences around the product).

**Rules:** one slide is one argument; illustrations are marked "illustrative" or "no live numbers"; the footnote
says what each claim depends on and what is still proposed; keep it to about 250 words; notes hold the sources.

## 5. Internal report  (`templates/internal-report`, theme `internal`)

**Reader:** leaders in a weekly or monthly review. **Read how:** presented, then kept as the record.
**Look:** white slides, red `#c8102e`. Top row: an icon, a number and the section in red small caps; the page number
right. Headline 48 px with a red phrase, a muted lead line, dense content, and a footer with the deck name, date,
"Internal" and the unit.

| Slide | Pattern | Notes |
|---|---|---|
| Cover | `cover` | Title in two parts (the second red), a summary sentence, three chips; the agenda as four linked cards on a navy grid panel |
| Products | `.prods` | A picture area, name and kind, status chips, one sentence, three bullets, one line for leaders |
| Progress | `.pgrid`: `.cols` + `.kgrid` | Columns chart with the latest month in red; four tiles, each with a status chip and one number |
| How it works | `.chain` + `.bigs` | A flow with the model as the dark centre; four large results, each with what it was compared to |
| Standard way | `.always` + `table.stp` + `.takeaway` | What always holds, then each step: what happens, finished when, based on, status |
| Next | `table.cov` + `.sum3` | Priorities with owner, "done when" and status; then what is safe to say, what depends on others, what is blocked |
| Thanks, then appendix | `thanks`, `divider` | The appendix holds the detail behind each main slide |

**Rules:** status words are exact and consistent across slides; every chart says when the data was read and what
is not yet counted; a slide that needs a decision says who decides; the appendix is numbered separately.

## 6. Internal research report  (`templates/internal-research`, theme `internal`)

**Reader:** leaders deciding on an opportunity, a bid or a partner. **Read how:** presented once, then argued over.
The look is set 5's; the structure is an argument.

| Slide | Pattern | Notes |
|---|---|---|
| Cover | `cover` | The question as the title; on the right, who would do what |
| Summary | `.trio` + `.help` | What they want → where we stand → the recommendation in the dark card; then how far we can help, and in red where we stop |
| Coverage | `table.cov` + `.sum3` | One row per requirement, a status chip per provider, and what the rows add up to |
| Framework | `.blocks` | The parts of a complete solution in groups; the cross-cutting group boxed in red |
| Roles | `.cmp` + `.takeaway` | Ours beside the partner; the condition for going ahead |
| Sources | `.srcs` | Numbered; assessments marked as the authors' own |

A full deck adds the context slides between coverage and roles: what each product does, the market position, the
risks of leading alone, the plan and dates.

**Rules:** the recommendation is on slide 2, not the last slide; bring only what is 100% ready; mark each partner
column as the partner's own view and check the evidence behind every mark; say where you stop.

## 7. Technical report for internal  (`templates/completion`, theme `completion`, layout `sidebar`)

**Reader:** reviewers of finished work, and anyone who opens the link later. **Read how:** alone, jumping by the
contents list. **Look:** a contents sidebar with search, a slim title bar, and each slide as a white card with a red
top line on a dotted background. Eyebrow with an icon (`1 · Subject · completion report`), page top right,
headline 56 px with a red phrase, and a source line at the bottom with the section name on the right.

| Slide | Pattern | Notes |
|---|---|---|
| Summary | `.pga` + `.krs` + `.takeaway` | Problem → goal → answer; six result tiles with a coloured left edge; `Result: … | Next: …` |
| What we built | `.cats` + `.legend` | One coloured column per category: what it stops, its items with their action, how it was tested |
| How it works | `.pipe` + `.facts3` | The pipeline between two fixed ends; three rules that make it trustworthy |
| Results | `.rbox` | Paired bars per category: without and with, and how many tests |
| Decisions and next | `.dec` | Each decision with what follows and its owner |
| Thank you | `thanks` | |
| Appendix: proof | `.proof` | A real record with secrets and personal data replaced by labels |

A full report adds: how it was tested, examples per category, where it goes wrong, privacy, cost, standards met.
Give every slide `data-title` and `data-section` ("Report", "Appendix") for the contents list.

The same layout and theme serve long **engineering briefings** (a rewrite retrospective, a reference deck):
replace the summary tiles with an executive summary and add section dividers.

**Rules:** the first slide is the whole report; every result says what it was compared to; say where it goes
wrong, not only where it works; decisions name an owner; proof slides never show a real key, token or person.

## 8. Guide  (`templates/guide`, layout `guide`)

**Reader:** engineers and users who follow steps. **Read how:** scrolled, searched, returned to.
A contents list built from the headings, a reading column, numbered step cards, code blocks, tables, and four
callouts: tip, warn, stop, done.

Structure: who it is for and what they will have → before you start → numbered steps with a working example →
what each setting does → if it does not work → checklist.

**Rules:** one action per step, written as an instruction; every command can be copied and run; never a real key
(use `$MODELHUB_KEY`); say what a blocked request means and what to do, never how to bypass a control.

## 9. Variants and mixing

- Sets 5 and 6 share the `internal` theme, so a review can include a research section.
- Add `"layout": "sidebar"` to a long deck of any theme that will be read alone; give slides `data-section`.
- A compact report (set 2) or compact deck (set 4) often travels with a full deck as its one-page summary.
- Do not mix themes inside one file. Do not use the sidebar layout for a deck that will be projected.
