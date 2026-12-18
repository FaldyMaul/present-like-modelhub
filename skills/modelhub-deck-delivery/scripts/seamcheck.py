#!/usr/bin/env python3
"""Check that the chunks rendered by record_slide.mjs join without a visible seam.
Each worker also captured the first frame of the next worker's range (checkNNNNN.jpg); it must match fNNNNN.jpg.
usage: python seamcheck.py <framesDir> [--keep]   (deletes the frames folder when seamless, unless --keep)"""
import pathlib, shutil, sys
from PIL import Image, ImageChops, ImageStat

d = pathlib.Path(sys.argv[1]); worst = 0
for c in sorted(d.glob("check*.jpg")):
    f = d / ("f" + c.name[5:])
    diff = ImageChops.difference(Image.open(c).convert("L"), Image.open(f).convert("L"))
    big = sum(diff.histogram()[25:]); worst = max(worst, big)
    print(f"{c.name}: mean diff {ImageStat.Stat(diff).mean[0]:.3f}, max {diff.getextrema()[1]}, pixels off by more than 24: {big}")
ok = worst < 200   # a few dozen pixels differ from sub-pixel image resampling; a real seam moves thousands
print("SEAMLESS" if ok else "SEAM VISIBLE: animation is not deterministic (unseeded randomness, real-time clock, or a video element)")
if ok and "--keep" not in sys.argv:
    shutil.rmtree(d)
sys.exit(0 if ok else 1)
