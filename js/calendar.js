/* Ram Darbar — calendar.js : timezone-correct date maths, the Date-of-Destiny wheel, countdown and .ics export */
(function () {
  "use strict";
  var MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  var WD = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };

  /* ---------- zone maths (no libraries; uses Intl) ---------- */
  function tzOffsetMs(utcMs, tz) {
    var f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" });
    var p = {}; f.formatToParts(new Date(utcMs)).forEach(function (x) { p[x.type] = +x.value; });
    return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second) - Math.floor(utcMs / 1000) * 1000;
  }
  /** "YYYY-MM-DD" + "HH:MM" wall-clock in IANA zone `tz` → real instant (ms since epoch). */
  function zonedToUtc(dateStr, timeStr, tz) {
    var d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || ""); if (!d) return NaN;
    var t = /^(\d{1,2}):(\d{2})/.exec(timeStr || "") || [0, 0, 0];
    var guess = Date.UTC(+d[1], +d[2] - 1, +d[3], +t[1], +t[2]);
    try {
      var off = tzOffsetMs(guess, tz || "UTC");
      var res = guess - off;
      var off2 = tzOffsetMs(res, tz || "UTC");           // second pass handles DST edges
      return guess - off2;
    } catch (e) { return guess; }
  }
  function parts(dateStr) { var d = dateStr.split("-"); return { y: +d[0], m: +d[1] - 1, d: +d[2] }; }
  function weekday(dateStr) { var p = parts(dateStr); return new Date(Date.UTC(p.y, p.m, p.d)).getUTCDay(); }

  /* ---------- ICS ---------- */
  function esc(s) { return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  function fold(line) { var out = [], i = 0; while (line.length - i > 73) { out.push(line.substr(i, 73)); i += 73; } out.push(line.substr(i)); return out.join("\r\n "); }
  function utcStamp(ms) { var d = new Date(ms); return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + "T" + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + "Z"; }
  function buildICS(o) {
    var L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//InviteUtsav//RAMDARBAR//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT"];
    L.push("UID:" + utcStamp(Date.now()) + "-" + Math.random().toString(36).slice(2, 10) + "@inviteutsav");
    L.push("DTSTAMP:" + utcStamp(Date.now()));
    if (o.time) {
      var s = zonedToUtc(o.date, o.time, o.tz); L.push("DTSTART:" + utcStamp(s)); L.push("DTEND:" + utcStamp(s + (o.durationMin || 240) * 60000));
    } else {
      var p = parts(o.date), nx = new Date(Date.UTC(p.y, p.m, p.d + 1));
      L.push("DTSTART;VALUE=DATE:" + o.date.replace(/-/g, "")); L.push("DTEND;VALUE=DATE:" + nx.getUTCFullYear() + pad(nx.getUTCMonth() + 1) + pad(nx.getUTCDate()));
    }
    L.push("SUMMARY:" + esc(o.title)); if (o.location) L.push("LOCATION:" + esc(o.location)); if (o.description) L.push("DESCRIPTION:" + esc(o.description));
    L.push("END:VEVENT", "END:VCALENDAR");
    return L.map(fold).join("\r\n") + "\r\n";
  }
  function download(o, filename) {
    var blob = new Blob([buildICS(o)], { type: "text/calendar;charset=utf-8" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = (filename || "wedding") + ".ics";
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  /* ---------- countdown ---------- */
  function diff(targetMs, nowMs) {
    var ms = targetMs - nowMs, past = ms <= 0; if (past) ms = 0;
    var s = Math.floor(ms / 1000);
    return { past: past, d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
  }

  /* ---------- the wheel ---------- */
  function placeLabels(ring, labels, radiusFrac, fsFrac, W) {
    ring.innerHTML = "";
    var n = labels.length, R = radiusFrac * W / 2;
    ring.style.setProperty("--fs", (fsFrac * W).toFixed(1) + "px");
    labels.forEach(function (txt, i) {
      var b = document.createElement("b"); b.style.transform = "rotate(" + (i * 360 / n) + "deg)"; b.dataset.i = i;
      var sp = document.createElement("span"); sp.textContent = txt; sp.style.transform = "translate(-50%,-50%) translateY(-" + R.toFixed(1) + "px)";
      b.appendChild(sp); ring.appendChild(b);
    });
  }

  /**
   * mount(root, ctx)  ctx = { date, time, tz, ui:{...}, lang, onReveal }
   * root contains .wheel, [data-reveal], .countdown, [data-ics]
   */
  function mount(root, ctx) {
    var wheel = root.querySelector(".wheel"), rM = root.querySelector(".ring-month"), rD = root.querySelector(".ring-day"), rY = root.querySelector(".ring-year");
    var core = { top: root.querySelector(".wc-top"), day: root.querySelector(".wc-day"), bot: root.querySelector(".wc-bot") };
    var btn = root.querySelector("[data-reveal]"), cd = root.querySelector(".countdown"), ics = root.querySelector("[data-ics]");
    var p = parts(ctx.date), target = zonedToUtc(ctx.date, ctx.time, ctx.tz);
    var years = []; for (var k = -2; k < 10; k++) years.push(p.y + k);
    var state = { revealed: false, timer: 0 }, startAng = { m: 75, d: -40, y: 140 };

    function build() {
      var W = wheel.getBoundingClientRect().width || 320;
      var days = []; for (var i = 1; i <= 31; i++) days.push(pad(i));
      placeLabels(rM, MON, 0.697, 0.036, W); placeLabels(rD, days, 0.555, 0.03, W); placeLabels(rY, years.map(String), 0.415, 0.034, W);
      rM.style.setProperty("--sel", p.m); mark(rM, state.revealed ? p.m : -1); mark(rD, state.revealed ? p.d - 1 : -1); mark(rY, state.revealed ? 2 : -1);
    }
    function mark(ring, i) { var el = ring.querySelector('b[data-i="' + i + '"]'); if (el) el.classList.add("sel"); }
    var targets = { m: -(p.m * 30), d: -((p.d - 1) * 360 / 31), y: -(2 * 30) };
    function setStatic(a) { if (window.gsap) { gsap.set(rM, { rotation: a.m }); gsap.set(rD, { rotation: a.d }); gsap.set(rY, { rotation: a.y }); } else { rM.style.transform = "rotate(" + a.m + "deg)"; rD.style.transform = "rotate(" + a.d + "deg)"; rY.style.transform = "rotate(" + a.y + "deg)"; } }
    function showCore() {
      core.top.textContent = WD[weekday(ctx.date)]; core.day.textContent = p.d; core.bot.textContent = MON[p.m] + " " + p.y;
    }
    function reveal() {
      if (state.revealed) return; state.revealed = true; btn.disabled = true; btn.setAttribute("aria-busy", "true");
      var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      var done = function () { mark(rM, p.m); mark(rD, p.d - 1); mark(rY, 2); showCore(); btn.hidden = true; btn.removeAttribute("aria-busy"); document.documentElement.classList.add("date-revealed"); showCountdown(); if (ctx.onReveal) ctx.onReveal(); };
      if (reduce || !window.gsap) { setStatic(targets); done(); return; }
      var tl = gsap.timeline({ onComplete: done });
      tl.to(rM, { rotation: targets.m - 720, duration: 3.4, ease: "power4.inOut" }, 0)
        .to(rD, { rotation: targets.d + 1080, duration: 3.9, ease: "power4.inOut" }, 0.15)
        .to(rY, { rotation: targets.y - 360, duration: 3.1, ease: "power4.inOut" }, 0.3)
        .fromTo(core.day, { opacity: 0 }, { opacity: 1, duration: .6 }, 3.3);
      core.top.textContent = ""; core.bot.textContent = ""; core.day.textContent = "";
      tl.add(function () { showCore(); }, 3.2);
    }
    function showCountdown() {
      var foot = document.querySelector(".cd-foot");
      [cd, foot].forEach(function (el) { if (!el) return; el.classList.add("show");
        if (window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches) gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "power2.out" }); else el.style.opacity = 1; });
      cd = foot || cd; if (!cd) return;
      tick(); state.timer = setInterval(tick, 1000);
    }
    function tick() {
      var d = diff(target, Date.now()), set = function (k, v) { var e = cd.querySelector('[data-u="' + k + '"]'); if (e) e.textContent = k === "d" ? String(v) : pad(v); };
      set("d", d.d); set("h", d.h); set("m", d.m); set("s", d.s);
      var note = cd.querySelector(".cd-note");
      if (note) {
        if (d.past) { var dayEnd = target + 864e5; note.textContent = Date.now() < dayEnd ? ctx.ui.today : ctx.ui.passed; if (Date.now() >= dayEnd) { clearInterval(state.timer); } }
        else note.textContent = "";
      }
      cd.setAttribute("aria-label", d.d + " " + ctx.ui.days + " " + d.h + " " + ctx.ui.hours + " " + d.m + " " + ctx.ui.minutes);
    }
    if (btn) btn.addEventListener("click", reveal);
    if (ics && ctx.ics) ics.addEventListener("click", function () { download(ctx.ics, "wedding-save-the-date"); });
    build(); setStatic(startAng);
    var rz; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(build, 150); });
    return { reveal: reveal, destroy: function () { clearInterval(state.timer); }, state: state };
  }

  window.RVCal = { zonedToUtc: zonedToUtc, buildICS: buildICS, download: download, diff: diff, mount: mount, MON: MON, WD: WD, weekday: weekday, parts: parts };
})();
