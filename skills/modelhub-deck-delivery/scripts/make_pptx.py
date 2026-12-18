#!/usr/bin/env python3
"""Build a PowerPoint with one full-screen video per slide from the files record_slide.mjs wrote.
usage: python make_pptx.py <videoDir> <out.pptx> [--notes notes.json]

Click behaviour (matches the HTML deck): slide 1 shows its poster (the cover) and plays on the first click;
every later slide starts playing as soon as the click brings it up. A click during a video moves on.
notes.json (optional, written by speech_timing.py): ["notes for slide 1", "notes for slide 2", ...]
Needs: pip install python-pptx lxml"""
import argparse, json, pathlib
from lxml import etree
from pptx import Presentation
from pptx.util import Emu
from pptx.dml.color import RGBColor

P = "http://schemas.openxmlformats.org/presentationml/2006/main"


def timing(spid, dur, on_click):
    start = '<p:cond delay="indefinite"/>' + ('' if on_click else '<p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond>')
    node = "clickEffect" if on_click else "afterEffect"
    return etree.fromstring(f'''<p:timing xmlns:p="{P}"><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>
<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>
<p:par><p:cTn id="3" fill="hold"><p:stCondLst>{start}</p:stCondLst><p:childTnLst>
<p:par><p:cTn id="4" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>
<p:par><p:cTn id="5" presetID="1" presetClass="mediacall" presetSubtype="0" fill="hold" nodeType="{node}"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>
<p:cmd type="call" cmd="playFrom(0.0)"><p:cBhvr><p:cTn id="6" dur="{dur}" fill="hold"/><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cBhvr></p:cmd>
</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>
</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>
<p:video><p:cMediaNode vol="80000"><p:cTn id="7" fill="hold" display="0"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cMediaNode></p:video>
</p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>''')


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("video_dir"); ap.add_argument("out"); ap.add_argument("--notes")
    a = ap.parse_args()
    vid = pathlib.Path(a.video_dir)
    metas = sorted((json.loads(p.read_text()) for p in vid.glob("slide*.json")), key=lambda m: m["slide"])
    if not metas or [m["slide"] for m in metas] != list(range(1, len(metas) + 1)):
        raise SystemExit(f"{vid} needs slide1.json, slide2.json ... with no gaps (run record_slide.mjs for every slide)")
    notes = json.loads(pathlib.Path(a.notes).read_text(encoding="utf-8")) if a.notes else []
    prs = Presentation(); prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)
    for m in metas:
        n = m["slide"]; mp4, poster = vid / f"slide{n}.mp4", vid / f"poster{n}.jpg"
        sl = prs.slides.add_slide(prs.slide_layouts[6])
        sl.background.fill.solid(); sl.background.fill.fore_color.rgb = RGBColor(0x0B, 0x12, 0x20)
        pic = sl.shapes.add_movie(str(mp4), 0, 0, prs.slide_width, prs.slide_height, poster_frame_image=str(poster), mime_type="video/mp4")
        pic.name = f"Slide {n} video"
        for old in sl.element.findall(f"{{{P}}}timing"):
            sl.element.remove(old)
        sl.element.append(timing(pic.shape_id, m["duration_ms"], on_click=(n == 1)))
        if n <= len(notes) and notes[n - 1]:
            sl.notes_slide.notes_text_frame.text = notes[n - 1]
    prs.save(a.out)
    print(f"wrote {a.out}: {len(metas)} slides, {sum(m['duration_ms'] for m in metas) / 1000:.0f} s of video")
    print("Open it in PowerPoint and click through once: this script cannot play it for you.")


if __name__ == "__main__":
    main()
