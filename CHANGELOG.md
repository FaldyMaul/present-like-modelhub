# Changelog

## 1.3.0
- New skill `modelhub-copywriting`: routes the wording by reader into three registers (Plain for directors,
  management and customers; Working for internal reports; Technical for internal technical reports), in English
  or Bahasa Indonesia.
- Rules for Indonesian text that keeps common English terms in English, with term lists, grammar, tone and number format.
- A list of the marks of machine writing in both languages, with fixes, and worked before and after examples.
- `check_copy.py`: scans HTML, deck.json, Markdown or text for dashes used as connectors, chat leftovers, stock
  phrases, long sentences, unexplained jargon and stiff translations. `npm run check:copy` runs it on the templates.
- The router now asks for language and register, and no longer assumes English.

## 1.2.0
- Slide design sets rebuilt from the delivered decks of each family, at their real density and sizes:
  external deck, compact report, technical research report, compact deck, internal report, internal research
  report, technical report for internal (sidebar with search). One theme file per family in `modelhub-slides/themes/`.
- Routing now uses eleven design sets and asks who reads it (external, internal leaders, technical) and how much.
- The design standard distinguishes the stage scale (video-style) from the reading scale (slides).

## 1.1.0
- Routing rebuilt around nine design sets on two tracks, from a review of about a hundred delivered decks.
- New skill `modelhub-slides`: plain HTML slides engine (stage and sidebar layouts, guide documents) with six
  design sets and templates: executive report, sidebar briefing, customer deck, dark one-pager, light poster, guide.
- `modelhub-film-deck` split out for video-style decks (cinematic pitch, click-through film deck, looping video slide).
- `modelhub-presentation` is now the router and holds the shared brand standard and assets.
- All examples rebuilt with sample data; MIT licence added.

## 1.0.0
- First version: one presentation skill and a delivery skill.
