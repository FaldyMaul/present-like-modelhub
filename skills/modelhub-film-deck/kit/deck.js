/* ModelHub deck engine.
   A deck is a fixed 1920x1080 stage of animated slides. Each slide owns a timeline of numbered steps:
     <section class="slide" data-key="hook" data-dur="24" data-cues='[[0.3,1],[2.0,2],[6.5,3,"pop"]]'>
       cue = [seconds, step, optional sound name]. Elements appear with data-in="step", leave with data-out="step",
       bars grow with data-w="percent", numbers count up with class="cnt" data-to="42".
   One click plays the next "click-through slide" (a segment) and holds at its end.
   By default every animated slide is one segment; DECK_CONFIG.segments splits a slide into several.
   Per-deck behaviour (typing, 3D scenes, custom motion) registers through Deck.hook(key, {...}).
   URL switches: ?still (no motion, for screenshots), ?rec (recording: no controls, no sound), #3@12.5 (slide 3 at 12.5 s). */
(function () {
  "use strict";
  var CFG = window.DECK_CONFIG || {};
  var stage = document.getElementById("stage");
  var slides = Array.prototype.slice.call(stage.querySelectorAll(":scope > .slide:not(.ponly)"));
  var N = slides.length;
  var $ = function (id) { return document.getElementById(id); };
  var bar = $("bar"), scrub = $("scrub"), ix = $("ix"), startEl = $("start"), notes = $("notes"), ctl = $("ctl");
  var cur = -1, step = 0, t = 0, playing = false, started = false, fired = 0;
  var QS = location.search, STILL = /[?&]still/.test(QS), REC = /[?&]rec/.test(QS), DTCAP = .05;
  var muted = REC || !CFG.sound, FREE = false;   // FREE: play a whole animated slide without stopping at segment ends (recording)
  if (REC) document.documentElement.classList.add("rec");

  /* ---------- fit: the stage always shows whole, 16:9, on any screen ----------
     Tablets can report a widened window when a page holds a 1920px box, so take the smallest honest size
     and refit on rotation and when browser toolbars show or hide. The stage itself is position:fixed (deck.css). */
  var S = 1;
  function view() {
    var w = innerWidth, h = innerHeight, d = document.documentElement, v = window.visualViewport;
    if (d.clientWidth) w = Math.min(w, d.clientWidth); if (d.clientHeight) h = Math.min(h, d.clientHeight);
    if (v && v.scale < 1.01) { w = Math.min(w, v.width); h = Math.min(h, v.height); }
    return [w, h];
  }
  function scale() { return S; }
  function fit() { var v = view(); S = Math.min(v[0] / 1920, v[1] / 1080); stage.style.transform = "translate(" + (v[0] - 1920 * S) / 2 + "px," + (v[1] - 1080 * S) / 2 + "px) scale(" + S + ")"; }
  function refit() { fit(); setTimeout(fit, 150); setTimeout(fit, 500); }
  addEventListener("resize", refit); addEventListener("orientationchange", refit);
  if (window.visualViewport) visualViewport.addEventListener("resize", refit);
  fit();

  /* ---------- timeline data ---------- */
  var CUES = slides.map(function (sl) { return JSON.parse(sl.dataset.cues || "[]"); });
  function cues(i) { return CUES[i]; }
  function dur(i) { return +slides[i].dataset.dur || 10; }
  function maxStep(i) { var m = 0; CUES[i].forEach(function (c) { m = Math.max(m, c[1]); }); return m; }
  function stepAt(i, T) { var s = 0; CUES[i].forEach(function (c) { if (c[0] <= T) s = Math.max(s, c[1]); }); return s; }
  function cueT(i, st) { var c = CUES[i].filter(function (c) { return c[1] >= st; }); return c.length ? c[0][0] : dur(i); }
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  /* ---------- sound (off unless DECK_CONFIG.sound and the build embedded it) ---------- */
  var SFX = window.__SFX || {}, SFXV = { entry: .35, pop: .45, keyboard: .4, success: .4, guard: .5, reveal: .4, monitor: .4, closing: .45 };
  function sfx(name) {
    if (!name || muted || !started || STILL || !SFX[name]) return;
    try { var a = new Audio(SFX[name]); a.volume = SFXV[name] || .4; var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }

  /* ---------- step engine ---------- */
  var H = {}, tickers = [];
  function fmt(el, v) { var dec = +(el.dataset.dec || 0), s = v.toFixed(dec); return el.dataset.sep !== undefined ? (+s).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : s; }
  function count(el, on, animate) {
    var to = +el.dataset.to; el._tok = (el._tok || 0) + 1; var tok = el._tok;
    if (!on) { el.textContent = fmt(el, 0); return; }
    if (!animate) { el.textContent = fmt(el, to); return; }
    var t0 = performance.now(), ms = +(el.dataset.ms || 1400);
    (function f() { if (el._tok !== tok) return; var k = Math.min(1, (performance.now() - t0) / ms); el.textContent = fmt(el, to * ease(k)); if (k < 1) requestAnimationFrame(f); })();
  }
  function staticState(root, st) {   // shared by live slides (instant) and print copies
    root.querySelectorAll("[data-in]").forEach(function (e) { e.classList.toggle("shown", +e.dataset.in <= st); });
    root.querySelectorAll("[data-out]").forEach(function (e) { e.classList.toggle("gone", +e.dataset.out <= st); });
    root.querySelectorAll("[data-w]").forEach(function (e) { var a = e.closest("[data-in]"); e.style.width = (!a || a.classList.contains("shown")) ? e.dataset.w + "%" : "0"; });
  }
  function apply(i, st, prev, instant) {
    var sl = slides[i], before = [];
    sl.dataset.step = st;
    sl.querySelectorAll("[data-in]").forEach(function (e) { before.push(e.classList.contains("shown")); });
    staticState(sl, st);
    sl.querySelectorAll(".cnt").forEach(function (el) {
      var a = el.closest("[data-in]"), on = !a || a.classList.contains("shown");
      var k = a ? Array.prototype.indexOf.call(sl.querySelectorAll("[data-in]"), a) : -1, was = k >= 0 ? before[k] : true;
      if (instant || STILL || on === was) count(el, on, false); else count(el, on, on);
    });
    var h = H[sl.dataset.key]; if (h && h.step) h.step(sl, st, prev, instant);
  }
  function setStep(st, instant) { var prev = step; step = st; apply(cur, st, prev, instant); }
  function enter(i) {
    if (cur >= 0 && cur !== i) { var o = slides[cur]; o.classList.remove("on"); var ho = H[o.dataset.key]; if (ho && ho.leave) ho.leave(o); }
    cur = i; var sl = slides[i]; sl.classList.add("on");
    var hn = H[sl.dataset.key]; if (hn && hn.enter) hn.enter(sl);
    if (notes) { var tpl = sl.querySelector("template.notes"); notes.innerHTML = tpl ? tpl.innerHTML : ""; }
  }
  function play(i) { enter(i); t = 0; step = 0; apply(i, 0, -1, true); playing = true; fired = 0; ui(); }
  function seek(i, T, keepPlaying) {
    enter(i); T = Math.max(0, Math.min(dur(i), T)); t = T;
    var st = stepAt(i, T); step = st; apply(i, st, -1, true);
    fired = cues(i).filter(function (c) { return c[0] <= T; }).length;
    playing = !!keepPlaying && T < dur(i); ui();
  }

  /* ---------- click-through slides (segments) ----------
     Segment = [animated slide index, first step, last step]. Slide 1 for the viewer is the cover; then one per segment. */
  var SEGS = CFG.segments || slides.map(function (_, i) { return [i, 1, 99]; });
  var NL = SEGS.length + 1, L = 0;
  function seg(l) { l = Math.max(1, Math.min(SEGS.length, l)); var s = SEGS[l - 1], i = s[0], nx = SEGS[l]; return { i: i, t0: s[1] <= 1 ? 0 : cueT(i, s[1]), t1: nx && nx[0] === i ? cueT(i, nx[1]) - .02 : dur(i) }; }
  function segOf(i, T) { var l = 0; for (var k = 1; k < NL; k++) { var g = seg(k); if (g.i === i && T >= g.t0 - .001) l = k; } return l || 1; }
  function segOfStep(i, st) { var l = 1; for (var k = 0; k < SEGS.length; k++) if (SEGS[k][0] === i && st >= SEGS[k][1]) l = k + 1; return l; }
  function segEnd() { return FREE || L < 1 ? dur(cur) : seg(L).t1; }
  function setPg() {
    if (cur < 0) return; var pg = slides[cur].querySelector(".pg"); if (!pg) return;
    var b = pg.querySelector("b"), n = pg.querySelector(".pgn"); if (b) b.textContent = Math.max(2, L + 1); if (n) n.textContent = NL;
  }
  function go(l, mode) {   // "play": play slide l from its start; "end": show it finished
    var g = seg(l); L = l; FREE = false;
    if (mode === "end") seek(g.i, g.t1, false); else if (g.t0 <= 0) play(g.i); else seek(g.i, g.t0 - .02, true);
    setPg(); ui();
  }
  function cover() { if (!startEl) return go(1, "play"); started = false; L = 0; seek(0, 0, false); startEl.style.display = ""; startEl.classList.remove("hide"); ui(); }
  function begin() { started = true; if (startEl) startEl.classList.add("hide"); L = 1; FREE = false; play(seg(1).i); setPg(); }
  function next() {
    if (!started) return begin();
    if (L >= NL - 1) { if (t < segEnd() - .05) seek(cur, segEnd(), false); return; }
    if (seg(L + 1).i === cur && Math.abs(t - seg(L).t1) < .05) { L++; playing = true; setPg(); ui(); }   // same animated slide: carry on from the hold
    else go(L + 1, "play");
  }
  function prev() {
    if (!started) return;
    if (playing && t > seg(L).t0 + 2) { go(L, "play"); return; }
    if (L <= 1) cover(); else go(L - 1, "end");
  }
  function togglePause() { if (!started) return begin(); if (t >= segEnd() - .001) { go(L, "play"); return; } playing = !playing; ui(); }

  function ui() {
    var g = L > 0 && !FREE ? seg(L) : { t0: 0, t1: cur >= 0 ? dur(cur) : 1 }, d = Math.max(.1, g.t1 - g.t0), p = started ? Math.max(0, Math.min(1, (t - g.t0) / d)) : 0;
    if (bar) bar.style.width = ((L + p) / NL * 100) + "%";
    if (scrub) scrub.style.width = (p * 100) + "%";
    var mm = function (x) { x = Math.round(x); return Math.floor(x / 60) + ":" + ("0" + x % 60).slice(-2); };
    if (ix) ix.textContent = (L + 1) + " / " + NL + "  ·  " + (L === 0 ? "cover" : mm(Math.max(0, t - g.t0)) + " / " + mm(d) + (playing ? "" : (p >= .999 ? "  ·  done" : "  ·  paused")));
    try { history.replaceState(null, "", location.pathname + location.search + (started ? "#" + (cur + 1) + "@" + Math.floor(t * 10) / 10 : "")); } catch (e) {}
  }

  var last = 0, uiT = 0;
  function loop(ts) {
    requestAnimationFrame(loop);
    var dt = last ? Math.min(DTCAP, (ts - last) / 1000) : 1 / 60; last = ts;
    if (playing && cur >= 0) {
      t = Math.min(t + dt, segEnd());
      var cs = cues(cur);
      while (fired < cs.length && cs[fired][0] <= t) { var c = cs[fired++]; if (c[1] > step) setStep(c[1], false); sfx(c[2]); }
      if (t >= segEnd()) { t = segEnd(); playing = false; }
      uiT += dt; if (uiT > .25 || !playing) { uiT = 0; ui(); }
    }
    for (var k = 0; k < tickers.length; k++) tickers[k](dt);
  }

  /* ---------- controls ---------- */
  function toggleFs() { if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); else document.exitFullscreen && document.exitFullscreen(); }
  function on(id, fn) { var b = $(id); if (b) b.onclick = fn; }
  addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (k === "ArrowRight" || k === "ArrowDown" || k === "PageDown") { e.preventDefault(); next(); }
    else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp") { e.preventDefault(); prev(); }
    else if (k === " ") { e.preventDefault(); togglePause(); }
    else if (k === "r" || k === "R") { if (started) go(L, "play"); }
    else if ((k === "m" || k === "M") && CFG.sound) { muted = !muted; var bm = $("bMute"); if (bm) bm.textContent = muted ? "Sound off" : "Sound on"; }
    else if ((k === "n" || k === "N") && notes) notes.classList.toggle("open");
    else if (k === "f" || k === "F") toggleFs();
    else if (k === "Home") { if (started) go(1, "play"); }
    else if (k === "End") { if (started) go(NL - 1, "end"); }
  });
  if (startEl) startEl.addEventListener("click", function (e) { e.stopPropagation(); begin(); });
  stage.addEventListener("click", function (e) { if (!started || e.target.closest("#notes")) return; next(); });
  on("bPrev", prev); on("bNext", next); on("bPlay", togglePause); on("bFs", toggleFs);
  on("bReplay", function () { if (started) go(L, "play"); });
  on("bMute", function () { muted = !muted; this.textContent = muted ? "Sound off" : "Sound on"; });
  on("bNotes", function () { if (notes) notes.classList.toggle("open"); });
  on("bPdf", function () { window.print(); });
  var hideT;
  function poke() { if (!ctl) return; ctl.classList.add("vis"); clearTimeout(hideT); hideT = setTimeout(function () { ctl.classList.remove("vis"); }, 2600); }
  addEventListener("mousemove", poke); addEventListener("touchstart", poke, { passive: true }); poke();

  /* ---------- helpers for hooks ---------- */
  function restart(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  function words(p) {   // wrap each word of p in <span class="w"> and return the spans (for typing effects)
    var out = [];
    Array.prototype.slice.call(p.childNodes).forEach(function walk(nd) {
      if (nd.nodeType === 3) {
        var frag = document.createDocumentFragment();
        nd.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
          else { var s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s); out.push(s); }
        });
        nd.parentNode.replaceChild(frag, nd);
      } else if (nd.nodeType === 1) Array.prototype.slice.call(nd.childNodes).forEach(walk);
    });
    return out;
  }
  /* type the words of o.p (o.w = words(o.p)) during step `at`, over `ms`; before it they are hidden, after it shown */
  function typeStep(o, st, at, fwd, ms) {
    clearInterval(o.tiv); if (!o.caret) { o.caret = document.createElement("span"); o.caret.className = "caret"; }
    if (st < at) { o.w.forEach(function (w) { w.style.visibility = "hidden"; }); if (o.caret.parentNode) o.caret.remove(); }
    else if (st === at && fwd) { var j = 0; o.w.forEach(function (w) { w.style.visibility = "hidden"; }); o.p.appendChild(o.caret);
      o.tiv = setInterval(function () { if (j < o.w.length) { o.w[j].style.visibility = "visible"; o.w[j].parentNode.insertBefore(o.caret, o.w[j].nextSibling); j++; } else clearInterval(o.tiv); }, ms / o.w.length); }
    else { o.w.forEach(function (w) { w.style.visibility = "visible"; }); if (st > at && o.caret.parentNode) o.caret.remove(); }
  }

  /* ---------- print / Save PDF: one page per click-through slide, cover first ---------- */
  var pcl = [];
  function buildPrintCopies() {
    if (startEl) { var c0 = document.createElement("section"); c0.className = "slide ponly"; c0.dataset.key = "ponly";
      var d = document.createElement("div"); d.className = "startp"; d.innerHTML = startEl.innerHTML; c0.appendChild(d); stage.insertBefore(c0, slides[0]); }
    slides.forEach(function (sl, i) {
      var mine = SEGS.filter(function (s) { return s[0] === i; });
      mine.slice(1).forEach(function (s) {   // every part but the last gets a copy frozen at its final step
        var c = sl.cloneNode(true); c.classList.add("ponly", "pclone"); c.classList.remove("on");
        c.querySelectorAll("template").forEach(function (x) { x.remove(); });
        sl.parentNode.insertBefore(c, sl); pcl.push([c, s[1] - 1, sl, i]);
      });
    });
  }
  addEventListener("beforeprint", function () {
    slides.forEach(function (sl, i) { apply(i, maxStep(i), -1, true); var b = sl.querySelector(".pg b"), n = sl.querySelector(".pg .pgn"); if (b) b.textContent = segOfStep(i, maxStep(i)) + 1; if (n) n.textContent = NL; });
    pcl.forEach(function (p) {
      var c = p[0], st = p[1]; c.dataset.step = st; staticState(c, st);
      c.querySelectorAll(".cnt").forEach(function (el) { var a = el.closest("[data-in]"); count(el, !a || a.classList.contains("shown"), false); });
      var b = c.querySelector(".pg b"), n = c.querySelector(".pg .pgn"); if (b) b.textContent = segOfStep(p[3], st) + 1; if (n) n.textContent = NL;
      var src = p[2].querySelectorAll("canvas"), dst = c.querySelectorAll("canvas");
      for (var k = 0; k < src.length && k < dst.length; k++) { try { dst[k].getContext("2d").drawImage(src[k], 0, 0, dst[k].width, dst[k].height); } catch (e) {} }
      var h = H[p[2].dataset.key]; if (h && h.print) { try { h.print(c, st); } catch (e) {} }
    });
  });
  addEventListener("afterprint", function () { slides.forEach(function (sl, i) { if (i !== cur) apply(i, 0, -1, true); }); if (cur >= 0) apply(cur, step, -1, true); setPg(); });

  /* ---------- public API ---------- */
  window.Deck = {
    hook: function (key, h) { H[key] = h; }, tickers: tickers, scale: scale, STILL: STILL, REC: REC, slides: slides,
    restart: restart, words: words, typeStep: typeStep, ease: ease,
    state: function () { return { slide: cur, step: step, t: t, playing: playing, viewerSlide: L + 1, of: NL }; }
  };
  /* for the video recorder: play one whole animated slide without stopping at segment ends */
  window.__deck = {
    n: N, dur: dur, begin: function () { begin(); FREE = true; },
    show: function (i) { started = true; FREE = true; L = segOf(i, 0); if (startEl) startEl.style.display = "none"; seek(i, 0, false); setPg(); },
    play: function (i) { started = true; FREE = true; L = segOf(i, 0); if (startEl) startEl.classList.add("hide"); play(i); setPg(); }
  };

  function start() {
    buildPrintCopies();
    slides.forEach(function (sl) { var h = H[sl.dataset.key]; if (h && h.init) { try { h.init(sl); } catch (e) { console.warn("hook init failed:", sl.dataset.key, e); } } });
    var m = (location.hash || "").match(/^#(\d+)(?:@(end|[\d.]+))?/);
    if (m) {
      started = true; if (startEl) startEl.classList.add("hide");
      var i = Math.max(0, Math.min(N - 1, +m[1] - 1)), T = m[2] === "end" ? dur(i) : (m[2] ? +m[2] : 0);
      L = segOf(i, T); seek(i, T, !STILL && T < seg(L).t1 - .05); setPg(); ui();
    } else { enter(0); apply(0, 0, -1, true); ui(); }
    requestAnimationFrame(loop);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else addEventListener("load", start);
})();
