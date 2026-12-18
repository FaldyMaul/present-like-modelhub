/* ModelHub slides engine: plain HTML slides (no timelines, no video).
   One <section class="slide"> per slide on a fixed 1920x1080 stage that always shows whole, 16:9.
   Arrow keys, PageUp/PageDown, Home/End or the buttons move between slides; clicking a slide does nothing, so text
   can be selected and links work. Elements with class "rv" rise in, one after another, when their slide opens.
   Layouts (SLIDES_CONFIG.layout): "stage" = slide fills the window; "sidebar" = contents list on the left, title bar on top.
   Keys: N notes, F fullscreen, S sidebar. URL: file.html#7 opens slide 7; ?still turns the reveal off (screenshots). */
(function () {
  "use strict";
  var CFG = window.SLIDES_CONFIG || {};
  var stage = document.getElementById("stage"), wrap = document.getElementById("wrap");
  var slides = Array.prototype.slice.call(stage.querySelectorAll(":scope > .slide"));
  var N = slides.length, cur = -1, STILL = /[?&]still/.test(location.search);
  var $ = function (id) { return document.getElementById(id); };
  var toc = $("toc"), notes = $("notes"), ix = $("ix"), bar = $("bar"), ctl = $("ctl");
  if (STILL) document.documentElement.classList.add("still");

  /* fit the stage into the free area (the window, minus sidebar and top bar in the sidebar layout) */
  function area() {
    var d = document.documentElement, v = window.visualViewport, w = innerWidth, h = innerHeight;
    if (d.clientWidth) w = Math.min(w, d.clientWidth); if (d.clientHeight) h = Math.min(h, d.clientHeight);
    if (v && v.scale < 1.01) { w = Math.min(w, v.width); h = Math.min(h, v.height); }
    var side = document.body.classList.contains("has-side") && !document.body.classList.contains("side-off") && w >= 1100;
    document.body.classList.toggle("narrow", w < 1100);
    var left = side ? 286 : 0, top = document.body.classList.contains("has-side") ? 56 : 0, pad = document.body.classList.contains("has-side") ? 20 : 0;
    return { x: left + pad, y: top + pad, w: w - left - pad * 2, h: h - top - pad * 2 };
  }
  function fit() {
    var a = area(), s = Math.min(a.w / 1920, a.h / 1080);
    stage.style.transform = "translate(" + (a.x + (a.w - 1920 * s) / 2) + "px," + (a.y + (a.h - 1080 * s) / 2) + "px) scale(" + s + ")";
  }
  function refit() { fit(); setTimeout(fit, 150); setTimeout(fit, 500); }
  addEventListener("resize", refit); addEventListener("orientationchange", refit);
  if (window.visualViewport) visualViewport.addEventListener("resize", refit);

  /* per-slide setup: reveal order, page numbers, contents list */
  var two = function (n) { return (n < 10 ? "0" : "") + n; };
  slides.forEach(function (sl, i) {
    sl.querySelectorAll(".rv").forEach(function (e, k) { e.style.setProperty("--i", Math.min(k, 12)); });
    sl.querySelectorAll(".pg").forEach(function (pg) { pg.textContent = two(i + 1) + " / " + two(N); });
    sl.setAttribute("aria-roledescription", "slide"); sl.setAttribute("aria-label", (i + 1) + " of " + N);
  });
  if (toc) {
    var list = toc.querySelector("ol"), sec = "";
    slides.forEach(function (sl, i) {
      var title = sl.dataset.title || ((sl.querySelector("h1,h2") || {}).textContent || "Slide " + (i + 1)).trim();
      if (sl.dataset.section && sl.dataset.section !== sec) { sec = sl.dataset.section; var h = document.createElement("li"); h.className = "sec"; h.textContent = sec; list.appendChild(h); }
      var li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.innerHTML = "<i>" + two(i + 1) + "</i><span></span>"; b.lastChild.textContent = title; b.onclick = function () { go(i); };
      li.appendChild(b); list.appendChild(li); sl._toc = b;
    });
    var q = toc.querySelector("input");   // filter the contents list by title
    if (q) q.addEventListener("input", function () { var v = q.value.trim().toLowerCase();
      list.querySelectorAll("li").forEach(function (li) { li.hidden = !!v && (li.className === "sec" || li.textContent.toLowerCase().indexOf(v) < 0); }); });
  }

  function go(i) {
    i = Math.max(0, Math.min(N - 1, i)); if (i === cur) return;
    if (cur >= 0) { slides[cur].classList.remove("on"); if (slides[cur]._toc) slides[cur]._toc.classList.remove("cur"); }
    cur = i; var sl = slides[i]; sl.classList.add("on");
    if (sl._toc) { sl._toc.classList.add("cur"); sl._toc.scrollIntoView({ block: "nearest" }); }
    if (notes) { var n = sl.querySelector("aside.notes"); notes.querySelector("div").innerHTML = n ? n.innerHTML : "<p>No notes for this slide.</p>"; }
    if (ix) ix.textContent = two(i + 1) + " / " + two(N);
    if (bar) bar.style.width = ((i + 1) / N * 100) + "%";
    try { history.replaceState(null, "", location.pathname + location.search + "#" + (i + 1)); } catch (e) {}
  }
  function toggleFs() { if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); else document.exitFullscreen && document.exitFullscreen(); }
  function on(id, fn) { var b = $(id); if (b) b.onclick = fn; }
  addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;   // typing in the search box does not move slides
    var k = e.key;
    if (k === "ArrowRight" || k === "ArrowDown" || k === "PageDown" || k === " ") { e.preventDefault(); go(cur + 1); }
    else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp") { e.preventDefault(); go(cur - 1); }
    else if (k === "Home") go(0); else if (k === "End") go(N - 1);
    else if ((k === "n" || k === "N") && notes) notes.classList.toggle("open");
    else if (k === "f" || k === "F") toggleFs();
    else if ((k === "s" || k === "S") && toc) { document.body.classList.toggle("side-off"); refit(); }
  });
  on("bPrev", function () { go(cur - 1); }); on("bNext", function () { go(cur + 1); }); on("bFs", toggleFs);
  on("bNotes", function () { if (notes) notes.classList.toggle("open"); });
  on("bSide", function () { document.body.classList.toggle("side-off"); refit(); });
  on("bPdf", function () { window.print(); });
  /* swipe on touch screens */
  var x0 = null; addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 60) go(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
  var hideT; function poke() { if (!ctl) return; ctl.classList.add("vis"); clearTimeout(hideT); hideT = setTimeout(function () { ctl.classList.remove("vis"); }, 2600); }
  addEventListener("mousemove", poke); addEventListener("touchstart", poke, { passive: true }); poke();
  addEventListener("hashchange", function () { var m = location.hash.match(/^#(\d+)/); if (m) go(+m[1] - 1); });

  window.Slides = { go: go, state: function () { return { slide: cur + 1, of: N }; } };
  function start() { fit(); var m = location.hash.match(/^#(\d+)/); go(m ? +m[1] - 1 : 0); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else addEventListener("load", start);
})();
