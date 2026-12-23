/* Ram Darbar — rsvp.js : validation + WhatsApp delivery. Never reports success; a WhatsApp redirect only *prepares* the message. */
(function () {
  "use strict";
  var digits = function (s) { return String(s || "").replace(/\D/g, ""); };
  var validPhone = function (s) { var d = digits(s); return d.length >= 8 && d.length <= 15 ? d : ""; };

  /* Normalises a guest mobile the way the InviteUtsav server expects (+country code); "" when it is not a valid number. */
  function normMobile(s) {
    var m = String(s || "").replace(/[\s\-().]/g, "");
    if (/^\d{10}$/.test(m)) m = "+91" + m; else if (/^91\d{10}$/.test(m)) m = "+" + m; else if (/^\d{11,15}$/.test(m)) m = "+" + m;
    if (/^\+91/.test(m)) return /^\+91[6-9]\d{9}$/.test(m) ? m : "";
    return /^\+[1-9]\d{6,14}$/.test(m) ? m : "";
  }

  /** values: {name, attending:"yes"|"no", events:[], adults, children, message} */
  function validate(v, o) {
    var e = {};
    if (!String(v.name || "").trim()) e.name = "name";
    if (o.needMobile && !normMobile(v.mobile)) e.mobile = "mobile";
    if (v.attending !== "yes" && v.attending !== "no") e.attending = "attending";
    if (v.attending === "yes") {
      if (o.eventNames && o.eventNames.length && !(v.events && v.events.length)) e.events = "events";
      if (o.askAdults) { var a = Number(v.adults); if (!(Number.isInteger(a) && a >= 1 && a <= 50)) e.adults = "adults"; }
      if (o.askChildren && String(v.children).trim() !== "") { var c = Number(v.children); if (!(Number.isInteger(c) && c >= 0 && c <= 50)) e.children = "children"; }
    }
    if (o.needRecipient && !o.recipient) e.recipient = "recipient";
    return e;
  }
  function buildMessage(v, o) {
    var L = [];
    L.push("*" + (o.title || o.ui.rsvpTitle) + "*");
    L.push(o.ui.guestName + ": " + String(v.name).trim());
    L.push(o.ui.attendance + ": " + (v.attending === "yes" ? o.ui.accept : o.ui.decline));
    if (v.attending === "yes") {
      if (v.events && v.events.length) L.push(o.ui.events + ": " + v.events.join(", "));
      if (o.askAdults) L.push(o.ui.adults + ": " + Number(v.adults));
      if (o.askChildren) L.push(o.ui.children + ": " + (String(v.children).trim() === "" ? 0 : Number(v.children)));
    }
    if (String(v.message || "").trim()) L.push(o.ui.message + ": " + String(v.message).trim());
    return L.join("\n");
  }
  function link(phone, text) { return "https://wa.me/" + digits(phone) + "?text=" + encodeURIComponent(text); }

  function mount(form, o) {
    var status = form.querySelector(".rsvp-status"), attend = form.querySelectorAll('input[name=attending]'), yes = form.querySelectorAll(".only-yes");
    var pen = document.querySelector(".letter-pen");
    function sync() { var y = form.querySelector('input[name=attending]:checked'); yes.forEach(function (n) { n.hidden = !(y && y.value === "yes"); }); }
    attend.forEach(function (a) { a.addEventListener("change", sync); }); sync();
    form.addEventListener("focusin", function () { if (pen) pen.classList.add("writing"); }); form.addEventListener("focusout", function () { if (pen) pen.classList.remove("writing"); });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var fd = new FormData(form), sel = form.querySelector("select[name=recipient]");
      var v = { mobile: fd.get("mobile"), name: fd.get("name"), attending: fd.get("attending"), events: fd.getAll("events"), adults: fd.get("adults"), children: fd.get("children"), message: fd.get("message") };
      var hid = form.querySelector("input[name=recipient]"), recipient = validPhone(sel ? sel.value : (o.defaultPhone || (hid && hid.value)));
      var errs = validate(v, { eventNames: o.eventNames, askAdults: o.askAdults, askChildren: o.askChildren, needMobile: !!o.rest, needRecipient: false, recipient: recipient });
      form.querySelectorAll(".f").forEach(function (f) { f.classList.toggle("bad", !!errs[f.dataset.f]); });
      status.classList.remove("show");
      var first = Object.keys(errs)[0];
      if (first) { var t = form.querySelector('[data-f="' + first + '"]'); if (t) { var inp = t.querySelector("input,textarea,select"); (inp || t).focus && (inp || t).focus(); } return; }
      if (o.rest) {   // InviteUtsav dashboard: the reply is saved first, then WhatsApp is offered as a link (a window opened after a network call is blocked by browsers)
        var btn = form.querySelector("button[type=submit]"), label = btn.textContent, ids = [];
        form.querySelectorAll("input[name=events]:checked").forEach(function (i) { var id = i.getAttribute("data-eid"); if (id) ids.push(id); });
        btn.disabled = true; btn.textContent = o.ui.sending;
        var wa = recipient ? link(recipient, buildMessage(v, o)) : "", yes = v.attending === "yes";
        var say = function (msg, ok) { status.innerHTML = ""; var p0 = document.createElement("p"); p0.textContent = msg; status.appendChild(p0); if (ok && wa) { var a0 = document.createElement("a"); a0.href = wa; a0.target = "_blank"; a0.rel = "noopener"; a0.textContent = o.ui.send; a0.className = "btn"; status.appendChild(a0); } status.classList.add("show"); status.setAttribute("role", "status"); };
        fetch(o.rest.url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ website: "", form_token: o.rest.token || "", guest_name: String(v.name).trim(), guest_mobile: normMobile(v.mobile), guest_count: 1, attending: v.attending, event_ids: yes ? ids : [], event_selection: (v.events || []).join(", "), adults: yes ? Number(v.adults) || 1 : 0, children: yes ? Number(v.children) || 0 : 0, message: String(v.message || "").trim() }) })
          .then(function (r) { return r.json().then(function (b) { return { ok: r.ok, b: b }; }); })
          .then(function (x) { btn.textContent = label; if (!x.ok || !x.b.success) { btn.disabled = false; say((x.b && x.b.message) || o.ui.failed, false); return; } say(o.ui.saved, true); form.querySelectorAll(".f, .f-row, .btn[type=submit], .rsvp-note").forEach(function (n) { n.hidden = true; }); })
          .catch(function () { btn.disabled = false; btn.textContent = label; say(o.ui.failed, false); });
        return;
      }
      if (!recipient) { status.innerHTML = ""; var np = document.createElement("p"); np.textContent = o.ui.noNumber || "The family's WhatsApp number is not set up yet."; status.appendChild(np); status.classList.add("show"); status.setAttribute("role", "status"); return; }
      var text = buildMessage(v, o), url = link(recipient, text);
      var w = window.open(url, "_blank"); if (w) { try { w.opener = null; } catch (e) {} }
      status.innerHTML = "";
      var p = document.createElement("p"); p.textContent = o.ui.waOpened; status.appendChild(p);
      var a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener"; a.textContent = o.ui.waAgain; status.appendChild(a);
      status.classList.add("show"); status.setAttribute("role", "status");
      if (!w) { p.textContent = o.ui.waBlocked; }
    });
  }
  window.RVRsvp = { validate: validate, buildMessage: buildMessage, link: link, validPhone: validPhone, mount: mount };
})();
