# Routing: which presentation is this?

The routes below were drawn from a review of about a hundred delivered ModelHub and AI Playground HTML
presentations, and each design set was rebuilt from a specific family of them. Route every request to one set
before building.

## Contents
1. The decision in three questions
2. The eleven design sets
3. What each set contains
4. Audience
5. Options to offer
6. How it will be shown
7. Worked examples

## 1. The decision in three questions

**Q1. Do people follow steps, or read slides?**
Instructions, onboarding, reference → **Guide** (set 8). Stop here.

**Q2. Is motion part of the message?**
A short persuasive talk on stage, a film-like piece, or a looping screen → video-style track (sets 9 to 11).
Everything else → HTML slides (sets 1 to 7). When unsure, choose slides: they take a fraction of the time.

**Q3. Who reads it, and how much do they need?**

| Reader | A full deck | One or two pages |
|---|---|---|
| **External** (customers, partners, the public) | 1 External deck | 4 Compact deck (dark) |
| **Internal leaders** | 5 Internal report (status and progress) or 6 Internal research report (an analysis ending in a recommendation) | 2 Compact report (light, printable) |
| **Technical readers** | 3 Technical research report (comparing options, with sources) or 7 Technical report for internal (what was built and how well it works) | a single slide of the same set |

## 2. The eleven design sets

| # | Set | Track | Theme | Template |
|---|---|---|---|---|
| 1 | **External deck** | slides | `external` | `modelhub-slides/templates/external` |
| 2 | **Compact report** | slides | `compact-report` | `modelhub-slides/templates/compact-report` |
| 3 | **Technical research report** | slides | `research` | `modelhub-slides/templates/research` |
| 4 | **Compact deck** | slides | `compact-dark` | `modelhub-slides/templates/compact-deck` |
| 5 | **Internal report** (detailed, compact) | slides | `internal` | `modelhub-slides/templates/internal-report` |
| 6 | **Internal research report** | slides | `internal` | `modelhub-slides/templates/internal-research` |
| 7 | **Technical report for internal** | slides, sidebar | `completion` | `modelhub-slides/templates/completion` |
| 8 | **Guide** | scrolling document | (guide) | `modelhub-slides/templates/guide` |
| 9 | **Cinematic pitch** | video-style | | `modelhub-film-deck/templates/starter-deck` |
| 10 | **Click-through film deck** | video-style | | `starter-deck` with `segments` |
| 11 | **Looping video slide** | video-style | | `modelhub-film-deck/templates/video-slide` |

Pictures: `examples/gallery/design-sets.jpg` shows all eleven; `set-NN-*.jpg` beside it shows each one larger.

## 3. What each set contains

**1 External deck.** For customers and partners. Navy and red, with green for the sovereign route and blue for the
global route. A dark cover with the gateway drawn beside the promise; light slides with a soft circle top right;
dark slides for the pillars, the dashboard and the close. Rich diagrams, not bullet lists: stat cards with dot
matrices, the governed layer as a picture, pillar cards that end with the question they answer, a product screen
drawn in HTML and marked illustrative, a staircase from trial to rollout. 12 to 16 slides, about 200 words each.
Structure: the situation → why it is a problem → the control layer → three pillars → routing → models → the
journey → the dashboard → controls → value by role → use cases → how to start → closing with one next step.

**2 Compact report.** One or two dense white pages for a leadership pack, often printed. A header with logos and
the month; the finding as the headline with the cause in the lead; three columns (the initiative layer by layer,
the platform as a diagram, the status with a red verdict box); a timeline with events as diamonds and what is
next as open circles; sources at the bottom. About 300 to 450 words a page.

**3 Technical research report.** For technical leaders choosing between options. A white page with a red spine;
a quiet header (section left, `MODELHUB / RESEARCH` right); sentence headlines with no colour; tables with navy
headers, a dot plot beside its table, three boxed conclusions (select, select, reserve), one footnote bar that
states the caveat; `Sources: [1] [3]` and the date on every page; a sources table at the end.
Structure: cover with the three parts → current state → one research slide per capability → the recap table of
every decision with its priority → deployment scenario → sources. 10 to 16 slides.

**4 Compact deck.** One or two dense dark slides that each carry a whole argument: a value proposition, a market
view, a before and after, an ecosystem map. A two-line claim with a coral phrase; three numbered blocks, each
with a small illustration marked as illustrative; the flow that links them; the outcome in a bar; a footnote that
says what each claim depends on. Sent as a link, an image or a PDF.

**5 Internal report.** A weekly or monthly review for leaders: detailed, compact, evidence-heavy. A split cover
with the agenda as linked coloured cards on a navy panel. Slides have an icon and numbered eyebrow, the page
number top right, a headline with a red phrase, and dense content: product cards with status chips, a chart
beside KPI cards, a flow with the results as large figures, a procedure as a steps table, priorities with owners.
A divider opens the appendix. 10 to 16 main slides, 250 to 450 words each, plus appendix.

**6 Internal research report.** The same look as set 5, for an analysis that ends in a recommendation: an
opportunity, a tender, a partner choice. Structure: cover (the question, and who would do what) → summary (what
they want, where we stand, the recommendation in the dark card, then how far we can help and where we stop) →
the requirements as a coverage table with a status chip per provider → the framework (building blocks in groups)
→ ours beside the partner → conditions and next steps → sources.

**7 Technical report for internal.** A completion report or engineering briefing, read alone, with a contents
sidebar and search. Each slide is a white card with a red top line. The first slide is the whole report:
problem → goal → answer, six key results in tiles, and a takeaway bar (`Result: … | Next: …`). Then what was
built, how it works, how it was tested, results, examples, where it goes wrong, privacy and cost, decisions
needed, thank you, and an appendix of proof (real records with secrets replaced). 10 to 16 slides.

**8 Guide.** A scrolling page with a contents list, numbered steps, code, callouts, tables and a checklist.

**9 to 11 Video-style.** See `modelhub-film-deck`: a self-playing stage pitch, the same deck as one idea per
click, and a looping slide around a film.

## 4. Audience

| Audience | Vocabulary | Evidence | Close with |
|---|---|---|---|
| Customers and partners | Their problem in their words | Published figures with sources, a drawn product screen, a clear path | One next step they can take this week |
| Directors and leaders | Plain words, no jargon, no acronym without a gloss | Status in words, a few large numbers with their source | Decisions, each with an owner |
| Tender and bid reviewers | The client's own terms | Coverage tables: ready, partner, not available | The recommendation, first and last |
| Technical leaders | Precise terms are fine | Benchmarks, tables, caveats, numbered sources | Selections with priorities and conditions |
| Engineers and reviewers of work done | Precise terms | Test results with and without, examples, proof records | Decisions needed and open items |
| People following instructions | Imperative, one action per step | A working example | A checklist |
| An audience in a room, a few minutes | A moment they recognise | A demonstration and real numbers | One ask |

## 5. Options to offer

Offer these only when the person has a preference; otherwise use the set's defaults.

| Option | Choices | Default |
|---|---|---|
| Length | A full deck, or one to two pages | By set (section 3) |
| Sidebar | Contents list and search on the left, for decks read alone | On for set 7; off elsewhere |
| Appendix | Supporting slides after a divider | Sets 5, 6, 7 |
| Notes | Speaker notes panel | On for sets 1, 5, 6, 7 |
| Partner logos | None, or logos the person supplies, top right or on the cover | ModelHub only |
| Language | English or Indonesian on screen | English |
| Sound, 3D | Video-style sets only | Sound off; 3D for the closing mark |

Each set fixes its own palette and layout so decks of one kind look like a family. The brand stays constant:
Plus Jakarta Sans, a red accent for the one thing that matters, navy for depth, status as a word with a colour.

## 6. How it will be shown

| Shown how | Best sets | Deliver |
|---|---|---|
| Presented in a meeting, then sent | 1, 5, 6 | The HTML, then Save PDF |
| Read alone from a link | 3, 7, 4, 8, 10 | The HTML |
| Printed or in a leadership pack | 2, 3 | PDF |
| Pasted into a chat as one image | 4, 2 | PDF or a screenshot of the slide |
| On stage, a few minutes | 9 | The HTML, or videos in PowerPoint (`modelhub-deck-delivery`) |
| Looping on a screen | 11 | One MP4 |

## 7. Worked examples

**"Something to send a bank that asked what ModelHub is."** Set 1, External deck, about 12 slides.

**"A one-page update on the sovereign AI work for the leadership pack."** Set 2, Compact report.

**"Compare the open models we could host and recommend which to deploy."** Set 3, Technical research report.

**"One slide that explains our value, to paste into a chat."** Set 4, Compact deck.

**"This week's review for the director: platform, guardrails, security testing."** Set 5, Internal report.

**"Should we bid on this tender, and with whom?"** Set 6, Internal research report.

**"The guardrails work is done; write the completion report."** Set 7, Technical report for internal, sidebar layout.

**"Write up how to connect a tool to the gateway."** Set 8, Guide.

**"A pitch for the directors, four and a half minutes, I will speak in Indonesian."** Set 9, Cinematic pitch.

**"Share that pitch as something people click through."** Set 10. **"A slide for the booth screen with our film."** Set 11.
