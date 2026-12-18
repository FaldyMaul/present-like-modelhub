#!/usr/bin/env python3
"""Build one self-contained HTML deck from a deck folder.

usage:  python build_deck.py <deck_dir> [--out FILE] [--check]

<deck_dir> holds:
  deck.json      settings (see templates/starter-deck/deck.json)
  slides/*.html  one <section class="slide" ...> per file, listed in deck.json "slides"
  deck.css       optional: styles for this deck only
  hooks.js       optional: Deck.hook(...) code for this deck only
  assets/        optional: images for this deck; they win over the skill's own assets/

Placeholders inside slides, cover and closing:
  {{asset:logos/mh_logo.png}}   -> data: URI (looked up in <deck_dir>/assets, then the skill's assets)
  {{icon:shield-check}}         -> inline <svg> from assets/icons/ui (inherits the text colour)
  {{pg}}                        -> the page-number block, filled in by the engine

Everything is inlined (fonts, images, engine, optional 3D kit), so the output opens offline from a single file.
The script stops with a clear message when a rule from references/qa-checklist.md is broken.
"""
import argparse, base64, json, mimetypes, pathlib, re, sys

KIT = pathlib.Path(__file__).resolve().parent
SKILL = KIT.parent
ASSETS = SKILL / "assets"                                   # this skill: 3d kit, sound effects
SHARED = SKILL.parent / "modelhub-presentation" / "assets"   # shared brand assets: fonts, logos, icons
if not SHARED.is_dir():
    sys.exit("Shared brand assets not found at " + str(SHARED) + ". Install the whole skills repository, not a single skill folder.")
MIME = {".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
        ".webp": "image/webp", ".mp3": "audio/mpeg", ".gif": "image/gif"}
SFX = {"entry": "entry.mp3", "pop": "data-pop.mp3", "keyboard": "keyboard.mp3", "success": "success.mp3",
       "guard": "guardrail-check.mp3", "reveal": "reveal.mp3", "monitor": "monitor.mp3", "closing": "closing.mp3"}
PJS_WEIGHTS, JBM_WEIGHTS = (400, 500, 600, 700, 800), (400, 600)


class BuildError(Exception):
    pass


def data_uri(path):
    mime = MIME.get(path.suffix.lower()) or mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()


def font_css():
    out = []
    for fam, stem, weights in (("PJS", "plus-jakarta-sans", PJS_WEIGHTS), ("JBM", "jetbrains-mono", JBM_WEIGHTS)):
        for w in weights:
            f = SHARED / "fonts" / f"{stem}-latin-{w}-normal.woff2"
            out.append(f"@font-face{{font-family:'{fam}';font-style:normal;font-weight:{w};font-display:block;src:url({data_uri(f)}) format('woff2')}}")
    return "\n".join(out)


def expand(text, deck_dir, where):
    def asset(m):
        rel = m.group(1).strip()
        for root in (deck_dir / "assets", ASSETS, SHARED):
            p = root / rel
            if p.is_file():
                return data_uri(p)
        raise BuildError(f"{where}: asset not found: {rel} (looked in {deck_dir / 'assets'}, {ASSETS} and {SHARED})")

    def icon(m):
        p = SHARED / "icons" / "ui" / (m.group(1).strip() + ".svg")
        if not p.is_file():
            names = ", ".join(sorted(x.stem for x in (SHARED / "icons" / "ui").glob("*.svg")))
            raise BuildError(f"{where}: unknown icon '{m.group(1)}'. Available: {names}")
        return p.read_text(encoding="utf-8").strip().replace("<svg ", '<svg aria-hidden="true" ', 1)

    text = re.sub(r"\{\{asset:([^}]+)\}\}", asset, text)
    text = re.sub(r"\{\{icon:([^}]+)\}\}", icon, text)
    text = text.replace("{{pg}}", '<div class="pg"><b></b> / <span class="pgn"></span></div>')
    left = re.search(r"\{\{[^}]*\}\}", text)
    if left:
        raise BuildError(f"{where}: unknown placeholder {left.group(0)}")
    return text


def check_slide(name, html, index, problems):
    m = re.search(r"<section\b[^>]*>", html)
    if not m or 'class="' not in m.group(0) or "slide" not in m.group(0):
        raise BuildError(f"{name}: must start with <section class=\"slide ...\" data-key=... data-dur=... data-cues='[...]'>")
    tag = m.group(0)
    key = re.search(r'data-key="([\w-]+)"', tag)
    dur = re.search(r'data-dur="([\d.]+)"', tag)
    cues = re.search(r"data-cues='([^']*)'", tag)
    if not (key and dur and cues):
        raise BuildError(f"{name}: the <section> needs data-key, data-dur and data-cues")
    try:
        cue_list = json.loads(cues.group(1))
    except json.JSONDecodeError as e:
        raise BuildError(f"{name}: data-cues is not valid JSON ({e})")
    d = float(dur.group(1))
    last_t, last_s = -1, 0
    for c in cue_list:
        if not (isinstance(c, list) and len(c) >= 2):
            raise BuildError(f"{name}: each cue is [seconds, step] or [seconds, step, \"sound\"]; got {c}")
        if c[0] <= last_t:
            raise BuildError(f"{name}: cue times must increase; {c[0]} comes after {last_t}")
        if c[1] != last_s + 1:
            raise BuildError(f"{name}: steps must go 1, 2, 3 ... with no gaps; got step {c[1]} after {last_s}")
        if c[0] > d:
            raise BuildError(f"{name}: cue at {c[0]} s is after the slide ends (data-dur={d})")
        if len(c) > 2 and c[2] and c[2] not in SFX:
            raise BuildError(f"{name}: unknown sound '{c[2]}'. Available: {', '.join(SFX)}")
        last_t, last_s = c[0], c[1]
    used = {int(x) for x in re.findall(r'data-(?:in|out)="(\d+)"', html)}
    too_big = sorted(s for s in used if s > last_s)
    if too_big:
        raise BuildError(f"{name}: data-in/data-out use step(s) {too_big} but the cues stop at step {last_s}")
    unused = sorted(set(range(1, last_s + 1)) - used)
    if unused:
        problems.append(f"{name}: step(s) {unused} show or hide nothing through data-in/data-out (fine if hooks.js uses them)")
    if d - last_t < 1.0:
        problems.append(f"{name}: only {d - last_t:.1f} s after the last step; leave at least 1 s so it can be read")
    if "—" in re.sub(r"<[^>]+>", " ", html):
        problems.append(f"{name}: contains an em dash; use a comma, colon or full stop (see references/copywriting.md)")
    return key.group(1), d, cue_list


def build(deck_dir, out=None, check_only=False):
    deck_dir = pathlib.Path(deck_dir).resolve()
    cfg_path = deck_dir / "deck.json"
    if not cfg_path.is_file():
        raise BuildError(f"no deck.json in {deck_dir}")
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    for need in ("title", "slides", "cover"):
        if need not in cfg:
            raise BuildError(f"deck.json needs \"{need}\"")
    problems, bodies, meta = [], [], []
    for i, name in enumerate(cfg["slides"]):
        p = deck_dir / "slides" / name
        if not p.is_file():
            raise BuildError(f"slide file not found: {p}")
        html = expand(p.read_text(encoding="utf-8"), deck_dir, name)
        key, d, cues = check_slide(name, html, i, problems)
        if not cfg.get("notes"):
            html = re.sub(r'<template class="notes">.*?</template>', "", html, flags=re.S)
        bodies.append(html)
        meta.append((name, key, d, cues))
    keys = [m[1] for m in meta]
    if len(set(keys)) != len(keys):
        raise BuildError(f"data-key must be unique per slide; got {keys}")
    segs = cfg.get("segments")
    if segs:
        seen = -1
        for s in segs:
            if not (isinstance(s, list) and len(s) == 3 and 0 <= s[0] < len(meta)):
                raise BuildError(f"segments: each entry is [slide index from 0, first step, last step]; got {s}")
            if s[0] < seen:
                raise BuildError("segments must follow the slide order")
            seen = s[0]
        if sorted({s[0] for s in segs}) != list(range(len(meta))):
            raise BuildError("segments must cover every slide")

    # timing report
    print(f"{cfg['title']}")
    total = 0
    for name, key, d, cues in meta:
        gaps = [round(cues[k + 1][0] - cues[k][0], 1) for k in range(len(cues) - 1)]
        total += d
        print(f"  {name:24} key={key:10} {d:5.1f} s  {len(cues):2d} steps  shortest gap {min(gaps) if gaps else 0:.1f} s")
    viewer = (len(segs) if segs else len(meta)) + 1
    print(f"  total animation {total:.0f} s ({total / 60:.1f} min), {viewer} click-through slides including the cover")
    for p in problems:
        print("  note:", p)
    if check_only:
        return None

    cover = cfg["cover"]
    cover_html = f'<img src="{{{{asset:{cover.get("logo", "logos/mh_logo.png")}}}}}" alt="ModelHub"><h1>{cover["title"]}' + (f'<em>{cover["accent"]}</em>' if cover.get("accent") else "") + "</h1>" + (f'<div class="sub">{cover["sub"]}</div>' if cover.get("sub") else "")
    cover_html = expand(cover_html, deck_dir, "cover")
    css = font_css() + "\n" + (KIT / "deck.css").read_text(encoding="utf-8")
    if (deck_dir / "deck.css").is_file():
        css += "\n/* ---- this deck ---- */\n" + expand((deck_dir / "deck.css").read_text(encoding="utf-8"), deck_dir, "deck.css")
    scripts = []
    if cfg.get("sound"):
        sfx = "{" + ",".join(f'"{k}":"{data_uri(ASSETS / "sfx" / v)}"' for k, v in SFX.items()) + "}"
        scripts.append(f"<script>window.__SFX={sfx};</script>")
    if cfg.get("use3d"):
        kit3d = (ASSETS / "3d" / "mh-kit.js").read_text(encoding="utf-8")
        if "</script" in kit3d.lower():
            raise BuildError("3D kit contains </script")
        scripts.append(f"<script>{kit3d}</script>")
    engine_cfg = {"sound": bool(cfg.get("sound")), "notes": bool(cfg.get("notes"))}
    if segs:
        engine_cfg["segments"] = segs
    scripts.append(f"<script>window.DECK_CONFIG={json.dumps(engine_cfg, separators=(',', ':'))};</script>")
    scripts.append("<script>\n" + (KIT / "deck.js").read_text(encoding="utf-8") + "\n</script>")
    if (deck_dir / "hooks.js").is_file():
        scripts.append("<script>\n" + (deck_dir / "hooks.js").read_text(encoding="utf-8") + "\n</script>")
    buttons = ['<button id="bPrev" title="Previous (←)">‹ Prev</button>', '<button id="bPlay" title="Pause or play (Space)">Pause</button>',
               '<span class="ix" id="ix"></span>', '<button id="bNext" title="Next slide (→ or click)">Next ›</button>',
               '<button id="bReplay" title="Replay this slide (R)">Replay</button>']
    if cfg.get("sound"):
        buttons.append('<button id="bMute" title="Sound (M)">Sound on</button>')
    if cfg.get("notes"):
        buttons.append('<button id="bNotes" title="Speaker notes (N)">Notes</button>')
    buttons += ['<button id="bFs" title="Fullscreen (F)">Fullscreen</button>', '<button id="bPdf" title="Save as PDF">Save PDF</button>']
    desc = cfg.get("description", "")
    html = f"""<!doctype html>
<html lang="{cfg.get('lang', 'en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1">
<title>{cfg['title']}</title>
<meta name="description" content="{desc}">
<style>
{css}
</style></head>
<body>
<div id="stage">
<div id="bar"></div>
{''.join(bodies)}
<div id="start">{cover_html}</div>
{'<div id="notes"></div>' if cfg.get('notes') else ''}
<div id="scrub"></div>
</div>
<div id="ctl">{''.join(buttons)}</div>
{chr(10).join(scripts)}
</body></html>
"""
    out = pathlib.Path(out) if out else deck_dir / cfg.get("out", deck_dir.name + ".html")
    if not out.is_absolute():
        out = deck_dir / out
    out.write_text(html, encoding="utf-8")
    print(f"wrote {out} ({out.stat().st_size // 1024} KB)")
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Build a self-contained ModelHub deck.")
    ap.add_argument("deck_dir")
    ap.add_argument("--out")
    ap.add_argument("--check", action="store_true", help="validate and print the timing table without writing the HTML")
    a = ap.parse_args()
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    try:
        build(a.deck_dir, a.out, a.check)
    except BuildError as e:
        print("BUILD FAILED:", e, file=sys.stderr)
        sys.exit(1)
