---
name: modelhub-copywriting
description: Write or rewrite the words of a ModelHub or AI Playground deck, report, speech script, caption or summary so the reader understands it on the first read. Use whenever text is written, translated, simplified or reviewed for a presentation, in English or Bahasa Indonesia - "make it easy to understand", "for dummies", "for directors", "untuk manajemen", "bahasa yang gampang", "jangan terlalu teknis", "humanize", "sounds like AI", "terlalu kaku". Routes the wording by reader (leaders and external customers get plain language, internal working reports get team language, internal technical reports stay technical), sets the rules for Indonesian text that keeps common English terms in English, removes the marks of machine writing (dashes as connectors, stock phrases, padded lists of three), and ships a checker script that scans a deck for all of this.
---

# ModelHub copywriting: plain words, the right register, a human voice

A deck fails when the reader has to work to understand it. Most readers of these decks are directors, managers
and customers: smart, busy, and not technical. Write so they get it on the first read. Engineers reading an
internal report need the opposite: exact names and numbers, with nothing softened.

This skill decides how the words are written. The other skills decide how the slide looks
(`modelhub-slides`, `modelhub-film-deck`) and which deck is being made (`modelhub-presentation`).
The deck-specific rules for headlines, numbers, sources and approved product lines stay in
`modelhub-presentation/references/copywriting.md`; read that file too.

## Step 1. Route the words

Decide three things before writing a line. Say them back in the route statement.

**1. Reader, which sets the register.**

| Register | Reader | Design sets | The test |
|---|---|---|---|
| **Plain** | Directors, management, external customers, a mixed room | 1, 2, 4, 9, 10, 11, and the summary slide of every deck | Would a director who has never opened the product repeat this sentence correctly to someone else? |
| **Working** | Internal leaders and teams who follow the work every week | 5, 6, 8 | Would a colleague from another team follow it without asking what a word means? |
| **Technical** | Engineers and reviewers of internal technical reports | 3, 7, appendix slides | Could an engineer reproduce or challenge the result from what is written? |

When the request does not say who reads it, use Plain. When a deck has two kinds of reader, write the body in
the lower register and put the technical detail in an appendix. `references/reader-routes.md` has the rules and
the same fact written in all three registers.

**2. Language.** Write in the language the person asks for. If they do not say, use the language of their
request and their source material, and state your choice in the route statement so they can correct it.
A deck can have English slides and an Indonesian speech script; that is normal.
For Indonesian text, follow `references/bahasa-indonesia.md`: Indonesian sentence structure, with the English
terms people actually say at work kept in English.

**3. Surface.** A slide read from the back of a room, a report read alone, and a script spoken aloud need
different sentence lengths. The limits are in `references/reader-routes.md`.

## Step 2. Write

These rules hold in every register and both languages.

1. **Answer first.** The conclusion is the first sentence, then the proof. Never build up to the point.
2. **One idea per sentence.** If a sentence needs "and also", it is two sentences.
3. **Say who does what.** "ModelHub stops the message", not "the message is subject to blocking".
4. **Use the reader's word.** In Plain: "personal data", "password", "cost". In Technical: "PII", "credential", "token spend".
5. **Explain a term in the same sentence, once.** "ModelHub is our AI Gateway: one door between every user and every AI model."
6. **Give every number a comparison and a meaning.** "Review time fell from 60 minutes to 5" beats "92% efficiency gain".
7. **State the fact, then stop.** No closing line that repeats the paragraph. No sentence that announces the next one.
8. **Only what is true today.** No invented numbers, no promised dates, no feature that is not live.

In Plain register add:

9. Sentences of 20 words or fewer. Short everyday words.
10. No abbreviation unless the reader already uses it (AI, IT, API are fine; PII, RBAC, p95 are not).
11. One picture from daily life per idea, used consistently: a door, a key, a guard, a receipt. Do not mix pictures.
12. End each slide with what it means for the reader: money, risk, time, or the decision you need.

## Step 3. Remove the marks of machine writing

Readers stop trusting text that sounds generated. Before handing over, read the draft once only for this.
The full list, in English and Indonesian, is in `references/humanize.md`. The ones that appear most:

- **Dashes as connectors.** Never use an em dash, a spaced en dash or a spaced hyphen to join clauses. Use a full stop, a comma or a colon.
- **"Not just X, but Y"** and "bukan hanya X, tetapi juga Y". State Y.
- **Lists of three by habit.** Keep three items only if there are three things.
- **Stock words:** "seamless", "robust", "leverage", "unlock", "empower", "landscape", "crucial"; "merupakan", "guna", "dalam rangka", "di era digital", "tidak dapat dipungkiri".
- **Chat leftovers:** "Here is", "I hope this helps", "Berikut adalah", "Semoga membantu".
- **Decoration:** emoji in headings, bold on every phrase, title case, arrows in running text.

Approved product lines are protected and stay as written, even when they match a pattern
("We are not just an AI token reseller."). So are quotations, code, file paths and names.

## Step 4. Check

Run the checker on what you wrote, then read the result aloud once.

```
python skills/modelhub-copywriting/scripts/check_copy.py <file.html|deck.json|file.md> --register plain
python skills/modelhub-copywriting/scripts/check_copy.py <file> --register technical --lang id
```

It reports errors (dashes as connectors, chat leftovers) and warnings (stock words, long sentences, unexplained
jargon in Plain register, stiff Indonesian translations of terms people say in English). Fix every error.
Read each warning and decide: a warning is a question, and a protected line can stay.
The script reads text only. It cannot tell whether a sentence is true or clear; the read-aloud does that.

When you hand over, say which register and language you used, and what the checker reported.

## Rewriting someone else's text

- Keep every fact, number, name and qualifier. Compare the result with the original before handing over.
- Keep the writer's voice if the text is theirs. Fix what blocks understanding and leave the rest.
- If a detail needed to make a sentence clear is missing, ask or leave the sentence general. Never fill the gap.
- Do not shorten a slide by deleting content the person did not ask to remove.

## What is in this skill

```
references/reader-routes.md      the three registers, limits per surface, one fact written three ways
references/bahasa-indonesia.md   Indonesian with English terms: what stays English, grammar, numbers, tone
references/humanize.md           the marks of machine writing in English and Indonesian, with fixes
references/examples.md           before and after, in both languages, for each register
scripts/check_copy.py            scans HTML, deck.json, Markdown or text and reports problems by line
```
