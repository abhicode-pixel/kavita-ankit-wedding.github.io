/* ==========================================================================
   Ram Darbar — animations.js
   Hero scenes · scroll camera · envelope sequence · petals · section motion (GSAP + ScrollTrigger)
   Only transform / opacity / clip-path are animated.
   ========================================================================== */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var IMG = (window.RD_BASE||"assets/")+"images/opt/";
  var opts = { lite: false, reduce: false };
  var heroCtx = null, secCtx = null, heroMode = null, observers = [], petalSprite = null, petalRigs = [];
  var mqDesk = matchMedia("(min-width:1024px) and (min-aspect-ratio:5/4)");

  /* ---------- Petals (one shared, tiny canvas engine) ---------- */
  function loadPetal(cb) {
    if (petalSprite) return cb(petalSprite);
    var i = new Image(); i.onload = function () { petalSprite = i; cb(i); }; i.src = IMG + "flower-petal-crop-160.webp";
  }
  function petals(canvas, o) {
    if (!canvas || opts.reduce) return null;
    o = o || {}; var count = opts.lite ? Math.ceil((o.count || 12) / 2) : (o.count || 12);
    var ctx = canvas.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 1.5), W = 0, H = 0, P = [], raf = 0, visible = false, last = 0;
    function size() { var r = canvas.getBoundingClientRect(); W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function make(init) { return { x: Math.random() * W, y: init ? Math.random() * H : -30, s: (o.size || 16) * (.6 + Math.random() * .8), r: Math.random() * 6.28, vr: (Math.random() - .5) * .02, vy: .25 + Math.random() * .45, ph: Math.random() * 6.28, sw: 12 + Math.random() * 26, a: .55 + Math.random() * .4, vx: .12 + Math.random() * .2 }; }
    function frame(t) {
      raf = 0; if (!visible || document.hidden) return; var dt = Math.min(48, t - last || 16); last = t; ctx.clearRect(0, 0, W, H);
      P.forEach(function (p) {
        p.y += p.vy * dt * .06; p.x += (Math.sin(p.ph + t * .0006) * .25 + p.vx) * dt * .05; p.r += p.vr * dt * .06;
        if (p.y > H + 30 || p.x > W + 40) Object.assign(p, make(false), { x: Math.random() * W * .9 - 20 });
        ctx.save(); ctx.globalAlpha = p.a; ctx.translate(p.x + Math.sin(p.ph + t * .0012) * p.sw * .3, p.y); ctx.rotate(p.r); ctx.scale(1, .55 + Math.abs(Math.sin(p.r * 1.3)) * .45);
        ctx.drawImage(petalSprite, -p.s / 2, -p.s / 2, p.s, p.s * .8); ctx.restore();
      });
      raf = requestAnimationFrame(frame);
    }
    function run() { if (!raf && visible && petalSprite) raf = requestAnimationFrame(frame); }
    loadPetal(function () { size(); for (var i = 0; i < count; i++) P.push(make(true)); run(); });
    var io = new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) { last = 0; run(); } }, { threshold: 0 }); io.observe(canvas);
    var rz = function () { size(); }; addEventListener("resize", rz);
    var rig = { sec: !!o.sec, destroy: function () { io.disconnect(); removeEventListener("resize", rz); cancelAnimationFrame(raf); } }; petalRigs.push(rig); return rig;
  }

  /* ---------- Ambient pause (animations only run while their scene is on screen) ---------- */
  function watchAmbient(sel) {
    $$(sel).forEach(function (el) {
      var io = new IntersectionObserver(function (e) { el.classList.toggle("anim-off", !e[0].isIntersecting); }, { rootMargin: "80px" }); io.observe(el); observers.push(io);
    });
  }

  /* ---------- Hero scene ---------- */
  function skyHTML() { var t = '<img src="' + IMG + 'royal-sky-tile-' + (opts.lite || innerWidth < 1024 ? 1100 : 1882) + '.webp" alt="" aria-hidden="true" decoding="async" fetchpriority="high">'; return '<div class="sky" data-l="sky"><div class="sky-track">' + t + t + t + t + "</div></div>"; }
  function L(name, w, cls, attrs) { return '<img class="' + cls + '" data-l="' + attrs + '" src="' + IMG + name + "-" + w + '.webp" alt="" aria-hidden="true" decoding="async">'; }
  function CW(img, side) { return '<div class="cw curtain-' + side.charAt(0) + ' ' + side + '">' + img + '</div>'; }
  function BW(img, c) { return '<div class="bird ' + (c || '') + '">' + img + '</div>'; }
  function buildHero() {
    var stage = $("#heroStage"), desk = mqDesk.matches; heroMode = desk ? "desk" : "mob";
    if (heroCtx) { heroCtx.revert(); heroCtx = null; } petalRigs = petalRigs.filter(function (r) { if (r.sec) return true; r.destroy(); return false; });
    var h = skyHTML();
    if (!desk && (opts.lite || opts.reduce)) {
      // complete mobile palace background as the fallback composition
      h += '<img class="hl" data-l="facade" style="object-position:50% 70%" src="' + IMG + 'royal-estate-hero-941.webp" alt="" aria-hidden="true" decoding="async">';
    } else if (!desk) {
      h += '<img class="dk dk-wing wl" data-l="wing" src="' + IMG + 'akshardham-temple.png" alt="" aria-hidden="true" decoding="async"><img class="dk dk-wing wr" data-l="wing" src="' + IMG + 'akshardham-temple.png" alt="" aria-hidden="true" decoding="async"><img class="dk dk-facade" data-l="facade" src="' + IMG + 'akshardham-temple.png" alt="" aria-hidden="true" decoding="async">' + BW(L("flying-birds-crop", 560, "", "birds")) + L("marble-floor", 941, "hl", "floor") + L("garden-left", 941, "hl", "gl") + L("garden-right", 941, "hl", "gr") +
        L("foreground-arch", 941, "hl", "arch") + CW(L("curtain-left", 941, "hl", "cl"), "l") + CW(L("curtain-right", 941, "hl", "cr"), "r");
    } else {
      var fl = ""; for (var i = 0; i < 5; i++) fl += '<img src="' + IMG + 'marble-floor-crop-941.webp" alt="" aria-hidden="true" decoding="async">';
      h += '<img class="dk dk-wing wl" data-l="wing" src="' + IMG + 'akshardham-temple.png" alt="" aria-hidden="true" decoding="async"><img class="dk dk-wing wr" data-l="wing" src="' + IMG + 'akshardham-temple.png" alt="" aria-hidden="true" decoding="async"><img class="dk dk-facade" data-l="facade" src="' + IMG + 'akshardham-temple.png" alt="" aria-hidden="true" decoding="async">' + BW(L("flying-birds-crop", 560, "", "birds"), "dk") +
        '<div class="dk dk-floor" data-l="floor">' + fl + "</div>" + '<img class="dk dk-gl" data-l="gl" src="' + IMG + 'garden-left-crop-560.webp" alt="" aria-hidden="true" decoding="async"><img class="dk dk-gr" data-l="gr" src="' + IMG + 'garden-right-crop-560.webp" alt="" aria-hidden="true" decoding="async">' +
        '<img class="dk dk-arch" data-l="arch" src="' + IMG + 'foreground-arch-wide-941.webp" alt="" aria-hidden="true" decoding="async">' +
        CW('<img data-l="cl" src="' + IMG + 'curtain-left-crop-490.webp" alt="" aria-hidden="true" decoding="async">', "l dk") + CW('<img data-l="cr" src="' + IMG + 'curtain-right-crop-506.webp" alt="" aria-hidden="true" decoding="async">', "r dk");
    }
    h += '<div class="hero-fade"></div><div class="hero-glow" data-l="glow"></div>';
    var copy = $("#heroCopy"), home = $("#heroPin"); if (copy && copy.parentNode !== home) home.insertBefore(copy, $("#heroScroll"));   // rebuilds: bring the title back before the stage is replaced
    stage.innerHTML = h; stage.className = "hero-stage " + heroMode;
    var fac = $('[data-l="facade"]', stage);
    if (copy && fac && !(opts.lite || opts.reduce) && (desk || $('[data-l="floor"]', stage))) { stage.insertBefore(copy, fac); copy.classList.add("behind"); } else if (copy) copy.classList.remove("behind");   // title sits BEHIND the palace so it can rise from behind it
    petals($("#heroPetals"), { count: 12, size: 17 });
    heroScroll();
  }
  function heroScroll() {
    var L_ = function (n) { return $('[data-l="' + n + '"]'); }, desk = heroMode === "desk";
    if (opts.reduce) { $("#heroScroll").style.display = "none"; return; }
    heroCtx = gsap.context(function () {
      // transform origins per layer (camera vanishing point ≈ centre of the arch opening)
      var org = desk ? { arch: "50% 58%", facade: "50% 100%", floor: "50% 100%", gl: "0% 100%", gr: "100% 100%" } : { arch: "50% 60%", facade: "50% 66%", floor: "50% 100%", gl: "0% 100%", gr: "100% 100%" };
      Object.keys(org).forEach(function (k) { var e = L_(k); if (e) gsap.set(e, { transformOrigin: org[k] }); });
      var layered = !desk && !!L_("floor");   // mobile layered scene (not the single-image fallback)
      if (layered) {                          // palace stands whole on the courtyard: shrink it onto the floor's horizon, push the floor down
        gsap.set(L_("facade"), { xPercent: -50, transformOrigin: "50% 100%" }); gsap.set(".dk-wing", { xPercent: -50, transformOrigin: "50% 100%" }); gsap.set(".dk-wing.wr", { rotationY: 180 }); gsap.set(L_("floor"), { yPercent: 26.8 });
        gsap.set(L_("gl"), { scale: .66 }); gsap.set(L_("gr"), { scale: .66 });
      }
      if (desk) { gsap.set(L_("facade"), { xPercent: -50 }); gsap.set(L_("arch"), { xPercent: -50 }); gsap.set(".dk-wing", { xPercent: -50, transformOrigin: "50% 100%" }); gsap.set(".dk-wing.wr", { rotationY: 180 }); }
      var tl = gsap.timeline({ defaults: { ease: "none" } });
      // RamayanaMandir: no zoom-through. The hero is not pinned - it simply scrolls up with the page,
      // while the temple, courtyard and wings grow by at most 10% as they leave.
      var open0 = desk ? 8 : 27; opts.open0 = open0;
      if (L_("cl")) gsap.set(L_("cl"), { xPercent: -open0 });
      if (L_("cr")) gsap.set(L_("cr"), { xPercent: open0 });
      if (L_("facade")) tl.to(L_("facade"), { scale: 1.1 }, 0);
      if (desk || layered) tl.to(".dk-wing", { scale: 1.1 }, 0);
      if (L_("floor")) tl.to(L_("floor"), { scale: 1.1 }, 0);
      if (L_("sky")) tl.to(L_("sky"), { yPercent: -6 }, 0);
      // on scroll the curtains draw back and the flowers slide out to the sides (hidden by the end of the hero)
      if (L_("cl")) tl.to(L_("cl"), { xPercent: -100 }, 0);
      if (L_("cr")) tl.to(L_("cr"), { xPercent: 100 }, 0);
      if (L_("gl")) tl.to(L_("gl"), { xPercent: -70 }, 0);
      if (L_("gr")) tl.to(L_("gr"), { xPercent: 70 }, 0);
      tl.to("#heroScroll", { opacity: 0, duration: .15 }, 0);
      // once "scroll to enter" has faded, the empty floor strip under the stairs closes up so the next section follows directly
      tl.to("#hero", { marginBottom: function () { return -Math.round(innerHeight * (desk ? 0 : .13)); }, duration: .15 }, 0);
      ScrollTrigger.create({ animation: tl, trigger: "#hero", start: "top top", end: "bottom top", scrub: .7, invalidateOnRefresh: true });
      // parallax feel from a slight pointer drift on desktop
      if (desk && matchMedia("(hover:hover)").matches) {
        var xs = ["facade", "gl", "gr", "arch"].map(function (k) { return [L_(k), k === "arch" ? 8 : k === "facade" ? 6 : 14]; });
        $("#heroPin").addEventListener("pointermove", function (e) { var nx = e.clientX / innerWidth - .5; xs.forEach(function (p) { gsap.to(p[0], { x: -nx * p[1], duration: 1.2, ease: "power2.out", overwrite: "auto" }); }); });
      }
    });
  }
  /** Names appear through a refined mask reveal once the royal entrance is shown */
  function heroEntrance(instant) {
    var names = $$("#heroNames .ln > span");
    names.forEach(function (s) { if (!s.dataset.split) { var t = s.textContent; s.textContent = ""; s.dataset.split = 1; t.split("").forEach(function (c) { var e = document.createElement("span"); e.className = "ch"; e.style.display = "inline-block"; e.textContent = c === " " ? " " : c; s.appendChild(e); }); s.setAttribute("aria-hidden", "true"); } });
    if (instant || opts.reduce) { gsap.set(["#heroEyebrow", "#heroMeta", "#heroScroll"], { opacity: 1 }); return; }
    var tl = gsap.timeline({ delay: .15 }), o0 = opts.open0 || 0;
    // the silk curtains start drawn together, then part to reveal the palace
    tl.fromTo('[data-l="cl"]', { xPercent: 0 }, { xPercent: -o0, duration: 3.2, ease: "power3.inOut", immediateRender: false }, .1)
      .fromTo('[data-l="cr"]', { xPercent: 0 }, { xPercent: o0, duration: 3.2, ease: "power3.inOut", immediateRender: false }, .1)
      .from(".hero-stage", { scale: 1.08, duration: 3, ease: "power2.out", clearProps: "transform" }, 0)
      .from(".hero-copy.behind #heroEyebrow, .hero-copy.behind #heroNames", { y: innerHeight * .36, opacity: 0, duration: 2.6, ease: "power3.out", stagger: .12 }, .9)
      .from(".hero-copy:not(.behind) #heroEyebrow", { opacity: 0, y: 14, duration: 1.1, ease: "power2.out" }, .35)
      .from(".hero-copy:not(.behind) #heroNames .ch", { yPercent: 118, opacity: 0, duration: 1.25, ease: "power4.out", stagger: { each: .055, from: "start" } }, .55)
      .from("#heroMeta > *", { opacity: 0, y: 16, duration: 1, stagger: .18, ease: "power2.out" }, 1.5)
      .from("#heroScroll", { opacity: 0, duration: 1 }, 2.4);
  }

  /* ---------- Envelope ---------- */
  function openEnvelope(o) {
    var intro = $("#intro"), env = $("#env"), seal = $("#seal"), sl = $(".seal-l"), sr = $(".seal-r"), rib = $("#ribbon"), flap = $("#flap"), paper = $("#paper"), glow = $(".intro-glow"), hint = $("#sealHint");
    seal.classList.remove("idle"); seal.disabled = true; hint.style.animation = "none"; hint.style.opacity = 1; $("#introSkip").hidden = true;
    var finished = false;
    function finish(fast) {
      if (finished) return; finished = true; o.reveal && o.reveal();
      gsap.to(intro, { opacity: 0, duration: fast ? .5 : 1.4, ease: "power2.inOut", onComplete: function () { o.done && o.done(); } });
    }
    if (o.skip) { gsap.set(glow, { opacity: 1 }); finish(true); return; }
    var tl = gsap.timeline();
    var W = env.offsetWidth, vw = innerWidth, vh = innerHeight;
    if (o.reduce) {                                     // gentle fades, no 3D motion
      tl.to([seal, rib, hint], { opacity: 0, duration: .4 }).set(flap, { rotationX: -180, opacity: 0 }).set(paper, { y: -W * .3 }, 0).to(env, { opacity: 0, duration: .5 }, .2);
      tl.add(function () { liftPaper(0.6); }, .3); return;
    }
    // 1 · seal separates, ribbon loosens
    tl.to(hint, { opacity: 0, duration: .3 }, 0)
      // the wax seal stays whole: it swells slightly, then lifts away intact
      .to(seal, { scale: 1.12, duration: .45, ease: "power2.out" }, 0)
      .to(seal, { y: "-=90", scale: 1.3, opacity: 0, duration: 1.3, ease: "power2.in" }, .45)
      // ribbon loosens: a soft lift, then the two halves part from the centre and drift away
      .to(rib, { y: "-5%", scaleY: 1.06, duration: .55, ease: "sine.inOut" }, .45)
      .to(".rib-half.rl", { x: "-78%", y: "10%", rotation: -5, opacity: 0, duration: 1.5, ease: "power2.inOut" }, .95)
      .to(".rib-half.rr", { x: "78%", y: "10%", rotation: 5, opacity: 0, duration: 1.5, ease: "power2.inOut" }, .95)
      // 2 · flap opens upward in true 3D
      .to(flap, { rotationX: -180, duration: 1.5, ease: "power2.inOut" }, 1.6)
      .set(flap, { zIndex: 1 }, 2.3)
      .to(env, { y: Math.min(vh * .06, 50), duration: 1.5, ease: "power2.inOut" }, 1.6);
    // 3 · paper slides out of the pocket
    var rect = env.getBoundingClientRect(), pTop = rect.top + rect.height * .30;
    var slide = Math.max(W * .2, Math.min(W * .88, pTop - Math.max(28, vh * .05) + 10));
    tl.to(paper, { y: -slide, duration: 1.7, ease: "power2.inOut" }, 3.0)
      .add(function () { liftPaper(1.5); }, 4.9);

    function liftPaper(dur) {
      var r = paper.getBoundingClientRect(), fs = getComputedStyle(env).fontSize;
      paper.style.fontSize = fs; intro.appendChild(paper);
      gsap.set(paper, { position: "fixed", left: r.left, top: r.top, width: r.width, height: r.height, margin: 0, x: 0, y: 0, zIndex: 20, transformOrigin: "50% 50%", clearProps: "" });
      var tw = Math.min(vw * .9, vh * .88 * (1060 / 1484)), s = tw / r.width, dx = vw / 2 - (r.left + r.width / 2), dy = vh / 2 - (r.top + r.height / 2);
      gsap.set(paper, { x: 0, y: 0 });
      var t2 = gsap.timeline();
      t2.to(paper, { x: dx, y: dy, scale: s, duration: dur, ease: "power3.inOut" }, 0)
        .to(env, { y: "+=" + vh * .5, opacity: 0, duration: dur * .8, ease: "power2.in" }, 0)
        ;paper.classList.add("lifted");
      t2.add(function () {
        var go = function () { intro.removeEventListener("click", go); next.kill(); transition(); };
        intro.addEventListener("click", go); var next = gsap.delayedCall(o.reduce ? 1.6 : 2.8, go);
      }, ">");
      function transition() {
        if (finished) return;
        var t3 = gsap.timeline();
        t3.to(glow, { opacity: 1, duration: .9, ease: "power2.in" }, 0).to(paper, { opacity: 0, scale: "+=0.08", duration: .9, ease: "power2.in" }, 0);
        t3.add(function () { finish(false); }, .85);
      }
    }
  }

  /* ---------- Section motion ---------- */
  function setupSections() {
    teardownSections();
    secCtx = gsap.context(function () {
      var reduceM = opts.reduce;
      if (!reduceM) {
        // generic reveals
        var rv = $$(".rv"); gsap.set(rv, { opacity: 0, y: 34 });
        ScrollTrigger.batch(rv, { start: "top 90%", once: true, onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: .12, overwrite: true }); } });
        $$(".rv-stagger").forEach(function (g) { var ch = Array.prototype.slice.call(g.children); gsap.set(ch, { opacity: 0, y: 30 }); ScrollTrigger.create({ trigger: g, start: "top 88%", once: true, onEnter: function () { gsap.to(ch, { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: .16 }); } }); });
        $$(".rv-mask").forEach(function (m) {
          var img = m.querySelector("img:not(.pf)"); gsap.set(m, { opacity: 0 });
          ScrollTrigger.create({ trigger: m, start: "top 88%", once: true, onEnter: function () { gsap.to(m, { opacity: 1, duration: 1.2, ease: "power2.out" }); gsap.fromTo(m, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.5, ease: "power3.inOut", clearProps: "clipPath" }); if (img) gsap.from(img, { scale: 1.18, duration: 1.8, ease: "power3.out" }); } });
        });
        // blessings — art drifts slowly; Ganesh Ji stays perfectly still
        if ($(".bless-img")) gsap.fromTo(".bless-img", { yPercent: -3 }, { yPercent: 3, ease: "none", scrollTrigger: { trigger: ".bless-art", start: "top bottom", end: "bottom top", scrub: true } });
        // couple — independent portrait / text depth on desktop
        gsap.matchMedia().add("(min-width:1024px)", function () {
          $$(".person").forEach(function (p) { gsap.fromTo(p.querySelector(".portrait"), { yPercent: 6 }, { yPercent: -6, ease: "none", scrollTrigger: { trigger: p, start: "top bottom", end: "bottom top", scrub: true } }); gsap.fromTo(p.querySelector(".tx"), { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: p, start: "top bottom", end: "bottom top", scrub: true } }); });
        });
        if ($(".couple-bg")) gsap.fromTo(".couple-bg img", { yPercent: -4, scale: 1.06 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: ".couple", start: "top bottom", end: "bottom top", scrub: true } });
        // story photos
        $$(".ch-photo img").forEach(function (i) { gsap.fromTo(i, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: i.parentNode, start: "top bottom", end: "bottom top", scrub: true } }); });
        // corridor — camera glides toward the vanishing point
        var corr = $(".corr");
        if (corr) {
          var ctl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: corr, start: "top top", end: "bottom bottom", scrub: .6 } });
          ctl.fromTo(".corr-frame", { scale: 1 }, { scale: 2.15 }, 0).fromTo(".corr .lantern", { scale: 1, yPercent: 0 }, { scale: 1.9, yPercent: 8, stagger: .05 }, 0).fromTo(".corr-shade", { opacity: 0 }, { opacity: 1, duration: .5 }, .5)
            .fromTo(".corr-line", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .3 }, .45);
          gsap.set(".corr-frame", { transformOrigin: "52% 44%" });
        }
        // ceremonies
        $$(".ev-art img").forEach(function (i) { gsap.fromTo(i, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: i.parentNode, start: "top bottom", end: "bottom top", scrub: true } }); });
        $$(".ev-link i").forEach(function (l) { gsap.fromTo(l, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: l.parentNode, start: "top 90%", end: "bottom 60%", scrub: true } }); });
        // mandap — slow camera push + golden bloom toward the sacred union
        var m = $(".mandap-art");
        if (m) {
          gsap.fromTo(".mandap-img", { scale: 1 }, { scale: 1.12, ease: "none", scrollTrigger: { trigger: m, start: "top 80%", end: "bottom top", scrub: .6 } });
          gsap.fromTo(".m-bloom", { opacity: 0 }, { opacity: .85, ease: "power1.in", scrollTrigger: { trigger: ".mandap-copy.right", start: "bottom 85%", end: "bottom 30%", scrub: true } });
          gsap.from(".m-flames .fl, .m-halo", { opacity: 0, duration: 2.2, ease: "power2.out", scrollTrigger: { trigger: m, start: "top 70%", once: true } });
        }
        // closing
        if ($(".close-bg img")) gsap.fromTo(".close-bg img", { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".close", start: "top bottom", end: "bottom bottom", scrub: true } });
      }
      // lazy images change section heights after setup: keep every trigger position honest
      var rfT = 0; if (!window.__rvLoadRefresh) { window.__rvLoadRefresh = 1; document.addEventListener("load", function (e) { if (e.target && e.target.tagName === "IMG" && e.target.closest && e.target.closest("#sections")) { clearTimeout(rfT); rfT = setTimeout(function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); }, 250); } }, true); }
      var cp = $("#closePetals"); if (cp) petals(cp, { count: 10, size: 15, sec: true }); var kp = $("#corrPetals"); if (kp) petals(kp, { count: 12, size: 18, sec: true });
      watchAmbient(".bless-art, .mandap-art, .corr, .close");
      if (window.RVJourney) RVJourney.setup(opts);
    });
  }
  function teardownSections() {
    if (secCtx) { secCtx.revert(); secCtx = null; }
    observers.forEach(function (o) { o.disconnect(); }); observers = [];
    petalRigs = petalRigs.filter(function (r) { if (r.sec) { r.destroy(); return false; } return true; });
  }

  function setup(o) {
    opts = Object.assign(opts, o || {}); gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
    buildHero(); setupSections();
    var t; addEventListener("resize", function () { clearTimeout(t); t = setTimeout(function () { var m = mqDesk.matches ? "desk" : "mob"; if (m !== heroMode) { buildHero(); ScrollTrigger.refresh(); } }, 250); });
    watchAmbient("#hero");
  }
  window.RVAnim = { setup: setup, setupSections: setupSections, teardownSections: teardownSections, openEnvelope: openEnvelope, heroEntrance: heroEntrance, refreshHeroText: function () { gsap.set(["#heroEyebrow", "#heroMeta"], { opacity: 1, y: 0 }); }, petals: petals };
})();
