---
name: modelhub-presentation
description: Start here for any ModelHub or AI Playground presentation, deck, slides, pitch, report, briefing, poster, one-pager or guide. Routes the request before anything is built - who the audience is, which kind of presentation it is, and which of eleven design sets fits (external deck, compact report, technical research report, compact deck, internal report, internal research report, technical report for internal, guide, cinematic pitch, click-through film deck, looping video slide) - then hands over to modelhub-slides for plain HTML slides or modelhub-film-deck for video-style animated decks. Also holds the shared brand standard every deck follows - deck copy rules (the wording itself is handled by modelhub-copywriting), design principles, colour and type tokens, logos, fonts, icons - and the lessons learned from real review feedback.
---

# ModelHub presentation: route first

ModelHub decks are not one style. A weekly report for a director, a customer overview, a research briefing and a
five-minute stage pitch look different, are built differently and take different amounts of work. So the first
job is to route: decide what is being made, show the options, and only then build.

This skill routes and holds the shared standard. Two builder skills do the making, and one skill writes the words:

| Track | Skill | What it makes | Effort |
|---|---|---|---|
| **HTML slides** | `modelhub-slides` | Click-through reading decks: external decks, internal and technical reports, compact one or two pagers, guides | Medium |
| **Video-style** | `modelhub-film-deck` | Self-playing animated slides with timed steps and optional live 3D; click-through film decks; looping video slides | High |
| (words) | `modelhub-copywriting` | The wording of any deck, in English or Bahasa Indonesia: plain language for leaders and customers, team language for internal reports, exact language for technical reports | Every deck |
| (delivery) | `modelhub-deck-delivery` | MP4 per slide, PowerPoint, speech timing, for video-style decks | High, slow renders |

Most requests are HTML slides. Choose video-style only when the deck is a short persuasive talk, a film-like
piece to share, or a looping screen, and the person accepts the extra time.

## Step 1. Read the request, then ask only what is missing

You need seven answers. Take them from the request where it gives them. Ask for the rest in one message, at most
four questions, each with a default the person can accept with "yes".

1. **Audience and the action you want from them** (decide, approve, buy, learn, follow steps).
2. **How it is shown:** presented live, read alone from a link, printed or attached, looping on a screen, inside PowerPoint.
3. **Kind of content:** status and numbers, an argument with evidence, a product introduction, a persuasive story, a single dense summary, instructions.
4. **Length or time limit.**
5. **Design set** (step 2). Offer two or three that fit, not all eleven.
6. **Language:** the language the person asks for. If they do not say, use the language of their request and source material, and say so in the route. English slides with an Indonesian speech script is a common pairing. Indonesian text keeps common English terms in English.
7. **Register:** Plain for directors, management, customers and mixed rooms (the default); Working for regular internal reports; Technical for internal technical reports. `modelhub-copywriting` has the rules.

## Step 2. Pick the design set

Show `examples/gallery/design-sets.jpg` when the person is choosing: it has one picture of each set.

| # | Design set | Track | Use it for | Typical size |
|---|---|---|---|---|
| 1 | **External deck** | slides | Introducing ModelHub to customers and partners | 12 to 16 slides |
| 2 | **Compact report** | slides | A one or two page update for a leadership pack, often printed | 1 to 2 pages |
| 3 | **Technical research report** | slides | Comparing options with benchmarks and sources, ending in selections | 10 to 16 slides |
| 4 | **Compact deck** | slides | One or two dense dark slides: value proposition, market view, before and after | 1 to 2 slides |
| 5 | **Internal report** | slides | A detailed weekly or monthly review for leaders | 10 to 16 slides plus appendix |
| 6 | **Internal research report** | slides | An internal analysis that ends in a recommendation: an opportunity, a bid, a partner | 15 to 25 slides |
| 7 | **Technical report for internal** | slides, sidebar | A completion report or engineering briefing: what was built and how well it works | 10 to 16 slides |
| 8 | **Guide** | scrolling | How-to, onboarding, reference: instructions people follow | A page |
| 9 | **Cinematic pitch** | video-style | A 3 to 5 minute talk with self-playing slides and optional live 3D | 5 animated slides |
| 10 | **Click-through film deck** | video-style | The cinematic pitch shared as a link, one idea per click | 9 to 12 clicks |
| 11 | **Looping video slide** | video-style | One slide around a product film for a screen | 1 slide |

These are reading decks, except set 9: slides are dense and carry their own evidence, because they are sent and
read as often as they are presented. `references/routing.md` has the decision rules, what each set contains and
worked examples.

## Step 3. State the route, then hand over

Say the route back in two or three lines before building, for example:

> Internal report (set 5), about 12 slides plus appendix, for the director's weekly review, presented from a
> laptop then sent as PDF. English, Working register with a Plain summary slide. Parts: platform, progress,
> guardrails, next. I will build it with modelhub-slides.

Then follow the builder skill: `modelhub-slides/SKILL.md` or `modelhub-film-deck/SKILL.md`.
Both builders use the shared standard below; read these before writing any slide.
Write every line with `modelhub-copywriting/SKILL.md`, and run its checker before handing over.

## The shared standard (applies to every set)

| Read | For |
|---|---|
| `../modelhub-copywriting/SKILL.md` | How the words are written: register by reader, Indonesian with English terms, removing the marks of machine writing, the copy checker |
| `references/copywriting.md` | Deck copy: headlines, body text, numbers and sources, approved product lines, what never appears |
| `references/design-standard.md` | Priorities, colour and type tokens, layout, charts, logos and icons |
| `references/assets.md` | Every logo, font and icon, and which goes where |
| `references/lessons-learned.md` | Mistakes from real feedback, each written as a rule. Read before the first build of a session |

## Rules that are not negotiable

- **Version, never overwrite.** Each round of changes is a new file (`-v2`, `-v3`). Never write over a delivered file, including from a build script's default output path.
- **Port hand edits first.** People edit the built HTML by hand. Compare it with your sources before rebuilding and carry their edits in.
- **Add, do not remove.** Keep every visible part unless asked to remove it.
- **No invented facts.** Numbers, names and labels come from the user's data. Sample content is labelled as sample.
- **Only what is ready.** State what is live today; say "can be developed" for the rest, with no promised dates.
- **One stage, 16:9, one offline file.** No CDN links, no external fonts, no layout that depends on the window width.
- **Write for the reader, not the builder.** Plain language unless the reader is technical; no dashes joining clauses, no stock phrases.
- **Say what you verified.** Hand over with a plain list of what was checked and what was not.

## What is in this skill

```
references/   routing, copywriting, design-standard, assets, lessons-learned
assets/       fonts, logos, icons (models and UI), design-system tokens   (shared by both builders)
examples/     gallery/ : one picture of each design set
```

Install the whole repository: the builders load fonts, logos and icons from this skill's `assets/`.
