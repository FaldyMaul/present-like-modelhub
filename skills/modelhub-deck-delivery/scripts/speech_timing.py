#!/usr/bin/env python3
"""Time a deck's steps to a spoken script, and write the presenter's script with a time for every sentence.
usage: python speech_timing.py <deck_dir>      (reads <deck_dir>/speech.json, rewrites data-cues/data-dur in slides/*.html)

Each sentence is tied to one step: the step fires 0.3 s before the sentence starts. Sentence length comes from a
pace model, not a recording, so the presenter must rehearse once with a timer.

speech.json:
{
  "cps": 13.5,              characters per second. 13.5 = slow and clear (about 105 words a minute); 15 = normal
  "pause_end": 0.4, "pause_comma": 0.15,
  "limit_s": 270,           optional: fail when the estimate goes over the time limit
  "cover": "Opening line said on the cover, before the first click.",
  "slides": [ { "file": "01-hook.html", "title": "1 · The hook", "lead": 1.0, "tail": 1.2,
                "lines": [ [1, "", "Sentence for step 1."], [2, "keyboard", "Sentence for step 2."] ] } ],
  "min":   { "1:2": 4.6 },  a step whose animation needs time: slide:step -> least seconds before the next step
  "pause": { "4:9": 4.0 },  extra silence BEFORE a step, so the speaker can finish before a big transition
  "speed": { "4:1": 0.85 }  scale the time after a step (faster openings)
}
Outputs: updated slide files, <deck_dir>/speech-script.md and <deck_dir>/notes.json (for make_pptx.py --notes)."""
import json, pathlib, re, sys


def main():
    deck = pathlib.Path(sys.argv[1]).resolve()
    cfg = json.loads((deck / "speech.json").read_text(encoding="utf-8"))
    cps, pe, pc = cfg.get("cps", 13.5), cfg.get("pause_end", .4), cfg.get("pause_comma", .15)
    MIN, PAUSE, SPEED = cfg.get("min", {}), cfg.get("pause", {}), cfg.get("speed", {})
    secs = lambda t: len(t) / cps + pe * len(re.findall(r"[.?!:](?:\s|$)", t)) + pc * t.count(",")
    mmss = lambda x: f"{int(x // 60)}:{x % 60:04.1f}"
    cover = cfg.get("cover", "")
    total = secs(cover) if cover else 0
    md = [f"# Speech script: {deck.name}", "", "Times are seconds into each slide's animation; the step appears as its sentence starts.", ""]
    if cover:
        md += ["## Cover (before the first click)", "", f"> {cover}", "", f"About {secs(cover):.0f} s, then click.", ""]
    notes, words = [], len(cover.split())
    for k, sd in enumerate(cfg["slides"], 1):
        t, rows = sd.get("lead", .4), []
        for step, sound, text in sd["lines"]:
            t += PAUSE.get(f"{k}:{step}", 0)
            rows.append((round(max(.3, t - .3), 1), step, sound, t, text))
            t += max(secs(text) * SPEED.get(f"{k}:{step}", 1), MIN.get(f"{k}:{step}", 0))
            words += len(text.split())
        if [r[1] for r in rows] != list(range(1, len(rows) + 1)):
            raise SystemExit(f"{sd['file']}: lines must cover steps 1, 2, 3 ... in order, one line per step")
        dur = round(t + sd.get("tail", 1.2), 1)
        p = deck / "slides" / sd["file"]; s = p.read_text(encoding="utf-8")
        cues = json.dumps([[c, st] + ([snd] if snd else []) for c, st, snd, _, _ in rows], separators=(",", ":"))
        s, n1 = re.subn(r"data-cues='[^']*'", "data-cues='" + cues + "'", s, count=1)
        s, n2 = re.subn(r'data-dur="[\d.]+"', f'data-dur="{dur}"', s, count=1)
        if n1 != 1 or n2 != 1:
            raise SystemExit(f"{sd['file']}: could not find data-cues and data-dur on the <section>")
        p.write_text(s, encoding="utf-8")
        md += [f"## {sd.get('title', sd['file'])}", "", f"Speech about {t:.0f} s, animation {dur:.0f} s. Click to start.", "", "| Time | Step | Line |", "|---|---|---|"]
        md += [f"| {mmss(tt)} | {st} | {text} |" for _, st, _, tt, text in rows] + [""]
        head = (f"Cover (before the click): {cover}\n\nCLICK to start.\n\n") if k == 1 and cover else ""
        notes.append(head + "\n".join(f"{mmss(tt)}  {text}" for _, _, _, tt, text in rows))
        total += t + 1.0   # one second for the click between slides
        print(f"{sd['file']:24} speech {t:5.1f} s   animation {dur:5.1f} s")
    md.insert(2, f"Estimated total: **{mmss(total)}** at {cps} characters a second ({words} words), including the cover line and one second per click. This is a model: rehearse with a timer.")
    (deck / "speech-script.md").write_text("\n".join(md), encoding="utf-8")
    (deck / "notes.json").write_text(json.dumps(notes, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"estimated total {mmss(total)} ({words} words)")
    limit = cfg.get("limit_s")
    if limit and total > limit:
        raise SystemExit(f"OVER THE LIMIT: {total:.0f} s against {limit} s. Cut words; do not speed up the pace.")


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    main()
