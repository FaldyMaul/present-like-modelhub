# Before and after

Worked rewrites for each register, in English and Indonesian. All names and figures are sample data.

## Contents
1. Plain, English
2. Plain, Indonesian
3. Working, Indonesian
4. Technical, English
5. Speech script, Indonesian
6. A whole slide, rewritten
7. Translating a slide

## 1. Plain, English (customer or director)

| Before | After | What changed |
|---|---|---|
| "ModelHub is a comprehensive, enterprise-grade AI gateway solution that seamlessly empowers organizations to leverage LLMs." | "ModelHub is one door between your people and every AI model. You see who uses AI, for what, and at what cost." | Stock words out. A picture and three facts in |
| "PII detection and redaction is enforced at the proxy layer prior to upstream inference." | "Personal data is hidden before the message reaches the AI." | The reader's words. Who does what |
| "It's not just about cost savings, it's about control." | "You set a monthly budget per team. Spending stops at the limit." | The contrast replaced by what happens |
| "Achieved a 92% reduction in document review TAT." | "Reviewing a legal document used to take 60 minutes. It now takes 5." | A number a person can repeat |
| "Multi-provider failover ensures high availability." | "If one AI model is down, another answers. Your users do not notice." | Jargon replaced by the effect |
| "Key takeaways: Security, Visibility, and Control!" | "Protect. See. Decide." | The approved line. No decoration |

## 2. Plain, Indonesian (direksi, manajemen, pelanggan)

| Before | After | What changed |
|---|---|---|
| "Di era digital saat ini, ModelHub merupakan sebuah solusi komprehensif yang menghadirkan kemudahan dalam pemanfaatan kecerdasan buatan." | "ModelHub adalah satu pintu untuk semua pemakaian AI di perusahaan." | Era opener, "merupakan", "komprehensif", "kecerdasan buatan" out |
| "Sistem melakukan deteksi dan penyamaran terhadap PII pada lapisan proxy sebelum inferensi." | "Data pribadi disamarkan sebelum pesannya sampai ke AI." | Kata pembaca. Kata kerja, bukan kata benda |
| "Bukan hanya menghemat biaya, tetapi juga memberikan kendali penuh." | "Setiap tim punya anggaran bulanan. Pemakaian berhenti di batasnya." | Kontras diganti dengan apa yang terjadi |
| "Terjadi peningkatan signifikan pada jumlah pengguna aktif." | "Pengguna aktif naik lima kali lipat sejak Juli." | "Signifikan" diganti angka dan pembanding |
| "Dasbor daring untuk pemantauan penggunaan kecerdasan buatan secara waktu nyata." | "Dashboard untuk melihat pemakaian AI saat itu juga." | Istilah yang dipakai orang tetap dalam bahasa Inggris |
| "Guna mendukung kedaulatan data, model di-deploy secara on-premise." | "Modelnya berjalan di data center kita sendiri. Datanya tetap di Indonesia." | "Guna" dan jargon diganti akibatnya bagi pembaca |
| "Mohon kiranya Bapak/Ibu berkenan memberikan arahan serta persetujuan terkait dengan hal-hal tersebut di atas." | "Mohon persetujuan Bapak/Ibu untuk dua hal ini." | Hormat, tetapi pendek |

## 3. Working, Indonesian (laporan internal mingguan)

| Before | After | What changed |
|---|---|---|
| "Progres pengembangan fitur berjalan dengan baik dan sesuai harapan." | "Fitur budget per tim selesai dan sudah dipakai 6 tim. Fitur alert mundur satu minggu, menunggu review keamanan." | Status yang bisa diperiksa |
| "Terdapat beberapa kendala yang perlu menjadi perhatian bersama." | "Satu kendala: kuota GPU habis pada jam sibuk, 3 kali minggu ini. Usulan: batas request per tim mulai Senin." | Kendala disebut, dengan jumlah dan langkahnya |
| "Selain itu, tim juga telah melakukan koordinasi dengan pihak terkait." | "Tim sudah sepakat dengan tim keamanan soal aturan log. Dokumennya terbit Jumat." | Siapa, soal apa, kapan |
| "Adoption rate meningkat secara signifikan week-over-week." | "Pengguna aktif mingguan naik dari 410 ke 480 (17%)." | Angka persis, dengan pembanding |

Team terms such as "budget", "alert", "review", "request" and "log" stay in English here, because the team says them that way.

## 4. Technical, English (completion report)

| Before | After | What changed |
|---|---|---|
| "The classifier performs really well and is very fast." | "Macro F1 0.91 on the 2,000-prompt held-out set. 0.41 s per prompt on one GPU, batch size 1." | The measurement, with its conditions |
| "We leveraged a robust, state-of-the-art model to ensure accuracy." | "Model: a 4B-parameter open-weight classifier, quantized to 8-bit. Chosen over the 8B variant: 1.2 points lower F1, 2.3 times the throughput." | Name the choice and the trade-off |
| "Some edge cases may potentially not be handled." | "Not handled: prompts over 8,000 tokens (truncated, 3% of traffic) and mixed-language prompts (F1 0.78)." | Limits stated with size |
| "Security was improved." | "API keys are now masked in logs before storage. Verified on 10,000 sampled log lines: 0 unmasked keys." | What changed and how it was verified |

Do not simplify these for a technical reader. "The AI sorts messages quickly and accurately" would be wrong
here: it removes the facts the reader came for.

## 5. Speech script, Indonesian

Spoken sentences are shorter than written ones and may use spoken forms ("pakai", "tapi", "kalau").

| Before | After |
|---|---|
| "Selamat pagi Bapak dan Ibu sekalian yang saya hormati, pada kesempatan yang berbahagia ini izinkan saya untuk menyampaikan presentasi mengenai ModelHub." | "Bapak, Ibu. Semua orang di sini sudah pakai AI. Tapi, siapa yang pegang kendali?" |
| "Sebanyak dua puluh lima persen dari keseluruhan permintaan mengandung informasi identitas pribadi." | "Satu dari empat permintaan AI berisi data pribadi." |
| "Dengan demikian, dapat disimpulkan bahwa ModelHub merupakan solusi yang tepat." | "Dan ini bukan rencana. Ini sudah berjalan." |
| "Guardrails akan melakukan pemblokiran terhadap pesan yang terindikasi berbahaya dalam waktu 0,2 detik." | "Pesan dihentikan dalam nol koma dua detik." |

## 6. A whole slide, rewritten

**Before** (Plain register requested, for directors):

> **Leveraging ModelHub's Robust Guardrails for Comprehensive AI Security**
> - Seamless integration with existing workflows — no code changes required
> - Real-time PII detection, prompt injection prevention, and secret scanning
> - Not just a filter, but a complete governance layer
> - Ensuring compliance while empowering innovation

**After:**

> **Risky messages are stopped before they reach the AI.**
> - It checks every message for personal data, passwords and hidden instructions.
> - In our test it stopped 63 of 72 risky messages. No normal message was stopped.
> - It adds 0.2 seconds. Teams change nothing in how they work.
>
> Source: Guardrails test, sample data.

What changed: the headline states the result in sentence case. The em dash is gone. "PII", "prompt injection"
and "secret scanning" became words a director uses. The contrast line and the closing slogan were removed and
replaced by the test result, which is the evidence the slide lacked.

**The same slide in Indonesian:**

> **Pesan berisiko dihentikan sebelum sampai ke AI.**
> - Setiap pesan diperiksa: ada data pribadi, password, atau perintah tersembunyi?
> - Dalam uji kami, 63 dari 72 pesan berisiko berhasil dihentikan. Tidak ada pesan normal yang ikut terhenti.
> - Tambahan waktunya 0,2 detik. Cara kerja tim tidak berubah.
>
> Sumber: uji Guardrails, data contoh.

## 7. Translating a slide

Translate the meaning, in the order an Indonesian speaker would say it. Do not translate word by word.

| English | Word by word (wrong) | Natural |
|---|---|---|
| "Any AI model. One point of control." | "Model AI apa pun. Satu titik kendali." | "Semua model AI. Satu pintu kendali." |
| "Who uses it, and for what?" | "Siapa yang menggunakannya, dan untuk apa?" | "Siapa yang pakai, dan untuk apa?" |
| "Sovereign by default, global by choice." | "Berdaulat secara bawaan, global berdasarkan pilihan." | Keep the English line, then explain: "Datanya tetap di Indonesia. Model global dipakai bila diizinkan." |
| "Start your first AI use case on ModelHub." | "Mulai kasus penggunaan AI pertama Anda di ModelHub." | "Mulai use case AI pertama Anda di ModelHub." |

Approved English product lines may stay in English inside an Indonesian deck. Add one Indonesian sentence that
says what the line means.
