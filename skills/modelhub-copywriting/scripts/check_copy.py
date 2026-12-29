#!/usr/bin/env python3
"""Check the words of a deck, report or script against the ModelHub copywriting rules.

    python check_copy.py FILE [FILE ...] [--register plain|working|technical] [--lang auto|en|id] [--strict]

Reads .html, .json (deck.json), .md and .txt. Reports problems by line.
Errors must be fixed. Warnings are questions: read each one and decide.
Exit code 1 when there are errors (or warnings with --strict), 0 otherwise.
Standard library only.
"""
import argparse
import html
import json
import re
import sys

INLINE = r"(?:em|strong|b|i|u|span|a|code|sup|sub|small|mark|abbr|s|kbd)"
SENT_LIMIT = {"plain": 20, "working": 25, "technical": 30}
HEAD_LIMIT = {"plain": 12, "working": 14, "technical": 16}

# --- patterns -------------------------------------------------------------------------------------------

DASH = [
    ("error", "\u2014", "em dash. Use a full stop, a comma or a colon"),
    ("error", r"\s\u2013\s", "spaced en dash joining clauses. Use a full stop, a comma or a colon"),
    ("error", r"[A-Za-z,]\s--\s?[A-Za-z]", "double hyphen as a dash. Use a full stop, a comma or a colon"),
    ("warn", r"[a-z]{2}\s-\s[a-z]{2}", "spaced hyphen joining clauses. Use a full stop, a comma or a colon"),
]

CHAT = {
    "en": [r"\bI hope this helps\b", r"\blet me know if\b", r"\bgreat question\b", r"\bas an AI\b",
           r"\bas of my (?:last|latest) (?:update|knowledge)\b", r"^\s*(?:sure|certainly|absolutely)[!,.]",
           r"\bhere(?:'s| is) (?:the|a|an|your)\b.{0,40}:\s*$", r"\bfeel free to\b"],
    "id": [r"\bsemoga (?:membantu|bermanfaat)\b", r"\bjangan ragu untuk\b", r"\bpertanyaan yang (?:bagus|menarik)\b",
           r"\bsebagai (?:sebuah )?(?:AI|model bahasa)\b", r"^\s*(?:tentu|baik)[!,]",
           r"\bberikut(?: ini)? adalah\b", r"\bsejauh pengetahuan saya\b"],
}

STOCK = {
    "en": [
        "leverage", "leveraging", "utilize", "utilizing", "seamless", "seamlessly", "robust", "comprehensive",
        "holistic", "cutting-edge", "state-of-the-art", "world-class", "best-in-class", "game-changer",
        "game-changing", "next-level", "unlock", "unlocking", "empower", "empowering", "elevate", "supercharge",
        "revolutionize", "revolutionary", "crucial", "pivotal", "delve", "tapestry", "testament", "landscape",
        "realm", "showcase", "showcasing", "underscore", "underscores", "additionally", "furthermore", "moreover",
        "in order to", "at its core", "in today's", "it is important to note", "it's worth noting",
        "when it comes to", "plays a vital role", "plays a key role", "serves as", "stands as", "boasts",
        "let's dive", "dive into", "the key takeaway", "here's the thing", "needless to say",
    ],
    "id": [
        "merupakan", "guna", "dalam rangka", "sehubungan dengan", "adapun", "di era",
        "seiring dengan", "seiring perkembangan", "di tengah pesatnya", "tidak dapat dipungkiri",
        "tak dapat dipungkiri", "sudah tidak asing lagi", "perlu dicatat", "penting untuk diketahui",
        "penting untuk dicatat", "mari kita bahas", "dengan demikian", "lebih lanjut", "komprehensif",
        "holistik", "mumpuni", "terdepan", "mutakhir", "signifikan", "menghadirkan", "memberdayakan",
        "menjembatani", "melakukan pemantauan", "melakukan peningkatan", "melakukan optimalisasi",
        "memberikan kemudahan", "solusi tepat", "solusi terbaik", "terkait dengan hal tersebut",
    ],
}

CONTRAST = {
    "en": [r"\bnot (?:just|only|merely|simply)\b[^.!?\n]{0,80}\bbut\b",
           r"\b(?:it|this|that)(?:'s| is) not (?:just |only )?(?:about )?[^.!?,\n]{1,40}[,.]\s*(?:it|this|that)(?:'s| is)\b",
           r"\bmore than (?:just )?an?\b"],
    "id": [r"\b(?:bukan|tidak|tak) (?:hanya|sekadar|cuma)\b[^.!?\n]{0,80}\b(?:tetapi|tapi|melainkan|namun)\b",
           r"\blebih dari sekadar\b"],
}

# Formal translations almost nobody says; the English term is what people use (Indonesian text only).
STIFF_ID = {
    "kecerdasan buatan": "AI", "akal imitasi": "AI", "dasbor": "dashboard", "daring": "online",
    "luring": "offline", "surel": "email", "kata sandi": "password", "unduh": "download",
    "mengunduh": "download", "unggah": "upload", "mengunggah": "upload", "peladen": "server",
    "pranala": "link", "galat": "error", "gawai": "perangkat", "kunci api": "API key",
    "gerbang ai": "AI Gateway", "pemangku kepentingan": "stakeholder, or name them",
    "narahubung": "kontak", "pangkalan data": "database", "basis data": "database",
    "komputasi awan": "cloud", "purwarupa": "prototype", "waktu nyata": "real-time, or 'saat itu juga'",
    "tetikus": "mouse", "swafoto": "selfie",
}

SLANG_ID = ["nggak", "enggak", "gak", "banget", "udah", "aja", "nih", "gue", "yuk", "dong", "kok"]

# Terms a director or customer does not use. Plain register only: explain in the same sentence or replace.
JARGON = [
    "PII", "RBAC", "SSO", "SLA", "SLO", "TPS", "RPS", "LLM", "RAG", "NER", "OCR", "p50", "p95", "p99",
    "latency", "throughput", "inference", "endpoint", "payload", "middleware", "rate limit", "failover",
    "fallback", "embedding", "vector", "regex", "false positive", "false negative", "recall", "precision",
    "F1", "quantiz", "fine-tun", "prompt injection", "jailbreak", "redact", "upstream", "downstream",
    "on-prem", "tokeniz", "context window", "orchestrat", "containeriz", "kubernetes", "webhook",
]

EMOJI = re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B50\u2B06\u2705\u274C]")
ARROW = re.compile("[\u2192\u21D2\u279C\u27A1]|(?<![-<])->")

ID_WORDS = set("yang dan di untuk dengan tidak ini itu dari ke pada adalah kami kita akan sudah bisa "
               "juga atau oleh dalam karena jika saat lebih setiap tanpa".split())
EN_WORDS = set("the and of to is for with that this from are was not you your our it on in by as be "
               "has have can will every without".split())

# --- text extraction ------------------------------------------------------------------------------------


def _blank(m):
    """Replace a match with a boundary marker, keeping its line breaks so line numbers stay true."""
    return "\x00" + "\n" * m.group(0).count("\n")


def _drop(m):
    return "\n" * m.group(0).count("\n")


def from_html(src):
    s = re.sub(r"<!--.*?-->", _blank, src, flags=re.S)
    s = re.sub(r"<(script|style|svg|pre|code|template)\b.*?</\1\s*>", _blank, s, flags=re.S | re.I)
    s = re.sub(r"</?" + INLINE + r"\b[^>]*>", _drop, s, flags=re.I)
    s = re.sub(r"<[^>]+>", _blank, s)
    return html.unescape(s)


def from_md(src):
    s = re.sub(r"^---\n.*?\n---\n", _blank, src, count=1, flags=re.S)
    s = re.sub(r"```.*?```", _blank, s, flags=re.S)
    s = re.sub(r"`[^`\n]*`", "\x00", s)
    s = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", s)
    s = re.sub(r"^\s*(?:#{1,6}|>|[-*+]|\d+\.)\s+", "", s, flags=re.M)
    s = s.replace("|", "\x00").replace("**", "").replace("__", "")
    return s


def from_json(src):
    out = []

    def walk(v):
        if isinstance(v, str):
            out.append(from_html(v).replace("\n", " "))
        elif isinstance(v, dict):
            for k, x in v.items():
                if k not in ("theme", "layout", "id", "key", "class", "src", "href"):
                    walk(x)
        elif isinstance(v, list):
            for x in v:
                walk(x)

    walk(json.loads(src))
    return "\n".join(out)


def extract(path):
    with open(path, encoding="utf-8") as f:
        src = f.read()
    low = path.lower()
    if low.endswith((".html", ".htm")):
        return from_html(src)
    if low.endswith(".json"):
        return from_json(src)
    if low.endswith((".md", ".markdown")):
        return from_md(src)
    return src


def detect_lang(text):
    words = re.findall(r"[a-z']+", text.lower())
    i = sum(w in ID_WORDS for w in words)
    e = sum(w in EN_WORDS for w in words)
    return "id" if i > e else "en"

# --- checks ---------------------------------------------------------------------------------------------


def word_re(term):
    t = re.escape(term)
    tail = r"\w*" if term.endswith(("iz", "tun", "at")) and len(term) > 4 else ""
    return re.compile(r"(?<![\w-])" + t + tail + r"(?![\w-])", re.I)


def check(path, register, lang_opt):
    text = extract(path)
    lang = detect_lang(text) if lang_opt == "auto" else lang_opt
    found = []
    seen = set()

    def add(level, line, rule, msg, once_key=None):
        if once_key:
            if once_key in seen:
                return
            seen.add(once_key)
        found.append((line, level, rule, msg))

    line_of = lambda pos: text.count("\n", 0, pos) + 1
    snip = lambda pos: re.sub(r"\s+", " ", text[max(0, pos - 30):pos + 40].replace("\x00", " ")).strip()

    for level, pat, msg in DASH:
        for m in re.finditer(pat, text):
            add(level, line_of(m.start()), "dash", f"{msg}: \"{snip(m.start())}\"")

    for l in (["en", "id"] if lang == "id" else ["en"]):
        for pat in CHAT[l]:
            for m in re.finditer(pat, text, flags=re.I | re.M):
                add("error", line_of(m.start()), "chat", f"chat leftover: \"{snip(m.start())}\"")
    for pat in CONTRAST[lang]:
        for m in re.finditer(pat, text, flags=re.I):
            add("warn", line_of(m.start()), "contrast",
                f"denial then correction. State the point directly, unless this is an approved line: \"{snip(m.start())}\"")
    for term in STOCK[lang]:
        for m in word_re(term).finditer(text):
            add("warn", line_of(m.start()), "stock", f"stock phrase \"{term}\": \"{snip(m.start())}\"")

    if lang == "id":
        for term, use in STIFF_ID.items():
            for m in word_re(term).finditer(text):
                add("warn", line_of(m.start()), "term", f"\"{term}\": people say \"{use}\"")
        for term in SLANG_ID:
            for m in word_re(term).finditer(text):
                add("warn", line_of(m.start()), "tone", f"casual word \"{term}\" in a deck or script")
        for m in re.finditer(r"\bdimana\b|\b(?<!di mana pun )yang mana\b", text, flags=re.I):
            add("warn", line_of(m.start()), "grammar", f"\"{m.group(0)}\" as a connector. Use \"tempat\", or two sentences")
        for m in re.finditer(r"\d,\d{3}(?!\d)", text):
            add("warn", line_of(m.start()), "number",
                f"\"{snip(m.start())}\": Indonesian text uses a full stop for thousands (5.700) and a comma for decimals",
                once_key="numfmt")

    if register == "plain":
        for term in JARGON:
            m = word_re(term).search(text)
            if m:
                add("warn", line_of(m.start()), "jargon",
                    f"\"{m.group(0)}\" in Plain register. Replace it, or explain it in the same sentence", once_key=term)

    for m in EMOJI.finditer(text):
        if m.group(0) in "\u2713\u2714\u2717\u2718":  # status ticks and crosses are allowed
            continue
        add("warn", line_of(m.start()), "emoji", f"emoji in text: \"{snip(m.start())}\"")
    for m in re.finditer(r"[A-Za-z]!(?=\s|$|\x00)", text):
        add("warn", line_of(m.start()), "tone", f"exclamation mark: \"{snip(m.start())}\"")

    limit = SENT_LIMIT[register]
    for seg in re.finditer(r"[^\x00]+", text):
        for s in re.finditer(r"[^.!?\n]+(?:\n(?!\s*\n)[^.!?\n]+)*[.!?]?", seg.group(0)):
            sent = s.group(0)
            words = re.findall(r"[^\W\d_][\w'-]*", sent)
            pos = seg.start() + s.start()
            if len(words) > limit:
                add("warn", line_of(pos), "length",
                    f"sentence of {len(words)} words (limit {limit} for {register}): \"{' '.join(sent.split())[:70]}...\"")
            if len(words) >= 8 and ARROW.search(sent):
                add("warn", line_of(pos + ARROW.search(sent).start()), "arrow",
                    f"arrow inside a sentence. Use words: \"{' '.join(sent.split())[:70]}\"")
            if register == "plain" and ";" in sent and len(words) >= 6:
                add("warn", line_of(pos), "semicolon", f"semicolon. Use two sentences: \"{' '.join(sent.split())[:70]}\"")

    found.sort()
    return lang, found


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("files", nargs="+")
    ap.add_argument("--register", choices=["plain", "working", "technical"], default="plain")
    ap.add_argument("--lang", choices=["auto", "en", "id"], default="auto")
    ap.add_argument("--strict", action="store_true", help="exit 1 on warnings too")
    a = ap.parse_args()
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

    errors = warns = 0
    for path in a.files:
        lang, found = check(path, a.register, a.lang)
        e = sum(1 for f in found if f[1] == "error")
        w = len(found) - e
        errors += e
        warns += w
        print(f"{path}  [{a.register}, {lang}]  {e} error(s), {w} warning(s)")
        for line, level, rule, msg in found:
            print(f"  {line:>5}  {level:<5}  {rule:<9}  {msg}")
    print(f"\n{errors} error(s), {warns} warning(s) in {len(a.files)} file(s).", end=" ")
    print("Fix every error. Read each warning and decide." if errors or warns else "Nothing found.")
    print("This script reads text only. Read the result aloud before handing over.")
    sys.exit(1 if errors or (a.strict and warns) else 0)


if __name__ == "__main__":
    main()
