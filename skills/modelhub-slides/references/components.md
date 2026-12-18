# Components

Two layers: shared components in `engine/slides.css`, and each theme's own in `themes/<theme>.css`. The fastest
way to use a component is to copy it from the set's template, where it appears with real structure.

Add `rv` to any element to make it rise in when the slide opens (in document order). Give every icon a size
where it is used. Use the theme's variables (`var(--red)`, `var(--navy)`, …), never raw hex values.

## Contents
1. Slide skeletons by theme
2. Shared components
3. Theme components
4. Guide components
5. Type sizes
6. Adding a component

## 1. Slide skeletons by theme

**external**
```html
<section class="slide" data-title="…">            <!-- add "dark" for navy slides -->
  <div class="eyebrow rv">Why now</div>
  <h2 class="rv">A sentence. <em>The key phrase.</em></h2>
  <p class="lead rv">Context, with the <b>key words</b> in bold.</p>
  <div class="body"> … </div>
  {{foot}}
</section>
```

**internal** (sets 5 and 6)
```html
<section class="slide" data-title="…">
  <div class="top"><div class="eyebrow rv">{{icon:cube}}<b>02</b>Section name</div>{{pg}}</div>
  <h2 class="rv">A sentence: <em>the finding</em></h2>
  <p class="lead rv">One line of context.</p>
  <div class="body"> … </div>
  {{foot}}
</section>
```

**research**
```html
<section class="slide" data-title="…">
  <div class="shead"><span>02 · Section</span><span class="bn">Model<b>Hub</b> / Research</span></div>
  <div class="content">
    <h2 class="rv">The finding as a plain sentence</h2>
    <p class="lead rv">What the evidence is.</p>
    …
    <div class="fnote rv">The caveat.</div>
  </div>
  <div class="foot"><span>Sources: <a>[1]</a><a>[3]</a></span><span>{{date}} · <span class="pg"></span></span></div>
</section>
```

**completion** (sidebar layout)
```html
<section class="slide" data-title="Summary" data-section="Report">
  <div class="top"><div class="eyebrow rv">{{icon:shield-check}}1 · Subject · completion report</div>{{pg}}</div>
  <h2 class="rv">What is now true, <em>with the result in red</em></h2>
  <div class="body">
    …
    <div class="takeaway rv"><b>Result:</b> … <i>|</i><b>Next:</b> …</div>
    <div class="footline"><span>Source line.</span><span>1 · Summary</span></div>
  </div>
</section>
```

**compact-dark**
```html
<section class="slide" data-title="…">
  <div class="top"><img src="{{asset:logos/mh_logo_dark.png}}" alt="ModelHub"><div class="kicker">Label</div></div>
  <h2 class="rv">Line one with <em>the claim</em><br>and line two.</h2>
  <p class="lead rv">One sentence.</p>
  …
  <div class="foot"><span>What each claim depends on.</span><span>ModelHub · <span class="pg"></span></span></div>
</section>
```

**compact-report**
```html
<section class="slide" data-title="…">
  <div class="rtop"><img src="{{asset:logos/mh_logo.png}}" alt="ModelHub"><div class="rt"><span>Report name <b>Mon YYYY</b></span></div></div>
  <div class="k red rv">Subject · status</div>
  <h2 class="rv">What is ready. <em>What is not.</em></h2>
  <p class="lead rv">Why, with <b>the cause in bold</b>.</p>
  <div class="cols3 rv"> left · centre · right </div>
  <div class="tl rv">…</div>
  <div class="foot"><span>Sources.</span><span>What is an assessment.</span><span class="pg"></span></div>
</section>
```

## 2. Shared components (`engine/slides.css`, all themes)

| Component | Markup | Use |
|---|---|---|
| Card | `<div class="card"><div class="ic">{{icon:users}}</div><h3>…</h3><p>…</p></div>` | A point with support; `.n` gives a numbered dot; `card tint`, `card navy` |
| KPI | `<div class="kpi hot"><b>120<small>B</small></b><span>label</span><em>context</em></div>` | A number to remember |
| Status chip | `<span class="st ok">Ready</span>` | `ok`, `am`, `no`, `pa`, `wt`; the internal theme adds `live`, `test`, `part`, `stall`, `next` |
| Chip | `<span class="chip">{{icon:key}}Label</span>` | Names and short labels; `chip w` for model icons |
| Table | `<table class="t">` with `tr.hl`, `td.num` | General tables |
| Bars | `<div class="bar hot"><span>Label</span><div class="track"><i style="--w:62%"></i></div><b>62%</b></div>` | Ranking and share |
| Columns | `<div class="colsch"><div style="--h:43%"><b>52</b><span>Sep</span></div>…</div>` | Change over time |
| Insight | `<div class="ins"><b>Conclusion.</b><p>Evidence.</p></div>` | The reading of a chart |
| Compare | `<div class="cmp"><div class="us">…</div><div>…</div></div>` | Ours beside partner |
| Decisions | `<div class="asks"><div><div><b>…</b><span>…</span></div></div></div>` | Numbered automatically |
| Flow | `<div class="flow"><div><div class="cap">Step 1</div><b>…</b><span>…</span></div>…</div>` | Steps with arrows |
| Roadmap | `<div class="road"><div class="now">…</div>…</div>` | Done, now, next |
| Note, call to action | `.note`, `.callout` | A caveat; the one message |
| Columns layout | `c2`, `c3`, `c4`, `c21`, `c12`, `stack`, `row` | |
| Covers | `cover-split`, `dark hero`, `dark divider`, `dark closing` | Generic versions; themes restyle them |

## 3. Theme components

**external** (`themes/external.css`)

| Component | What it is |
|---|---|
| `.stats` > `.card.stat` (`.hl`) with `.pre`, `.num`, `.dots` (`style="--p:80"`), `p`, `.srcnote` | A sourced figure with a dot matrix filled to `--p` percent |
| `.gaps` > `.gap` with `.ib`, `.mini`, `b`, `p` | A named gap, red left edge |
| `.layer` with `.col`, `.who`, `.link`, `.hubpanel` (`.tiles` > `.tile`, `.api`), `.route` (`.sov`, `.glob`) | The governed layer as a picture |
| `.strip`, `.four` > `.fo` | A summary line; four small benefits |
| `.pillars` > `.pillar` (`.sov`, `.gov`, `.obs`) with `.big`, `.ib`, `h3`, `p`, `ul`, `.ans` | Pillar cards ending with the question answered |
| `.routing` with `.reqbox`, `.arrow`, `.checks` > `.chk`, `.rcard` (`.sov`, `.glob`), `.tag` | Request → checks → routes |
| `.mock` with `.bar`, `.mk4`, `.mkc`, `.mbar`; `.side3` > `.s3` | A product screen drawn in HTML, beside three questions |
| `.stairs` > `.stair` with `.st0`, `h3`, `p`, `dl` | Four stages rising; the last is navy |
| `.steps3` | Three small steps on the closing |

**internal** (`themes/internal.css`)

| Component | What it is |
|---|---|
| `.cover` with `.left` (`.logos2`, `.copy`, `.kick2`, `h1`, `.sub2`, `.meta2`, `.cfoot`) and `.right` (`.cap2`, `.agc` plain, `.p`, `.g`, `.r`, `.agl`) | Split cover with linked agenda cards |
| `.sq` (`.live`, `.test`, `.part`, `.stall`, `.none`) | A square status label for tables |
| `.prods` > `.card.prod` with `.pic` (`.lt`), `.in`, `.nm`, chips, `p`, `ul`, `.ft` | Product card |
| `.pgrid`, `.cols` (`.hot`), `.under`, `.kgrid` > `.card.kc` with `.h`, `p`, `.v`, `small` | Chart beside KPI tiles |
| `.chain` with `.node` (`.dk`), `.arr`, `.chk2`; `.bigs` > `.big` (`.n`) | A flow, then large results |
| `.trio` > `.card.tc` (`.rec`) with `.h`, `ul`; `.help` > `.hc` (`.no`) | Summary: three cards and the "how far we help" strip |
| `table.cov` with `td.no`, `td.rq`, `td.c`, `td.how`; `.sum3` > `.g`, `.n`, `.r` | Coverage or priorities table and its three-part summary |
| `.always`, `table.stp`, `.takeaway` | A procedure as a table |
| `.blocks` with `.grp`, `.cap2`, `.card.blk`, `.ctl` | Building blocks in groups; the control group boxed in red |
| `.srcs`, `.srcline`, `.mini` | Sources list; a small source line; a small caps label |

**research** (`themes/research.css`)

| Component | What it is |
|---|---|
| `.shead` with `.bn`; `.content`; `.foot` with `a` | Header row, content area, sources footer |
| `.h3`, `.tbox` > `table` | A titled table with a navy header |
| `.chartbox` + inline SVG | A dot plot: one dot per item, the selected ones in red, values right-aligned |
| `.concl` > `.cbox` | Three boxed conclusions with a red top edge |
| `.fnote` | The caveat bar; put it last so it sits at the bottom |
| `.pr` (`.p1`, `.p2`, `.p3`, `.na`) | Priority tags |
| `rcover` with `.rsub`, `.rrule`, `.rhero`, `.ragenda` | The cover |

**completion** (`themes/completion.css`)

| Component | What it is |
|---|---|
| `.pga` > `.pg3` (`.p` problem, plain goal, `.a` answer) + `.arr` | Problem → goal → answer |
| `.krh`; `.krs` > `.kr` (`.g`, `.r`, `.p`, `.o`, `.k`) with `small`, `.v` > `b`, `p`, `.b` | Key results tiles |
| `.takeaway` with `<i>\|</i>` | Result and next, in one bar |
| `.footline` | Source line and section name |
| `.cats` > `.cat` (`.b`, `.o`, `.r`, `.p`, `.g`) with `.hd2`, `.in2`, `.lb`, `.it`, `.tw`; `.act` (`.block`, `.hide`, `.watch`); `.legend` | Categories as coloured columns |
| `.pipe` with `.end`, `.steps` > `.sp` (`.o`, `.k`, `.p`, `.g`); `.facts3` > `.f3` | A pipeline and its three rules |
| `.rbox` with `.rleg`, `.rrow`, `.rbar` (`--a`, `--b`) | Paired result bars |
| `.dec` > `.dc` | Decisions with owners |
| `.proof` (`b`, `i`, `s` for emphasis, labels, comments) | A record, on dark |

**compact-dark** (`themes/compact-dark.css`)

| Component | What it is |
|---|---|
| `.cards3` > `.dcard` with `.ct` (`.ix`), `h3`, `.q`, `.cp`, `.sample` (`.ln`, `.sw`, `.trio2`, `.tg`) | Numbered block with a small illustration |
| `.dflow` with `.bx`, `.ar` (`small`) | The flow that links the blocks |
| `.outcome` | The conclusion |
| `.ba` with `.bcol` (plain, `.hub`, `.after`), `.bi`, `.three`, `.quad`, `.ar2`; `.goal` (`.st3`) | Before, the product, after; the goal |

**compact-report** (`themes/compact-report.css`)

| Component | What it is |
|---|---|
| `.rtop`, `.k` (`.red`) | Header and small caps labels |
| `.cols3` | Three columns |
| `.lyr` (`.hot`) with `.lh`, `.lb2` | A layer row |
| `.plat` with `.ph`, `.segs`, `.gw` (`.g1`, `.g2`), `.rts` (`.rt1`, `.rt2`), `.bx2`, `.mchips` | The platform diagram |
| `.pl` (`.g`, `.a`, `.r`) | Status pills |
| `.stt` (`.alert`) with `.r2`; `.verdict` with `.v1` | Status lines and the verdict box |
| `.tl` with `.ax`, `ol` > `li` (`.ev` event, `.nx` next) | The timeline |

## 4. Guide components (`engine/guide.css`)

`<h1>` with `<em>`, `.lead`, `.meta` chips, `<h2><i>1</i>Chapter</h2>`, `<h3>`, `<ol class="steps">`,
`<pre><code>`, inline `<code>`, `<table>`, `<ul class="checks">`, and `<div class="box tip|warn|stop|done">`.

## 5. Type sizes (px on the 1920 stage)

| Theme | Headline | Lead | Card title | Body | Labels | Footer |
|---|---|---|---|---|---|---|
| external | 54 | 23 | 21 to 34 | 16 to 20 | 13 to 15 | 15 |
| internal | 48 | 22 | 20 to 26 | 15.5 to 19 | 13 to 14 | 15 |
| research | 50 | 24 | 23 | 19 to 20 | 15 to 17 | 15.5 |
| completion | 56 | | 21 to 26 | 16 to 21 | 13 to 17 | 17 |
| compact-dark | 58 | 25 | 28 to 32 | 16 to 21.5 | 13.5 to 15.5 | 14.5 |
| compact-report | 58 | 24 | 18.5 to 25 | 15 to 18.5 | 13.5 to 15 | 14 |

Nothing under 13 px, and 13 px only for small caps labels. If text does not fit, cut words or split the slide.

## 6. Adding a component

Put it in the deck's own `deck.css`, built from the theme's variables, with a class name that does not collide.
If three decks need it, move it into the theme file and add a row here.
