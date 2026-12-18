# Assets

Shared brand assets live in this skill's `assets/` and are used by both builders (`modelhub-slides` and
`modelhub-film-deck`). They are inlined at build time, so decks stay one offline file.
Reference them as `{{asset:<path below>}}` or `{{icon:<name>}}`. The 3D kit and sound effects belong to
`modelhub-film-deck/assets/` only.

## Logos (`assets/logos/`)

| File | Use on | Notes |
|---|---|---|
| `mh_logo.png` | Light backgrounds, the cover | ModelHub mark and wordmark, colour |
| `mh_logo_dark.png` | Dark backgrounds, the closing | White wordmark; the official dark version |
| `mh_mark.png`, `mh_mark_dark.png` | Small spaces, hub nodes | Mark only |
| `command-center-logo.svg`, `command-center-mark.svg` | Slides about the AI Command Center | |
| `telkom.svg` | Light backgrounds | Telkom Indonesia, colour |
| `telkom-white.png` | Dark backgrounds, top right | White, tagline cropped off because it is unreadable at header size |
| `ai-coe-white.png` | Dark backgrounds, top right | Telkom AI Center of Excellence, white |

Rules:
- Use the version made for the background. Never recolour, stretch, outline or add effects to a logo.
- No dark-background version available? Place the colour logo on a white rounded plate rather than recolouring it.
- ModelHub logo top left at 36 px high on slides, 64 px on the cover. Partner logos top right, separated by a thin rule.
- Add any other organisation's logo only when the user supplies or names it, and read the file before using it.
- Logos are trademarks of their owners. They are included so ModelHub presentations can be built; they are not covered by the repository's code licence. Do not use them to suggest endorsement.

## Fonts (`assets/fonts/`)

| Family | Weights | CSS name | Use |
|---|---|---|---|
| Plus Jakarta Sans | 400, 500, 600, 700, 800 | `PJS` (`var(--sans)`) | Everything |
| JetBrains Mono | 400, 500, 600 | `JBM` (`var(--mono)`) | Prompts, code, typed text |

Both are under the SIL Open Font License; the licence files sit beside the fonts. Latin subset, WOFF2.
Do not add another typeface.

## Model icons (`assets/icons/models/`)

`qwen.svg`, `gemma.svg`, `deepseek.svg`, `gpt.svg`, `claude.svg` (from Lobe Icons, MIT).
Always inside a white chip: `<span class="chip"><img src="{{asset:icons/models/qwen.svg}}" alt="">Qwen</span>`.
`gpt` and `claude` are single-colour and invisible on dark without the chip.
Group them as the product does: Sovereign (Indonesia-hosted): Qwen, Gemma, DeepSeek. Global: GPT, Claude.

## UI icons (`assets/icons/ui/`)

Line icons on a 32 px grid, 1.7 stroke, round caps; they take the colour of the surrounding text.

`server` (sovereignty, infrastructure), `shield-check` (governance, guardrails), `eye-chart` (observability),
`monitor-chart` (Command Center), `globe` (global models), `cube` (your own model), `key` (access, API keys),
`users` (teams, adoption), `wallet` (budget, spend), `lock` (protection), `alert` (risk), `arrow-up-right` (links).

Need another? Draw it in the same style (32 px viewBox, `fill="none" stroke="currentColor" stroke-width="1.7"`,
round caps and joins) and add it to this folder. Do not mix in filled icons or emoji.

## 3D kit (`modelhub-film-deck/assets/3d/`)

| File | What |
|---|---|
| `mh-kit.js` | Bundle of three.js r187 and the ModelHub product film's scene kit. Inlined when `"use3d": true`; exposes `window.MH` |
| `kit.ts` | The kit's source, for reading function signatures |
| `mh-kit.entry.ts` | The bundle's entry file, for rebuilding with esbuild from the film's source project |

Builders and rules are in `modelhub-film-deck/references/animation.md`, section 5.

## Sound effects (`modelhub-film-deck/assets/sfx/`)

`entry`, `data-pop` (`pop`), `keyboard`, `success`, `guardrail-check` (`guard`), `reveal`, `monitor`, `closing`:
short MP3s generated with ElevenLabs sound effects for the ModelHub product film. Off by default. Use only for a live, self-playing pitch where the room
has sound; never in a shared deck, and they are not recorded into video.

## Design tokens (`assets/design-system/tokens.css`)

The ModelHub design system's full token file (Legion scale: colours, type, spacing, radius, elevation, motion).
`kit/deck.css` carries the subset decks use, under short names. Look here when you need a step that the kit does
not name, and add it to your `deck.css` as a variable rather than a raw value.

## Templates and examples

| Path | What |
|---|---|
| `modelhub-slides/templates/` | Six working slide decks, one per design set: report, briefing, customer, onepager-dark, poster-light, guide |
| `modelhub-film-deck/templates/starter-deck/` | Working four-slide animated deck with every standard move |
| `modelhub-film-deck/templates/video-slide/` | One-slide looping video poster |
| `examples/gallery/` | One picture of each design set, and `design-sets.jpg` with all nine |
| `modelhub-film-deck/examples/benchmarks/` | A full pitch as 5 slides and as 11 clicks, and a video slide, with sample data |
