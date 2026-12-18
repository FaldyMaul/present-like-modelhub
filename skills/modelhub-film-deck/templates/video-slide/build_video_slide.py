#!/usr/bin/env python3
"""Build the one-slide looping video poster (a ModelHub slide wrapped around a product film).
usage: python build_video_slide.py --film <path to film.mp4, relative to the output file> [--out video-slide.html]

Edit slide.template.html for copy and layout. Rules that keep it renderable (see references/animation.md):
every CSS animation lasts var(--L) or var(--L) divided by a whole number, nothing overlaps the video box,
and the video box sits on whole pixels with a 16:9 size."""
import argparse, base64, pathlib

HERE = pathlib.Path(__file__).resolve().parent
A = HERE.parent.parent.parent / "modelhub-presentation" / "assets"   # shared brand assets
MAP = {"COE": "logos/ai-coe-white.png", "TELKOM": "logos/telkom-white.png", "MARK": "logos/mh_mark_dark.png", "LOGO": "logos/mh_logo_dark.png",
       "QWEN": "icons/models/qwen.svg", "GEMMA": "icons/models/gemma.svg", "DEEPSEEK": "icons/models/deepseek.svg", "GPT": "icons/models/gpt.svg", "CLAUDE": "icons/models/claude.svg"}


def uri(rel):
    p = A / rel
    return f"data:{'image/svg+xml' if p.suffix == '.svg' else 'image/png'};base64," + base64.b64encode(p.read_bytes()).decode()


ap = argparse.ArgumentParser(); ap.add_argument("--film", required=True); ap.add_argument("--out", default="video-slide.html")
a = ap.parse_args()
s = (HERE / "slide.template.html").read_text(encoding="utf-8")
fonts = "\n".join("@font-face{font-family:PJS;font-weight:%d;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}"
                  % (w, base64.b64encode((A / "fonts" / f"plus-jakarta-sans-latin-{w}-normal.woff2").read_bytes()).decode()) for w in (400, 500, 700, 800))
subs = {"FONTS": fonts, "VIDEO": a.film.replace("\\", "/"), **{k: uri(v) for k, v in MAP.items()}}
for k, v in subs.items():
    s = s.replace("{{%s}}" % k, v)
assert "{{" not in s, "unknown placeholder left in the template"
out = pathlib.Path(a.out); out.write_text(s, encoding="utf-8")
print("wrote", out, out.stat().st_size // 1024, "KB")
