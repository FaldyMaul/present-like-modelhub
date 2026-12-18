#!/usr/bin/env python3
"""Build one self-contained HTML file from a slides folder.

usage:  python build_slides.py <deck_dir> [--out FILE] [--check]

<deck_dir> holds:
  deck.json      settings (see templates/*/deck.json)
  slides/*.html  one <section class="slide ..."> per file (layout "stage" or "sidebar"),
                 or one <section> per chapter (layout "guide", a scrolling document)
  deck.css       optional: styles for this deck only
  assets/        optional: this deck's own images (they win over the shared brand assets)

deck.json:
  title, description, lang ("en"), out, slides [files in order]
  layout   "stage" (slide fills the window), "sidebar" (contents list and title bar), "guide" (scrolling document)
  subtitle shown under the title in the sidebar or guide header
  theme    "external", "internal", "research", "completion", "compact-dark", "compact-report" (see references/design-sets.md)
  footer   left text for {{foot}}, for example "Weekly review · 10 December · Internal"; footer_right for its right side
  date     text for {{date}}
  notes    true keeps <aside class="notes"> and the Notes panel (default true)

Placeholders: {{asset:logos/mh_logo.png}} -> data: URI; {{icon:shield-check}} -> inline SVG; {{pg}} page number; {{foot}} the footer line;
{{date}} the deck date. Everything is inlined, so the output opens offline from a single file."""
import argparse, base64, json, mimetypes, pathlib, re, sys

ENGINE = pathlib.Path(__file__).resolve().parent
SKILL = ENGINE.parent
SHARED = SKILL.parent / "modelhub-presentation" / "assets"   # shared brand assets: fonts, logos, icons
MIME = {".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}


class BuildError(Exception):
    pass


def data_uri(p):
    return f"data:{MIME.get(p.suffix.lower()) or mimetypes.guess_type(p.name)[0] or 'application/octet-stream'};base64," + base64.b64encode(p.read_bytes()).decode()


def font_css():
    out = []
    for fam, stem, weights in (("PJS", "plus-jakarta-sans", (400, 500, 600, 700, 800)), ("JBM", "jetbrains-mono", (400, 600))):
        for w in weights:
            out.append(f"@font-face{{font-family:'{fam}';font-style:normal;font-weight:{w};font-display:block;src:url({data_uri(SHARED / 'fonts' / f'{stem}-latin-{w}-normal.woff2')}) format('woff2')}}")
    return "\n".join(out)


def expand(text, deck_dir, where, footer="", right="", date=""):
    def asset(m):
        rel = m.group(1).strip()
        for root in (deck_dir / "assets", SKILL / "assets", SHARED):
            if (root / rel).is_file():
                return data_uri(root / rel)
        raise BuildError(f"{where}: asset not found: {rel}")

    def icon(m):
        p = SHARED / "icons" / "ui" / (m.group(1).strip() + ".svg")
        if not p.is_file():
            raise BuildError(f"{where}: unknown icon '{m.group(1)}'. Available: " + ", ".join(sorted(x.stem for x in (SHARED / 'icons' / 'ui').glob('*.svg'))))
        return p.read_text(encoding="utf-8").strip().replace("<svg ", '<svg aria-hidden="true" ', 1)

    text = re.sub(r"\{\{asset:([^}]+)\}\}", asset, text)
    text = re.sub(r"\{\{icon:([^}]+)\}\}", icon, text)
    mark = data_uri(SHARED / "logos" / "mh_mark.png")
    foot = (f'<div class="foot"><div class="foot-l"><img src="{mark}" alt=""><b>ModelHub</b><span>{footer}</span></div>'
            f'<div class="foot-r"><span>{right}</span><span class="pg"></span></div></div>')
    text = text.replace("{{pg}}", '<div class="pg"></div>').replace("{{foot}}", foot).replace("{{date}}", date)
    left = re.search(r"\{\{[^}]*\}\}", text)
    if left:
        raise BuildError(f"{where}: unknown placeholder {left.group(0)}")
    return text


def visible_words(html):
    html = re.sub(r"<aside class=\"notes\">.*?</aside>|<svg.*?</svg>|<style.*?</style>", " ", html, flags=re.S)
    return re.sub(r"<[^>]+>", " ", html).split()


def check_slide(name, html, notes, guide, reading=False):
    if guide:
        if not re.search(r"<section\b", html) or not re.search(r"<h2\b", html):
            raise BuildError(f"{name}: a guide chapter is a <section> that starts with an <h2>")
        return
    m = re.search(r"<section\b[^>]*>", html)
    if not m or not re.search(r'class="[^"]*\bslide\b', m.group(0)):
        raise BuildError(f'{name}: must start with <section class="slide ...">')
    if len(re.findall(r"<section\b", html)) != 1:
        raise BuildError(f"{name}: one <section> per file")
    head = re.search(r"<h[12]\b[^>]*>(.*?)</h[12]>", html, re.S)
    if not head:
        notes.append(f"{name}: no headline (h1 or h2)")
    elif len(re.sub(r"<[^>]+>", " ", head.group(1)).split()) > 16:
        notes.append(f"{name}: headline is over 16 words; say the conclusion more briefly")
    n = len(visible_words(html)); dense = reading or "dense" in m.group(0)
    limit = 480 if dense else 150
    if n > limit:
        notes.append(f"{name}: {n} words on one slide ({'reading deck' if dense else 'presented'} limit {limit}); split it or cut")
    if "—" in " ".join(visible_words(html)):
        notes.append(f"{name}: contains an em dash; use a comma, colon or full stop")
    if "{{foot}}" not in html and "class=\"foot" not in html and not re.search(r"cover|divider|closing|hero|thanks", m.group(0)):
        notes.append(f"{name}: no footer; content slides carry their source or the deck footer")


def build(deck_dir, out=None, check_only=False):
    if not SHARED.is_dir():
        raise BuildError(f"Shared brand assets not found at {SHARED}. Install the whole skills repository, not a single skill folder.")
    deck_dir = pathlib.Path(deck_dir).resolve()
    if not (deck_dir / "deck.json").is_file():
        raise BuildError(f"no deck.json in {deck_dir}")
    cfg = json.loads((deck_dir / "deck.json").read_text(encoding="utf-8"))
    for need in ("title", "slides"):
        if need not in cfg:
            raise BuildError(f'deck.json needs "{need}"')
    layout = cfg.get("layout", "stage")
    if layout not in ("stage", "sidebar", "guide"):
        raise BuildError('layout must be "stage", "sidebar" or "guide"')
    guide, keep_notes, footer = layout == "guide", cfg.get("notes", True), cfg.get("footer", cfg["title"])
    theme = cfg.get("theme", "")
    if theme and not (SKILL / "themes" / f"{theme}.css").is_file():
        raise BuildError(f'unknown theme "{theme}". Available: ' + ", ".join(sorted(p.stem for p in (SKILL / "themes").glob("*.css"))))
    notes, bodies, total = [], [], 0
    for name in cfg["slides"]:
        p = deck_dir / "slides" / name
        if not p.is_file():
            raise BuildError(f"slide file not found: {p}")
        raw = p.read_text(encoding="utf-8")
        check_slide(name, raw, notes, guide, reading=bool(theme))
        html = expand(raw, deck_dir, name, footer, cfg.get("footer_right", ""), cfg.get("date", ""))
        if not keep_notes:
            html = re.sub(r'<aside class="notes">.*?</aside>', "", html, flags=re.S)
        total += len(visible_words(html)); bodies.append(html)
    print(f"{cfg['title']}: {len(bodies)} {'chapters' if guide else 'slides'}, layout {layout}, {total} words on screen")
    for n in notes:
        print("  note:", n)
    if check_only:
        return None

    css = font_css() + "\n" + (ENGINE / ("guide.css" if guide else "slides.css")).read_text(encoding="utf-8")
    if theme:
        css += "\n/* ---- theme: " + theme + " ---- */\n" + expand((SKILL / "themes" / f"{theme}.css").read_text(encoding="utf-8"), deck_dir, "theme")
    if (deck_dir / "deck.css").is_file():
        css += "\n/* ---- this deck ---- */\n" + expand((deck_dir / "deck.css").read_text(encoding="utf-8"), deck_dir, "deck.css")
    logo = data_uri(SHARED / "logos" / "mh_mark.png")
    sub = cfg.get("subtitle", "")
    head = f"""<!doctype html>
<html lang="{cfg.get('lang', 'en')}" data-theme="{theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{cfg['title']}</title>
<meta name="description" content="{cfg.get('description', '')}">
<style>
{css}
</style></head>
"""
    if guide:
        body = f"""<body>
<nav id="toc"><header><img src="{logo}" alt=""><div><b>{cfg['title']}</b><span>{sub}</span></div></header><ol></ol></nav>
<main id="doc">
{''.join(bodies)}
</main>
<script>
{(ENGINE / 'guide.js').read_text(encoding='utf-8')}
</script>
</body></html>
"""
    else:
        side = layout == "sidebar"
        chrome = ""
        if side:
            chrome = (f'<nav id="toc" aria-label="Contents"><header><img src="{logo}" alt=""><div><b>{cfg["title"]}</b><span>{sub}</span></div></header>'
                      f'<label class="find"><input type="search" placeholder="Search slides" aria-label="Search slides"></label><ol></ol></nav>'
                      f'<div id="top"><button id="bSide" title="Contents (S)">Contents</button><span>{cfg["title"]}</span><span class="sp"></span>'
                      + ('<button id="bNotes" title="Notes (N)">Notes</button>' if keep_notes else "")
                      + '<button id="bPdf" title="Save as PDF">Save PDF</button><button id="bFs" title="Fullscreen (F)">Present</button>'
                      '<button id="bPrev" title="Previous (←)">‹</button><span class="ix" id="ix"></span><button id="bNext" title="Next (→)">›</button></div>')
        else:
            chrome = ('<div id="ctl"><button id="bPrev" title="Previous (←)">‹ Prev</button><span class="ix" id="ix"></span><button id="bNext" title="Next (→)">Next ›</button>'
                      + ('<button id="bNotes" title="Notes (N)">Notes</button>' if keep_notes else "")
                      + '<button id="bFs" title="Fullscreen (F)">Fullscreen</button><button id="bPdf" title="Save as PDF">Save PDF</button></div>')
        body = f"""<body class="{'has-side' if side else ''}">
<div id="bar"></div>
<div id="stage">
{''.join(bodies)}
</div>
{chrome}
{'<div id="notes"><div></div></div>' if keep_notes else ''}
<script>window.SLIDES_CONFIG={json.dumps({'layout': layout})};</script>
<script>
{(ENGINE / 'slides.js').read_text(encoding='utf-8')}
</script>
</body></html>
"""
    out = pathlib.Path(out) if out else deck_dir / cfg.get("out", deck_dir.name + ".html")
    if not out.is_absolute():
        out = deck_dir / out
    out.write_text(head + body, encoding="utf-8")
    print(f"wrote {out} ({out.stat().st_size // 1024} KB)")
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Build self-contained ModelHub slides or a guide.")
    ap.add_argument("deck_dir"); ap.add_argument("--out"); ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    try:
        build(a.deck_dir, a.out, a.check)
    except BuildError as e:
        print("BUILD FAILED:", e, file=sys.stderr); sys.exit(1)
