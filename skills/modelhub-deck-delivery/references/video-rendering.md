# Rendering video and building the PowerPoint

## Contents
1. How rendering works, and why
2. Per-slide videos
3. Verifying a render
4. PowerPoint
5. One-slide looping video
6. Troubleshooting

## 1. How rendering works, and why

Recording the live screen was tried first and failed: frames dropped under load and timers drifted away from the
animation, which showed as stutter and out-of-step transitions. So video is rendered **frame by frame on a
virtual clock**. A script injected before the deck loads replaces `setTimeout`, `setInterval`,
`requestAnimationFrame`, `performance.now`, `Date.now` and `Math.random` (seeded), and pauses every CSS
animation. Time moves only when the recorder advances it by one frame; then it takes a screenshot. Every frame
is exact, however slow the machine.

One Chrome renders roughly a frame a second when 3D is on screen, so the work is split:

- Each worker is a **separate Chrome process**. Pages inside one Chrome share a compositor and do not run in parallel.
- Every worker replays the same timeline from the start and captures only its own range of frames. Because the
  timeline is deterministic, the ranges join exactly.
- Frames are written to disk as JPEGs and **one** ffmpeg encodes them. One encoder per worker exhausted memory
  on a 16 GB machine.

Requirements on the deck are in `modelhub-film-deck/references/animation.md`, section 6.

## 2. Per-slide videos

```bash
node scripts/record_slide.mjs <deck.html> <videoDir> <N|all> [--workers 4] [--ending 12] [--last-ending 15] [--fps 30]
```

| Output | What |
|---|---|
| `slideN.mp4` | 1920x1080, H.264, 30 fps, silent. Slide 1: 1.2 s of cover, then the slide. Others: 0.25 s lead-in |
| `posterN.jpg` | First frame (the cover for slide 1) |
| `slideN.json` | Animation length, ending length, frame count, duration in ms |
| `framesN/` | Temporary frames; removed by `seamcheck.py` when the joins are clean |

- **Ending:** after the last step the slide keeps running for `--ending` seconds, so ambient motion continues
  while the presenter talks. Slides with no ambient motion simply hold their final state.
- **Workers:** 4 is safe on 16 GB with 3D. Two slides can render side by side (8 Chrome processes) if memory
  allows; watch free RAM. Disk: about 150 KB per frame.
- **Time:** plain slides 2 to 3 minutes each; slides with 3D 10 to 12 minutes each. Say so before starting.
- **Only what changed:** copy unchanged `slideN.*` files from the previous version's folder.
- Sound effects are not recorded.

## 3. Verifying a render

1. `python scripts/seamcheck.py <videoDir>/framesN` must print `SEAMLESS`. A few dozen differing pixels around
   small images are resampling noise; thousands mean the animation is not deterministic.
2. Extract a frame just before and just after every moment that changed, and at the very end, and look at them:

   ```bash
   ffmpeg -ss 36.2 -i slide4.mp4 -frames:v 1 before.png
   ```
   Times inside a video are the cue time plus the lead-in (1.2 s on slide 1, 0.25 s on the others).
3. Compare the video length with `animation + ending` from the JSON.
4. Report lengths per slide and what you looked at.

## 4. PowerPoint

```bash
python scripts/make_pptx.py <videoDir> <out.pptx> [--notes notes.json]
```

- 16:9, dark background, one full-screen video per slide with its poster frame.
- Slide 1 has a click-triggered play, so it waits on the cover. Slides 2 onward play automatically on arrival.
- A click while a video is playing advances to the next slide; the presenter waits for the ending.
- The file is large (the videos are embedded). Videos need PowerPoint 2016 or later, or Keynote.
- The script validates nothing beyond writing the file. Ask the presenter to run the slideshow once on the
  machine they will present from. Do not open PowerPoint through automation to test it.

## 5. One-slide looping video

```bash
node scripts/render_video_slide.mjs <slide.html> <film.mp4> <out.mp4> [--workers 6] [--composite]
```

The slide (from `templates/video-slide`) repeats every L = 21.25 s. The script renders one loop (1020 frames at
48 fps, PNG), encodes it once, then runs a single ffmpeg pass that loops it for the film's length, scales the
film into the slide's video box with rounded corners, and copies the film's audio. 48 fps is twice the film's
24 fps, so film frames are never blended.

- The output ends with the film's last picture frame; the container may read a few hundredths longer because the
  audio track is copied untouched.
- The loop restarts cleanly, so the video can play on repeat.
- A full render takes 5 to 7 minutes with six workers. `--composite` (about one minute) is enough when only the
  film changed.
- Needs about 1.2 GB of free disk for the temporary frames.

## 6. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `SEAM VISIBLE` | Unseeded randomness, a real-time clock, or a `<video>` in the slide | Route all motion through the engine's `dt`, timers or CSS |
| Animation in the video is out of step with the HTML | A hook reads real time or window size | Use `performance.now()` or ticker `dt` only |
| `malloc failed` / `Cannot allocate memory` | Too many workers or encoders | Fewer workers; never one encoder per worker |
| Render far slower than expected | Workers are pages in one browser, or a noise texture on the slide | Separate processes; remove grain overlays |
| 3D is blank in the video | No GPU in headless Chrome | Keep `--enable-gpu --ignore-gpu-blocklist`; run on a machine with a GPU |
| Film looks soft in the looping video | The video box is on a fractional pixel | Position it with whole pixels at an exact 16:9 size |
| Text or controls visible in the video | The deck was opened without `?rec` | The scripts add it; do not capture by hand |
| PowerPoint slide 1 starts by itself | The first slide's trigger was edited | Rebuild with `make_pptx.py` |
| Leftover Chrome or ffmpeg processes after a stopped render | The script was killed mid-run | Stop only the ones this session started |
