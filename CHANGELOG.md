# Changelog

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
