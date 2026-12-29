# ModelHub presentation skills

Agent skills for building ModelHub and AI Playground presentations: a router that works out what kind of
presentation is needed, two builders (plain HTML slides, and video-style animated decks), a copywriting skill
that writes for the reader in English or Bahasa Indonesia, and a delivery skill for video and PowerPoint. Every output is one self-contained HTML file on a fixed 16:9 stage that opens offline.

![The eleven design sets](skills/modelhub-presentation/examples/gallery/design-sets.jpg)

## Skills

| Skill | Use it to |
|---|---|
| [`modelhub-presentation`](skills/modelhub-presentation/SKILL.md) | **Start here.** Route the request (audience, kind of deck, design set), and read the shared standard: copywriting, design, assets, lessons learned |
| [`modelhub-slides`](skills/modelhub-slides/SKILL.md) | Build HTML reading decks: external decks, compact reports, technical research reports, compact decks, internal reports, internal research reports, technical completion reports, guides |
| [`modelhub-film-deck`](skills/modelhub-film-deck/SKILL.md) | Build video-style decks: self-playing animated slides with timed steps and optional live 3D, click-through film decks, looping video slides |
| [`modelhub-copywriting`](skills/modelhub-copywriting/SKILL.md) | Write the words so the reader gets it on the first read: plain language for directors and customers, team language for internal reports, exact language for technical reports; Indonesian that keeps common English terms in English; no marks of machine writing. Includes a copy checker |
| [`modelhub-deck-delivery`](skills/modelhub-deck-delivery/SKILL.md) | Time a video-style deck to a speech, render one MP4 per slide, build a PowerPoint, render a looping video around a film |

## The eleven design sets

| # | Set | Track | For |
|---|---|---|---|
| 1 | External deck | slides | Introducing ModelHub to customers and partners |
| 2 | Compact report | slides | A one or two page update for a leadership pack |
| 3 | Technical research report | slides | Comparing options with benchmarks and sources |
| 4 | Compact deck | slides | One or two dense dark slides that carry a whole argument |
| 5 | Internal report | slides | A detailed weekly or monthly review |
| 6 | Internal research report | slides | An internal analysis that ends in a recommendation |
| 7 | Technical report for internal | slides, sidebar | A completion report or engineering briefing |
| 8 | Guide | scrolling | How-to and onboarding documents |
| 9 | Cinematic pitch | video-style | A 3 to 5 minute talk with self-playing slides |
| 10 | Click-through film deck | video-style | That pitch shared as a link, one idea per click |
| 11 | Looping video slide | video-style | One slide around a product film for a screen |

Each slide set has its own theme and a working template rebuilt from a family of delivered decks, with sample data.

## Install

**Claude Code (plugin):**
```
/plugin marketplace add <git URL or local path of this repo>
/plugin install modelhub-presentations@modelhub-skills
```

**Plain skills:** copy all five folders under `skills/` into `~/.claude/skills/` (or a project's
`.claude/skills/`). Keep them together: the builders load fonts, logos and icons from `modelhub-presentation/assets`.

**Other agents:** the skills follow the open Agent Skills format (a folder with `SKILL.md`, `references/`,
`scripts/`, `assets/`). Point the agent at `skills/modelhub-presentation/SKILL.md` and give it the `skills/` folder.

## Requirements

- Python 3.10+ (the builders use only the standard library). For PowerPoint and seam checks: `pip install -r requirements.txt`
- Node 18+ and `npm install` in this folder (puppeteer-core, ffmpeg-static) for QA and video rendering
- Chrome, Chromium or Edge (set `CHROME_PATH` if it is somewhere unusual)

## Try it

```bash
npm install
npm run build:templates     # builds the eight slide templates and the animated starter deck
npm run check:slides        # QA on every slide template; screenshots in qa-out/
npm run check:starter       # QA on the animated starter deck
npm run check:copy          # wording check on every built slide template
```

Open any built file under `skills/modelhub-slides/templates/*/` or
`skills/modelhub-film-deck/templates/starter-deck/` in a browser. Then ask your agent, for example:

> Make this week's internal review for my director: platform status, usage, and the decisions we need.

> Build a five-slide pitch about guardrails for our leaders. I have four minutes and will speak in Indonesian.

> Tulis ulang slide ini untuk direksi. Bahasanya yang gampang dipahami, jangan terlalu teknis.

## Layout

```
skills/
  modelhub-presentation/     router + shared standard
    references/              routing, copywriting, design-standard, assets, lessons-learned
    assets/                  fonts, logos, icons, design-system tokens
    examples/gallery/        one picture of each design set
  modelhub-slides/           plain HTML slides
    engine/                  slides.js, slides.css, guide.js, guide.css, build_slides.py
    themes/                  external, compact-report, research, compact-dark, internal, completion
    templates/               external, compact-report, research, compact-deck, internal-report, internal-research, completion, guide
    references/              design-sets, components, slides-engine
    scripts/                 check_slides.mjs
  modelhub-film-deck/        video-style decks
    kit/                     deck.js, deck.css, build_deck.py
    templates/               starter-deck, video-slide
    assets/                  3d (three.js with the film scene kit), sfx
    references/              animation, deck-engine, qa-checklist
    scripts/                 check_deck.mjs
    examples/benchmarks/     a full pitch as 5 slides and as 11 clicks, a video slide
  modelhub-copywriting/      the words: register by reader, English and Bahasa Indonesia
    references/              reader-routes, bahasa-indonesia, humanize, examples
    scripts/                 check_copy.py
  modelhub-deck-delivery/    video, PowerPoint, speech timing
    references/              speech-timing, video-rendering
    scripts/                 speech_timing.py, record_slide.mjs, seamcheck.py, make_pptx.py, render_video_slide.mjs
```

## Licence and sample data

Code, templates and documentation are MIT: use, change and share them freely. Logos are trademarks of their
owners, and fonts, icons and three.js keep their own licences; see [NOTICE.md](NOTICE.md).
All figures and names in the templates and examples are sample data.

## Contributing

- Change the standard in `references/`, an engine in `engine/` or `kit/`, and prove it: `npm run build:templates` and the checks must pass.
- A new lesson from real feedback goes into `skills/modelhub-presentation/references/lessons-learned.md` as: what happened, what it cost, the rule.
- A new design set needs a template, a row in `routing.md` and `design-sets.md`, and a picture in the gallery.
- Never commit real usage figures, customer names or screenshots of internal systems. Use sample data and say so.
- Bump `version` in `.claude-plugin/plugin.json` and add a line to `CHANGELOG.md`.
