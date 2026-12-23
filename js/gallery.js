/* Ram Darbar — gallery.js : 3D coverflow, swipe/keyboard, lightbox, categories, autoplay, and the film popup */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduce = function () { return matchMedia("(prefers-reduced-motion: reduce)").matches; };

  /* ---------- Lightbox ---------- */
  var lb = { el: $("#lightbox"), img: $("#lbImg"), cap: $("#lbCap"), list: [], i: 0, opener: null, onClose: null };
  function lbShow() {
    var it = lb.list[lb.i]; if (!it) return;
    lb.img.src = it.src; lb.img.alt = it.caption || ""; lb.cap.textContent = it.caption || "";
    var multi = lb.list.length > 1; $("#lbPrev").hidden = $("#lbNext").hidden = !multi;
    var nx = lb.list[lb.i + 1]; if (nx) { var pre = new Image(); pre.src = nx.src; }
  }
  function lbOpen(list, i, opener, onClose) {
    lb.list = list; lb.i = i; lb.opener = opener; lb.onClose = onClose; lbShow();
    lb.el.hidden = false; requestAnimationFrame(function () { lb.el.classList.add("open"); }); document.documentElement.style.overflow = "hidden"; $("#lbClose").focus();
  }
  function lbClose() {
    lb.el.classList.remove("open"); document.documentElement.style.overflow = "";
    setTimeout(function () { if (!lb.el.classList.contains("open")) lb.el.hidden = true; }, 380);
    if (lb.opener && lb.opener.focus) lb.opener.focus(); if (lb.onClose) lb.onClose(lb.i);
  }
  function lbGo(d) { lb.i = (lb.i + d + lb.list.length) % lb.list.length; lbShow(); }
  $("#lbClose").addEventListener("click", lbClose); $("#lbPrev").addEventListener("click", function () { lbGo(-1); }); $("#lbNext").addEventListener("click", function () { lbGo(1); });
  lb.el.addEventListener("click", function (e) { if (e.target === lb.el) lbClose(); });
  document.addEventListener("keydown", function (e) {
    if (lb.el.classList.contains("open")) { if (e.key === "Escape") lbClose(); else if (e.key === "ArrowLeft") lbGo(-1); else if (e.key === "ArrowRight") lbGo(1); }
    if (fb.el.classList.contains("open") && e.key === "Escape") filmClose();
  });
  (function swipe(el, left, right) {
    var x0 = null; el.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    el.addEventListener("pointerup", function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) (dx < 0 ? left : right)(); });
    el.addEventListener("pointercancel", function () { x0 = null; });
  })(lb.el, function () { lbGo(1); }, function () { lbGo(-1); });

  /* ---------- Swipeable photo stack (torn-paper cards) ---------- */
  function mount(root, cfg) {
    var photos = [];
    (cfg.categories || []).forEach(function (c) { (c.photos || []).forEach(function (p) { if (p && p.src) photos.push(p); }); });
    var stage = $(".ga-stage", root), count = $(".ga-count", root);
    if (!stage || !photos.length) return {};
    var front = $(".ga-front", stage), back = $(".ga-back", stage), shown = 0, startX = 0, curX = 0, t0 = 0, dragging = false, animating = false, moved = false;
    function setCard(card, i) { var p = photos[(i + photos.length) % photos.length]; var im = card.querySelector("img"); im.src = p.src; im.alt = p.caption || ""; }
    function setCount() { if (count) count.textContent = (shown + 1) + " / " + photos.length; }
    function setDrag(x) {
      var w = Math.max(stage.clientWidth, 1), pr = Math.min(Math.abs(x) / w, 1); curX = x;
      front.style.setProperty("--ga-x", x + "px"); front.style.setProperty("--ga-r", (-1.4 + (x / w) * 9) + "deg"); front.style.setProperty("--ga-s", 1 - pr * .08);
      back.style.setProperty("--ga-bs", .965 + pr * .035); back.style.setProperty("--ga-br", (2.6 - pr * 2.6) + "deg");
    }
    function clearDrag() { ["--ga-x", "--ga-r", "--ga-s"].forEach(function (k) { front.style.removeProperty(k); }); ["--ga-bs", "--ga-br"].forEach(function (k) { back.style.removeProperty(k); }); }
    function cycle(dir) {
      if (animating) return; animating = true; dragging = false;
      var out = front, inc = back, dist = Math.max(stage.clientWidth * 1.25, 520);
      out.classList.remove("dragging"); out.style.setProperty("--ga-ex", dir * dist + "px"); out.style.setProperty("--ga-er", dir * 11 + "deg"); out.classList.add("exiting");
      inc.style.removeProperty("--ga-bs"); inc.style.removeProperty("--ga-br");
      setTimeout(function () {
        out.classList.add("resetting"); out.classList.remove("ga-front", "exiting"); out.classList.add("ga-back");
        out.style.removeProperty("--ga-ex"); out.style.removeProperty("--ga-er");
        inc.classList.add("resetting"); inc.classList.remove("ga-back"); inc.classList.add("ga-front"); clearDrag();
        front = inc; back = out; shown = (shown + (dir === 0 ? 0 : 1) + photos.length) % photos.length;
        setCard(back, shown + 1); setCount();
        requestAnimationFrame(function () { requestAnimationFrame(function () { out.classList.remove("resetting"); inc.classList.remove("resetting"); animating = false; }); });
      }, reduce() ? 20 : 730);
    }
    setCard(front, 0); setCard(back, 1); setCount();
    var hint = $(".ga-hint", root);
    function cue() { if (hint) hint.classList.add("done"); }
    stage.addEventListener("pointerdown", function (e) { if (animating || e.button !== 0) return; startX = e.clientX; curX = 0; t0 = Date.now(); dragging = true; moved = false; front.classList.add("dragging"); stage.setPointerCapture(e.pointerId); });
    stage.addEventListener("pointermove", function (e) { if (!dragging || animating) return; setDrag(e.clientX - startX); if (Math.abs(curX) > 6) moved = true; });
    function finish(e) {
      if (!dragging || animating) return; dragging = false;
      if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
      var v = curX / Math.max(Date.now() - t0, 1), commit = Math.abs(curX) > stage.clientWidth * .2 || Math.abs(v) > .55;
      if (commit && curX !== 0) { cue(); cycle(curX < 0 ? -1 : 1); }
      else { front.classList.remove("dragging"); clearDrag(); if (!moved) { cue(); cycle(-1); } }
    }
    stage.addEventListener("pointerup", finish); stage.addEventListener("pointercancel", finish);
    stage.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); cue(); cycle(e.key === "ArrowLeft" ? 1 : -1); } });
    return { step: function (d) { cycle(d < 0 ? 1 : -1); }, get index() { return shown; }, setPlaying: function () {} };
  }

  /* ---------- Film popup ---------- */
  var fb = { el: $("#filmbox"), frame: $("#filmFrame"), opener: null, hooks: {} };
  function filmOpen(film, opener, hooks) {
    fb.hooks = hooks || {}; fb.opener = opener; if (fb.hooks.open) fb.hooks.open();
    fb.frame.className = "film-frame" + (film.orientation === "portrait" ? " portrait" : "");
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(film.youtubeId) + "?autoplay=1&rel=0&playsinline=1&modestbranding=1";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.title = film.title || "Wedding film";
    fb.frame.innerHTML = ""; fb.frame.appendChild(f);
    fb.el.hidden = false; requestAnimationFrame(function () { fb.el.classList.add("open"); }); document.documentElement.style.overflow = "hidden"; $("#filmClose").focus();
  }
  function filmClose() {
    if (!fb.el.classList.contains("open")) return;
    fb.el.classList.remove("open"); fb.frame.innerHTML = ""; document.documentElement.style.overflow = "";
    setTimeout(function () { if (!fb.el.classList.contains("open")) fb.el.hidden = true; }, 380);
    if (fb.opener && fb.opener.focus) fb.opener.focus(); if (fb.hooks.close) fb.hooks.close();
  }
  $("#filmClose").addEventListener("click", filmClose); fb.el.addEventListener("click", function (e) { if (e.target === fb.el) filmClose(); });

  window.RVGallery = { mount: mount, lightbox: { open: lbOpen, close: lbClose }, filmOpen: filmOpen, filmClose: filmClose };
})();
