# Bahasa Indonesia with English terms

Indonesian business and technology people speak Indonesian sentences with English terms inside them.
A deck that translates every term sounds like a regulation, and the reader has to translate it back.
A deck that is half English sentences sounds careless. The rule: **Indonesian grammar, English terms where
people really say them in English.**

All figures in this file are sample data.

## Contents
1. The test for one word
2. Terms that stay in English
3. Terms that are Indonesian
4. Translations to avoid
5. Grammar around an English term
6. Sentence style
7. Tone and address
8. Numbers, dates, money
9. Register differences
10. Slides in English, speech in Indonesian

## 1. The test for one word

Imagine a manager in a meeting in Jakarta saying the sentence aloud. Which word comes out?

- They say "dashboard", not "dasbor". Keep English.
- They say "biaya", not "cost". Use Indonesian.
- Both are common ("user" and "pengguna", "budget" and "anggaran")? Use Indonesian in Plain register and for
  external readers, either in Working and Technical. Pick one and keep it through the whole deck.

Never switch language for the grammar words. "Kita perlu improve security-nya so that data aman" is wrong.
"Kita perlu memperkuat keamanannya supaya data aman" is right.

## 2. Terms that stay in English

Write these as they are, with no italics and no translation in brackets.

| Group | Terms |
|---|---|
| AI | AI, AI model, prompt, token, chatbot, AI agent, machine learning, fine-tuning, training, benchmark |
| Product and platform | platform, dashboard, gateway, AI Gateway, guardrails, API, API key, cloud, server, data center, GPU, database, software, hardware, website, online, login, password, email, file, link, download, upload |
| Work | meeting, deadline, update, feedback, roadmap, timeline, use case, pilot, demo, launch, onboarding, support, tools, insight, monitoring, review, budget, stakeholder, vendor, partner, startup, enterprise |
| Technical register only | deploy, endpoint, request, response, latency, throughput, rate limit, fallback, log, cache, pipeline, release, bug, fix, rollback, false positive, prompt injection |

Product names never change: ModelHub, AI Playground, AI Command Center, Guardrails.

In Plain register, an English term the reader may not know still needs a short explanation the first time:
"ModelHub adalah AI Gateway kita: satu pintu untuk semua pemakaian AI."

## 3. Terms that are Indonesian

These have natural Indonesian words that everyone uses. Do not use the English.

| Not this | This |
|---|---|
| cost, spending | biaya, pengeluaran |
| security (as a general idea) | keamanan |
| personal data, privacy | data pribadi, privasi |
| rule, policy | aturan, kebijakan |
| report | laporan |
| risk | risiko |
| growth, increase, decrease | pertumbuhan, naik, turun |
| employee, team, unit, customer | karyawan, tim, unit, pelanggan |
| decision, approval | keputusan, persetujuan |
| result, impact, benefit | hasil, dampak, manfaat |
| usage | pemakaian, penggunaan |
| fast, slow, safe, ready | cepat, lambat, aman, siap |

## 4. Translations to avoid

Formally correct, but almost nobody says them. They make the reader stop and decode.

| Avoid | Write |
|---|---|
| kecerdasan buatan, akal imitasi | AI |
| dasbor | dashboard |
| daring, luring | online, offline |
| surel | email |
| kata sandi, sandi lewat | password |
| unduh, unggah | download, upload |
| peladen | server |
| pranala | link |
| galat | error |
| gawai, peranti | perangkat, or the device name |
| kunci API | API key |
| gerbang AI | AI Gateway |
| pagar pengaman (as the product term) | Guardrails |
| pemangku kepentingan | stakeholder, or name them: "direksi dan tim keamanan" |
| narahubung | kontak |
| pangkalan data, basis data | database |
| komputasi awan | cloud |
| purwarupa | prototype |
| rapat daring | meeting online |

"Pengaman" as a plain description is fine ("tanpa pengaman, AI menerima semuanya"). The product stays Guardrails.

## 5. Grammar around an English term

- **Prefix with a hyphen:** di-deploy, di-update, di-upload, di-review, meng-upload, men-deploy, ter-update.
  In Plain register prefer an Indonesian verb when one exists: "dipasang" or "dijalankan" for "di-deploy",
  "diperbarui" for "di-update".
- **Suffix with a hyphen:** dashboard-nya, API key-nya, server-nya.
- **No English plural "s" for an Indonesian plural.** "Beberapa model", "semua request", "42 use case".
  Never repeat an English word to make a plural ("model-model" is acceptable, "tools-tools" is not).
- **Word order is Indonesian:** "biaya AI" not "AI biaya"; "laporan mingguan" not "weekly laporan".
  English compound terms keep their own order inside: "API key", "use case", "rate limit".
- **One English term per phrase where possible.** "Dashboard untuk monitoring pemakaian AI" reads well.
  "Dashboard monitoring usage real-time insight" does not.
- **No capital letters for common English terms** mid-sentence: "dashboard", "prompt", "gateway".
  Capitals only for product names and abbreviations.

## 6. Sentence style

Natural Indonesian for a slide or a script is short and direct.

- **Short sentences.** Indonesian sentences grow long through "yang", "dimana", "sehingga", "serta". Cut at each one.
- **"Di mana" is not a connector.** "Sistem dimana data disimpan" → "Sistem tempat data disimpan" or two sentences.
- **Drop "adalah" and "merupakan" where the sentence stands without them.** "ModelHub merupakan sebuah platform
  yang berfungsi sebagai..." → "ModelHub adalah AI Gateway kita." Never "merupakan" in Plain register.
- **Drop "sebuah", "suatu", "para" copied from English "a" and "the".**
- **Prefer the verb to the noun form.** "Melakukan pemantauan terhadap pemakaian" → "memantau pemakaian".
  "Melakukan peningkatan" → "meningkatkan". "Memberikan dukungan" → "mendukung".
- **Use everyday connectors.** "Guna" → "untuk". "Dalam rangka" → "untuk". "Sehubungan dengan" → "karena" or "soal".
  "Oleh karena itu" → "Karena itu". "Akan tetapi" → "Tapi" (script) or "Namun" (slide). "Apabila" → "kalau" (script) or "jika" (slide).
- **Passive with "di-" is natural** in Indonesian and may stay when the actor does not matter: "Pesan dihentikan
  dalam 0,2 detik." Still name the actor when it is the point: "Guardrails menghentikan pesannya."
- **Questions work well** as headlines and transitions: "Kenapa tidak ada yang tahu?"

## 7. Tone and address

| Situation | Address | We |
|---|---|---|
| Speech to leaders | "Bapak, Ibu" at the opening and at the ask. Not in every sentence | "kita" when the room is one company; "kami" for the presenting team |
| External customer deck | "Anda" on slides; "Bapak/Ibu" in speech | "kami" for the provider. Never "kita" for something only the provider does |
| Internal report | no address | "kita" or no subject; "tim" for the team that did the work |
| Guide, how-to | "Anda", or the imperative: "Buka dashboard, lalu pilih..." | none |

- Slides use neutral standard Indonesian: "tidak", "sudah", "hanya", "jika".
- A speech script may use spoken forms that a senior audience accepts: "pakai", "tapi", "kalau", "bisa", "soal".
- Never use slang or Jakarta casual forms in a deck or a script: "nggak", "gue", "banget", "udah", "aja", "nih".
- No exclamation marks. No "yuk", "ayo", "mari kita" as an opener.
- Respectful does not mean long. "Mohon arahan Bapak/Ibu untuk dua hal berikut." is complete.

## 8. Numbers, dates, money

- Thousands use a full stop, decimals a comma: 5.700 permintaan, 0,2 detik, 87,5%.
- Money: Rp18.000, Rp2,4 miliar, Rp350 juta. No space after "Rp". Write "juta", "miliar", "triliun" in words.
- Dates: 30 November 2026, or "1 sampai 30 November". Months and days in Indonesian.
- Ratios in words for Plain register: "satu dari empat", "hampir delapan kali lipat", "turun dari 60 menit ke 5 menit".
- "x" for times is not Indonesian: write "5 kali" or "5 kali lipat".
- In a speech script, write numbers the way they are spoken: "nol koma dua detik", "lima ribu tujuh ratus per hari".
- An English-language deck keeps English number format (5,700 and 0.2). Never mix the two formats in one deck.

## 9. Register differences

| | Plain | Working | Technical |
|---|---|---|---|
| English terms | Only the ones in section 2 rows 1 to 3, explained once if new | Team terms, defined once | Any exact term, as engineers write it |
| Example | "Pesannya dihentikan sebelum sampai ke AI." | "63 dari 72 prompt berisiko berhasil diblokir." | "Detection recall 87,5% (63/72) pada red-team set v3." |
| Verb for deploy | dipasang, dijalankan, sudah bisa dipakai | di-deploy, dirilis | di-deploy ke production |
| Abbreviations | AI, IT, API | plus the team's own, defined once | all, as used in the system |

In Technical Indonesian the sentence can be mostly English nouns held together by Indonesian grammar. That is
how engineers write, and it is correct there: "Request di-route ke fallback model kalau upstream timeout."
In Plain register the same fact is: "Kalau satu model mati, model lain yang menjawab."

## 10. Slides in English, speech in Indonesian

A common pairing. Keep the two aligned.

- The spoken sentence says the same thing as the step on screen, in the listener's language. It does not read the slide aloud.
- Product terms and the words in the headline's red phrase are said in English, so the ear and the eye match.
- Numbers match exactly. If the slide says "1 in 4", the script says "satu dari empat", not "dua puluh lima persen".
- One sentence per step, short enough for one breath.

| On the slide (English) | In the script (Indonesian) |
|---|---|
| "One door between every user and every AI model." | "Jawabannya: ModelHub. Satu pintu untuk semuanya. Inilah AI Gateway." |
| "Stopped in 0.2 seconds." | "Pesan dihentikan dalam nol koma dua detik." |
| "1 in 4 requests carries personal data." | "Satu dari empat permintaan AI berisi data pribadi." |
| "Every person has a key. Every team has a budget." | "Setiap orang punya kunci. Setiap tim punya anggaran." |
