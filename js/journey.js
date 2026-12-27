/* Ram Darbar · The Sacred Journey — cinematic scroll choreography for everything after the date reveal.
   Called by animations.js inside the section gsap.context (so it is reverted with the sections). */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function ensureWorld(small) {
    var w = $("#world"); if (w) return w;
    var base = (window.RD_BASE||"assets/")+"images/opt/", z = small ? "560" : "941";
    w = document.createElement("div"); w.className = "world"; w.id = "world"; w.setAttribute("aria-hidden", "true");
    w.innerHTML = '<div class="w-day"><img alt="" decoding="async" src="' + base + 'silk-background-' + z + '.webp"></div><div class="w-night"><img alt="" decoding="async" src="' + base + 'palace-night-' + z + '.webp"></div>';
    document.body.insertBefore(w, $("#site")); return w;
  }

  function setup(opts) {
    var G = window.gsap, ST = window.ScrollTrigger; if (!G || !ST) return;
    var reduce = !!opts.reduce, small = Math.min(innerWidth, innerHeight) <= 700;
    document.documentElement.classList.toggle("reduce-motion", reduce);
    var world = ensureWorld(small), night = $(".w-night", world);

    // world visibility + day->night fade are computed straight from the scroll position
    // (robust to resizes, fast jumps and late image loads, unlike cached trigger positions)
    var secs = $("#sections"), nightStart = $("#celebrations") || $("#mandap"), ticking = false;
    function sync() {
      ticking = false;
      var vh = innerHeight || 800;
      if (secs) { var r = secs.getBoundingClientRect(); world.classList.toggle("on", r.top < vh * .85 && r.bottom > 0); }
      // the brown Celebrations band is plain CSS on #celebrations (no scroll-driven colour change)
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(sync); } }
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
    addEventListener("load", req);
    if (window.ResizeObserver && secs) new ResizeObserver(req).observe(secs);
    sync();
    if (reduce) return;

    // gold threads draw themselves between sections, ending in a jewel
    $$(".sec-div").forEach(function (d) {
      var t = $(".thread", d), k = $(".knot", d);
      G.fromTo(t, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: d, start: "top 92%", end: "bottom 62%", scrub: true } });
      G.set(k, { rotation: 45, scale: 0 });
      G.to(k, { scale: 1, duration: .6, ease: "back.out(2.4)", scrollTrigger: { trigger: d, start: "bottom 72%", toggleActions: "play none none reverse" } });
    });

    // families — names step forward; garlands drift
    $$(".fam-side").forEach(function (s) { G.from($$(".sn", s), { letterSpacing: ".22em", opacity: 0, duration: 1.4, ease: "power3.out", stagger: .15, scrollTrigger: { trigger: s, start: "top 82%", once: true } }); });
    $$(".fam-garland").forEach(function (g) { G.fromTo(g, { y: -30 }, { y: 70, ease: "none", scrollTrigger: { trigger: ".fam", start: "top bottom", end: "bottom top", scrub: true } }); });

    // couple — portraits glide against the ghost initials
    $$(".person").forEach(function (p) {
      G.fromTo($(".ghost", p), { yPercent: 12, opacity: .5 }, { yPercent: -12, opacity: 1, ease: "none", scrollTrigger: { trigger: p, start: "top bottom", end: "bottom top", scrub: true } });
      G.fromTo($(".portrait", p), { yPercent: 5 }, { yPercent: -5, ease: "none", scrollTrigger: { trigger: p, start: "top bottom", end: "bottom top", scrub: true } });
      G.from($(".tx", p), { y: 60, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: p, start: "top 55%", once: true } });
    });

    // story — chapters run top to bottom; each one rises into view as you scroll (no sideways pinning)
    $$(".story .chapter").forEach(function (c) {
      var im = $(".ch-arch img", c);
      G.from(c, { y: 50, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 82%", once: true } });
      if (im) G.fromTo(im, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true } });
    });

    // the gateway: an arched door in the page that the camera walks through
    var gate = $(".gate");
    if (gate) {
      var arch = $(".gate-arch"), gl = $(".gate-line");
      G.set(arch, { transformOrigin: "50% 58%" });
      var gt = G.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: gate, start: "top top", end: "bottom bottom", scrub: .6 } });
      if (gl) gt.to(gl, { yPercent: -40, opacity: 0, duration: .35, ease: "power1.in" }, .1);
      gt.to(arch, { scale: function () { return Math.max(innerWidth / arch.offsetWidth, innerHeight / arch.offsetHeight) * 2.4; }, duration: 1, ease: "power2.in" }, 0);
    }

    // celebrations — the letter deck
    var dt = null;   // letters are shown by default (no scroll-driven deck)
    if (dt) {
      var cards = $$(".lt", dt), N = cards.length, cnt = $(".deck-count b"), last = 0;
      cards.forEach(function (c, i) { G.set(c, { transformPerspective: 1400, zIndex: i + 1, yPercent: i ? 135 : 0, rotationX: i ? 38 : 0, rotationZ: i ? (i % 2 ? 7 : -7) : -1.2, opacity: i ? 0 : 1 }); });
      var tl = G.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: dt, start: "top top", end: "bottom bottom", scrub: .7,
        onUpdate: function (s) { var k = Math.min(N, Math.round(s.progress * (N - 1)) + 1); if (k !== last) { last = k; cnt.textContent = k < 10 ? "0" + k : k; } } } });
      for (var i = 1; i < N; i++) (function (i) {
        var prev = cards.slice(0, i);
        tl.to(cards[i], { yPercent: 0, rotationX: 0, rotationZ: (i % 2 ? 1.4 : -1.4), opacity: 1, duration: 1 }, i - 1)
          .to(prev, { scale: function (j) { return 1 - (i - j) * .05; }, yPercent: function (j) { return -(i - j) * 3.2; }, rotationZ: function (j) { return (j % 2 ? 1 : -1) * (1.2 + (i - j) * 1.1); }, opacity: function (j) { return Math.max(0, 1 - (i - j) * .28); }, duration: 1 }, i - 1);
      })(i);
      tl.to({}, { duration: .35 });   // a short rest on the final letter
    }

    // mandap — the sacred window rises and the scene breathes
    var ma = $(".mandap-art");
    if (ma) {
      G.fromTo(ma, { yPercent: 8, scale: .94 }, { yPercent: -4, scale: 1, ease: "none", scrollTrigger: { trigger: ma, start: "top bottom", end: "bottom top", scrub: true } });
      var mi = $(".mandap-img", ma); if (mi) G.fromTo(mi, { scale: 1.02 }, { scale: 1.16, ease: "none", scrollTrigger: { trigger: ma, start: "top 85%", end: "bottom 10%", scrub: .6 } });
    }
    // closing — the palace rises into its own watermark
    var cp = $(".c-palace");
    if (cp) G.fromTo(cp, { yPercent: 16 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".close", start: "top bottom", end: "bottom bottom", scrub: true } });
  }

  window.RVJourney = { setup: setup };
})();
