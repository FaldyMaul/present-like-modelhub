# Reader routes: three registers

The same fact is written differently for a director, a colleague and an engineer. Pick the register first.
All figures in this file are sample data.

## Contents
1. How to pick
2. Plain
3. Working
4. Technical
5. Limits per surface
6. One fact, three registers
7. Mixed readers

## 1. How to pick

Ask in this order and stop at the first yes.

1. Is anyone in the audience outside the company, or a director or above? **Plain.**
2. Is the deck a pitch, a customer deck, a one-pager or a screen? **Plain.**
3. Is it an internal technical report read by the people who built or will review the system? **Technical.**
4. Is it a regular internal report for people who follow the work? **Working.**
5. Not sure? **Plain.** Nobody complains that a slide was too easy to understand.

"For dummies" in a request means Plain. It does not mean the reader is slow. It means the reader is senior or
external, has two minutes, and has never seen the inside of the product. Never write down to them: no
"simply", no "as you may know", no explaining what an email is.

## 2. Plain

For directors, management and external customers.

**The reader wants:** what happened, what it means for money, risk or time, and what you need from them.

- Conclusion in the first sentence. Evidence after it. Method last, or in the appendix.
- Sentences of 20 words or fewer. One idea each.
- Everyday words. Replace the technical word; if it must stay, explain it in the same sentence, once.
- Abbreviations only when the reader already says them: AI, IT, API, GPU are fine. PII, RBAC, SSO, p95, RAG are not.
- Numbers a person can say aloud: "1 in 4", "five times", "from 60 minutes to 5". At most three numbers on a slide.
- One picture from daily life per idea, kept the same through the deck (the gateway is a door on every slide).
- Every slide answers "so what?" in its last line or its headline.

| Technical word | Plain English | Plain Indonesian |
|---|---|---|
| PII | personal data | data pribadi |
| credential, secret | password or access key | password atau API key |
| prompt injection | a hidden instruction that tricks the AI | perintah tersembunyi yang menipu AI |
| latency | how long the answer takes | lama waktu menjawab |
| inference | running the AI model | menjalankan model AI |
| rate limit | a cap on how many requests are allowed | batas jumlah permintaan |
| token usage | how much AI was used, which sets the cost | pemakaian AI, yang menentukan biaya |
| observability | seeing who uses AI, for what, at what cost | bisa melihat siapa yang pakai AI, untuk apa, berapa biayanya |
| on-premise, sovereign | runs in our own data centre, the data stays in Indonesia | berjalan di data center kita sendiri, datanya tetap di Indonesia |
| guardrail blocked the request | the message was stopped before it reached the AI | pesannya dihentikan sebelum sampai ke AI |
| fallback, failover | if one model is down, another answers | kalau satu model mati, model lain yang menjawab |
| fine-tuning | teaching a model with your own examples | melatih model dengan contoh milik sendiri |

## 3. Working

For internal leaders and teams who see this report every week or month.

**The reader wants:** status against the plan, what changed, what is blocked, what is decided next.

- Conclusion first here too. Status words are written out: "On track", "Late by one week", "Blocked".
- Team vocabulary is allowed: product names, feature names, metric names the team uses.
- Define an abbreviation the first time it appears in the deck, then use it.
- Sentences of 25 words or fewer. Tables and short lists carry the detail.
- Numbers are exact, with period and source. Show the change since the last report.
- Each item says who owns it and what happens next, without naming who said what in a meeting.
- The first slide is still Plain: a leader who reads only that slide should get the whole message.

## 4. Technical

For engineers and reviewers: completion reports, benchmark reports, architecture briefings, appendix slides.

**The reader wants:** exactly what was built or measured, how, with what result, and where it stops working.

- Use the exact term, name and version. Do not replace "p95 latency" with "speed".
- State the method with the result: data set, size, period, how it was measured, what counted as a pass.
- Give limits and failures next to the results. A report without a "what does not work yet" section is not trusted.
- Numbers keep their units and precision. Do not round a measured value into a slogan.
- Code, commands, config keys and file paths are written exactly, in monospace.
- Do not explain what the reader knows. Do explain what is specific to this system.
- Still no filler. Technical does not mean long: the plain-language rules on answer first, active voice and
  one idea per sentence all apply.

## 5. Limits per surface

| Surface | Plain | Working | Technical |
|---|---|---|---|
| Headline | 12 words | 14 words | 16 words |
| Presented slide, words visible at once | about 40 | about 80 | about 120 |
| Reading slide (sent as link or PDF) | about 90 | about 150 | about 200 |
| Sentence | 20 words | 25 words | 30 words |
| Card: bold line + support | 5 words + 1 sentence | 6 words + 2 sentences | a label + the facts |
| Speech script, per step | 1 sentence, one breath | does not apply | does not apply |

Spoken Indonesian for a script runs at about 115 words a minute at a calm pace. See
`modelhub-deck-delivery/references/speech-timing.md` for timing.

## 6. One fact, three registers

The fact: in a test of 72 risky messages, the guardrail stopped 63, with a median delay of 0.2 seconds and no
normal message blocked. (Sample figures.)

**Plain, English**
> Guardrails stopped 63 of 72 risky messages before they reached the AI. It takes 0.2 seconds, and no normal
> message was stopped.

**Plain, Indonesian**
> Guardrails menghentikan 63 dari 72 pesan berisiko sebelum sampai ke AI. Prosesnya 0,2 detik, dan tidak ada
> pesan normal yang ikut terhenti.

**Working, English**
> Guardrails test, week 3: 63 of 72 risky prompts blocked (88%), 0 false positives on 200 normal prompts.
> Median added delay 0.2 s. Next: the 9 misses go to the rule review on Thursday.

**Working, Indonesian**
> Uji Guardrails minggu ke-3: 63 dari 72 prompt berisiko berhasil diblokir (88%), tanpa false positive pada
> 200 prompt normal. Tambahan delay median 0,2 detik. Berikutnya: 9 prompt yang lolos dibahas di rule review hari Kamis.

**Technical, English**
> Detection recall 87.5% (63/72) on the internal red-team set v3: 31 PII, 22 prompt injection, 19 secret leak.
> False positive rate 0% (0/200 benign prompts). Added latency p50 0.21 s, p95 0.48 s, measured at the gateway
> over 1,000 requests. Misses: 6 obfuscated injections (base64, split tokens), 3 secrets in non-standard formats.
> The pattern layer has no decoder for encoded payloads.

**Technical, Indonesian**
> Detection recall 87,5% (63/72) pada red-team set internal v3: 31 PII, 22 prompt injection, 19 secret leak.
> False positive rate 0% (0/200 prompt normal). Tambahan latency p50 0,21 detik, p95 0,48 detik, diukur di
> gateway pada 1.000 request. Yang lolos: 6 injection yang disamarkan (base64, token dipecah) dan 3 secret
> dengan format tidak standar. Pattern layer belum punya decoder untuk payload yang di-encode.

What changed between them: the words for the same things (message, prompt), how much method is shown, and how
many numbers there are. What did not change: the facts, the order (result first), and the absence of filler.

## 7. Mixed readers

A director and the engineering lead often read the same deck.

- Write the body in the lower register. Put the method, the full table and the exact terms in an appendix.
- Give each technical slide a one-line Plain summary at the top, so a leader can read only the top lines.
- Never write two versions of the same number. The appendix shows the exact figure; the body may say it in
  words ("almost nine in ten") only if the exact figure is on the same slide or in the footer.
