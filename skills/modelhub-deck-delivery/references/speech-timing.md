# Timing a deck to a speech

The aim: each element appears as the speaker begins the sentence about it, the whole talk fits the limit at a
calm pace, and the speaker is never chased by the animation.

## `speech.json`

```json
{
  "cps": 13.5, "pause_end": 0.4, "pause_comma": 0.15, "limit_s": 270,
  "cover": "Bapak, Ibu. Semua orang di sini sudah pakai AI. Tapi, siapa yang pegang kendali?",
  "slides": [
    { "file": "01-hook.html", "title": "1 · Kejadian sehari-hari", "lead": 1.0, "tail": 1.2,
      "lines": [
        [1, "entry",    "Ini hari kerja biasa di kantor."],
        [2, "keyboard", "Seorang karyawan menyalin data pelanggan ke aplikasi AI, pakai akun pribadi."]
      ] }
  ],
  "min":   { "1:2": 4.6 },
  "pause": { "4:9": 4.0, "5:6": 4.0, "5:11": 6.0 },
  "speed": { "4:1": 0.85 }
}
```

- `lines`: one `[step, sound, sentence]` per step, in order. Sound may be `""`.
- `lead`: seconds before the first sentence (1.0 on the first slide, 0.4 after). `tail`: seconds after the last.
- Keys in `min`, `pause` and `speed` are `"slide:step"`, both counted from 1.

## The pace model

Sentence length = characters ÷ `cps` + `pause_end` for each sentence end + `pause_comma` for each comma.
The step fires 0.3 s before its sentence starts.

| `cps` | Feels like | Use for |
|---|---|---|
| 12.5 | Very slow, formal | A large hall, simultaneous translation |
| 13.5 | Slow and clear, about 105 words a minute | The default for leaders and mixed audiences |
| 15 | Normal conversation | A confident speaker, a small room |

This is an estimate. Indonesian and English differ slightly, and people speed up when nervous. The presenter
rehearses once with a timer; adjust `cps` to their real pace and rerun.

## Fitting a time limit

Set `limit_s` (270 for a 4:30 slot). If the estimate is over:

1. Cut sentences that repeat what the slide already shows.
2. Shorten the rest. Aim for sentences sayable in one breath.
3. Only then consider `cps`. Never raise it past what the speaker can sustain; a rushed talk loses the room.

Leave 10 to 20 seconds of margin. The estimate already includes the cover line and one second per click.

## Floors, pauses and speed

- **`min`**: a step whose animation has a fixed length needs that long before the next step, however short its
  sentence. Typing: its duration plus 0.7 s. A leak or transfer animation: its length. A gateway assembling, a
  zoom: their length. List these from `hooks.js` before timing.
- **`pause`**: silence inserted *before* a step so the speaker finishes first. Use 4 s before a headline swap or
  a zoom, 6 s before the closing. Place it before the first visible sign of the transition: for a zoom that is
  announced by a magnifier, pause before the magnifier, and leave the gap between magnifier and zoom untouched.
- **`speed`**: scales the time after a step. 0.8 to 0.85 on the opening steps makes a slide start briskly.
  It never goes below a `min` floor.

When feedback is "too fast here" or "too long there", change one of these three, rebuild, and show the old and
new cue times side by side before rendering anything.

## Outputs

- The slide files get new `data-cues` and `data-dur`. Rebuild the deck afterwards.
- `speech-script.md`: every sentence with its time inside the slide, for rehearsal.
- `notes.json`: the same lines per slide, for the PowerPoint speaker notes.

Keep one `speech.json` per version of the talk (copy the deck folder for a new version) so earlier timings can
be restored.

## Script style

One sentence per step; plain spoken language for non-technical listeners; product terms in English; numbers the
way people say them. The opening line belongs to the cover. End on the closing line and thanks.
