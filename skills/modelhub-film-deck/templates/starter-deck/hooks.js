/* Per-deck behaviour. Each hook is keyed by the slide's data-key.
   step(sl, st, prev, instant) runs whenever the slide's step changes:
     fwd = the step was reached by playing forward (animate); otherwise jump straight to the final look. */
(function () {
  var D = window.Deck;

  // Slide 1: type the sentence during step 2 (3.6 s; the next cue must come later than that, see references/animation.md)
  D.hook("hook", {
    init: function (sl) { this.p = sl.querySelector(".ptext"); this.w = D.words(this.p); },
    step: function (sl, st, prev, instant) { D.typeStep(this, st, 2, !instant && prev === st - 1, 3600); }
  });

  // Closing: live 3D ModelHub mark from the film kit (needs "use3d": true). Falls back to the flat logo if WebGL is missing.
  D.hook("ask", {
    init: function (sl) {
      var MH = window.MH || {}, T = MH.THREE, K = MH.kit, canvas = sl.querySelector(".close canvas");
      if (!T || !K || !canvas) return;
      try {
        var W = canvas.width, H = canvas.height;
        var ren = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
        ren.setPixelRatio(Math.min(2, Math.max(1, (window.devicePixelRatio || 1) * D.scale())));   // never below 1x, never above 2x
        ren.setSize(W, H, false); ren.setClearColor(0, 0); canvas.style.width = W + "px"; canvas.style.height = H + "px";
        ren.outputColorSpace = T.SRGBColorSpace; ren.toneMapping = T.NeutralToneMapping; ren.toneMappingExposure = 1.12;
        var sc = new T.Scene(), cam = new T.PerspectiveCamera(30, W / H, .1, 400); cam.position.set(0, 0, 11); cam.lookAt(0, 0, 0);
        sc.add(new T.HemisphereLight(0xffffff, 0x7d8ea3, 1.25));
        var key = new T.DirectionalLight(0xfff0e0, 2.25); key.position.set(7, 11, 9); sc.add(key);
        var g = new T.Group(); sc.add(g); g.add(K.modelHubMark(4.2, .5, "white").group);
        var ring = new T.Mesh(new T.TorusGeometry(3.1, .03, 10, 140), K.basic(0xf04438, .9)); ring.position.z = -.5; g.add(ring);
        var time = 0, me = this;
        this.draw = function (dt) { time += dt; g.rotation.y = Math.sin(time * .6) * .55; g.rotation.x = Math.sin(time * .43) * .12; ren.render(sc, cam); };
        this.draw(0); sl.querySelector(".close").classList.add("has3d");
        D.tickers.push(function (dt) { if (me.live) me.draw(dt); });   // only render while the closing is on screen
      } catch (e) { console.warn("3D closing unavailable:", e); }
    },
    step: function (sl, st) { this.live = !D.STILL && st >= 5 && sl.classList.contains("on"); if (this.draw && st >= 5) this.draw(0); },
    leave: function () { this.live = false; }
  });
})();
