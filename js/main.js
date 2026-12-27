/* ==========================================================================
   Ram Darbar — main.js
   Boot · config · i18n · section rendering · loader/envelope flow · music · navigation
   Customer data lives ONLY in wedding-data.js.
   ========================================================================== */
(function () {
  "use strict";
  var D = window.WEDDING_DATA || {}, A = window.RVAnim, Cal = window.RVCal;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- UI strings ---------- */
  var UI = {
    en: { tagline: "An Eternal Celebration of Love", tapSeal: "Tap the seal", skip: "Skip", enter: "Scroll to enter", weddingOf: "The Wedding of", invited: "You are invited",
      together: "Together with their families", pleasure: "request the pleasure of your company", loading: "Loading", sealLabel: "Break the wax seal to open the invitation",
      nav: { home: "Home", date: "Wedding Date", celebrations: "Celebrations", gallery: "Gallery", venue: "Venue", rsvp: "RSVP" }, menu: "Open navigation", top: "Back to top", mute: "Mute music", unmute: "Play music", lang: "हिं", langLabel: "Change language",
      bless: "Divine Blessings", destiny: "Save the Date", destinyH: "", reveal: "Reveal the date", addCal: "Add to calendar", days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds", saveDate: "Save the date",
      today: "Today is the day — the celebrations are underway.", passed: "The celebrations have taken place — thank you for your blessings.",
      families: "With the blessings of our elders", familiesH: "", bride: "Bride", groom: "Groom", couple: "Meet the Bride and Groom", coupleH: "",
      story: "How It Began", storyH: "", cel: "Celebrations", celH: "", dress: "Dress code", ladies: "Ladies", men: "Gentlemen", directions: "Get directions", addEvent: "Add to calendar", toMandap: "Continue to the sacred ceremony",
      mandap: "The Wedding", mandapH: "", gallery: "Gallery", galleryH: "", prev: "Previous", next: "Next", play: "Play slideshow", pause: "Pause slideshow",
      film: "Wedding Film", filmH: "Watch our <em>story</em>", watch: "Play film", venue: "Your Royal Destination", venueH: "Welcome to <em>our venue</em>", stay: "Accommodation", checkin: "Check-in", checkout: "Check-out", hosp: "Hospitality contacts", travel: "Travel guidance",
      rsvp: "RSVP", rsvpH: "", rsvpTitle: "Wedding RSVP", guestName: "Your name", mobile: "Mobile number (WhatsApp)", saved: "Thank you! Your RSVP has been received.", sending: "Sending…", failed: "We could not send your reply. Please try again.", attendance: "Will you attend?", accept: "Joyfully accepting", decline: "Regretfully declining", events: "Celebrations you will attend", adults: "Adults", children: "Children", message: "A message for the couple", send: "Send reply on WhatsApp", sendTo: "Send your reply to", rsvpWho: "For any assistance",
      err: { name: "Please tell us your name.", mobile: "Please enter a valid mobile number.", attending: "Please choose one.", events: "Please select at least one celebration.", adults: "Enter a number between 1 and 50.", children: "Enter a number between 0 and 50." },
      youAreInvited: "You are warmly invited to", dateL: "Date", timeL: "Time", locL: "Location", tba: "To be announced", dateHidden: "Revealed with the wedding date", noNumber: "Thank you! The family\u2019s WhatsApp number is being added \u2014 please check back shortly, or reply to your host directly.", waNote: "Your reply opens in WhatsApp — please press Send there to deliver it.", waOpened: "WhatsApp has opened with your reply ready. Your reply is not delivered until you press Send in WhatsApp.", waAgain: "Open WhatsApp again", waBlocked: "Your browser blocked the WhatsApp window. Use the link below, then press Send in WhatsApp.",
      close: "With Love and Gratitude", crafted: "Crafted by InviteUtsav", relatives: "With warm regards from", thanks: "With love and gratitude" },
    hi: { tagline: "प्रेम का शाश्वत उत्सव", tapSeal: "मुहर को स्पर्श करें", skip: "छोड़ें", enter: "प्रवेश के लिए स्क्रॉल करें", weddingOf: "शुभ विवाह", invited: "आप सादर आमंत्रित हैं",
      together: "अपने परिवारों के संग", pleasure: "आपको सादर आमंत्रित करते हैं", loading: "लोड हो रहा है", sealLabel: "निमंत्रण खोलने के लिए मुहर तोड़ें",
      nav: { home: "मुख्य", date: "विवाह तिथि", celebrations: "समारोह", gallery: "गैलरी", venue: "स्थल", rsvp: "उत्तर" }, menu: "नेविगेशन खोलें", top: "ऊपर जाएँ", mute: "संगीत बंद करें", unmute: "संगीत चलाएँ", lang: "EN", langLabel: "भाषा बदलें",
      bless: "दिव्य आशीर्वाद", destiny: "नियति की तिथि", destinyH: "सितारों में <em>लिखी</em>", reveal: "तिथि प्रकट करें", addCal: "कैलेंडर में जोड़ें", days: "दिन", hours: "घंटे", minutes: "मिनट", seconds: "सेकंड", saveDate: "तिथि सुरक्षित करें",
      today: "आज वही दिन है — उत्सव आरंभ हो चुका है।", passed: "उत्सव संपन्न हुआ — आपके आशीर्वाद के लिए धन्यवाद।",
      families: "परिवार", familiesH: "कृतज्ञता और <em>हर्ष</em> के साथ", bride: "वधू", groom: "वर", couple: "वर-वधू से मिलें", coupleH: "दो आत्माएँ, <em>एक</em> कथा",
      story: "हमारी सुंदर यात्रा", storyH: "यह कैसे <em>आरंभ</em> हुआ", cel: "विवाह समारोह", celH: "आनंद का <em>शाही</em> क्रम", dress: "परिधान", ladies: "महिलाएँ", men: "पुरुष", directions: "मार्ग देखें", addEvent: "कैलेंडर में जोड़ें", toMandap: "पवित्र विवाह की ओर",
      mandap: "पावन विवाह मंडप", mandapH: "जहाँ दो <em>एक</em> होते हैं", gallery: "सदा के क्षण", galleryH: "सहेजे हुए <em>पल</em>", prev: "पिछला", next: "अगला", play: "स्लाइडशो चलाएँ", pause: "स्लाइडशो रोकें",
      film: "विवाह फ़िल्म", filmH: "हमारी <em>कहानी</em> देखें", watch: "फ़िल्म चलाएँ", venue: "आपका शाही गंतव्य", venueH: "हमारे <em>स्थल</em> पर स्वागत", stay: "आवास", checkin: "चेक-इन", checkout: "चेक-आउट", hosp: "आतिथ्य संपर्क", travel: "यात्रा मार्गदर्शन",
      rsvp: "एक व्यक्तिगत उत्तर", rsvpH: "कृपया <em>उत्तर</em> दें", rsvpTitle: "विवाह RSVP", guestName: "आपका नाम", mobile: "मोबाइल नंबर (WhatsApp)", saved: "धन्यवाद! आपका उत्तर मिल गया है।", sending: "भेजा जा रहा है…", failed: "उत्तर नहीं भेजा जा सका। कृपया फिर प्रयास करें।", attendance: "क्या आप पधारेंगे?", accept: "सहर्ष स्वीकार", decline: "खेद सहित असमर्थ", events: "आप जिन समारोहों में आएँगे", adults: "वयस्क", children: "बच्चे", message: "वर-वधू के लिए संदेश", send: "WhatsApp पर उत्तर भेजें", sendTo: "उत्तर भेजें", rsvpWho: "किसी भी सहायता के लिए",
      err: { name: "कृपया अपना नाम बताएँ।", mobile: "कृपया सही मोबाइल नंबर दें।", attending: "कृपया एक विकल्प चुनें।", events: "कृपया कम से कम एक समारोह चुनें।", adults: "1 से 50 के बीच संख्या दें।", children: "0 से 50 के बीच संख्या दें।" },
      waNote: "आपका उत्तर WhatsApp में खुलेगा — कृपया वहाँ Send दबाकर भेजें।", waOpened: "आपके उत्तर के साथ WhatsApp खुल गया है। जब तक आप WhatsApp में Send नहीं दबाते, उत्तर नहीं पहुँचेगा।", waAgain: "WhatsApp फिर खोलें", waBlocked: "आपके ब्राउज़र ने WhatsApp विंडो रोक दी। नीचे दिए लिंक से खोलें, फिर Send दबाएँ।",
      close: "प्रेम और कृतज्ञता सहित", crafted: "Crafted by InviteUtsav", relatives: "सस्नेह", thanks: "प्रेम और कृतज्ञता सहित" }
  };
  var SHLOKA = ["वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।", "निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥"];
  var MSHLOKA = ["मङ्गलं भगवान् विष्णुः मङ्गलं गरुडध्वजः।", "मङ्गलं पुण्डरीकाक्षः मङ्गलाय तनो हरिः॥"];

  /* ---------- helpers ---------- */
  var langs = (D.languages && D.languages.available && D.languages.available.length) ? D.languages.available : ["en"];
  var lang = store.get("rv_lang"); if (langs.indexOf(lang) < 0) lang = (D.languages && D.languages.default) || langs[0] || "en";
  var T = function () { return UI[lang] || UI.en; };
  function tx(v) { if (v == null) return ""; if (typeof v === "string") return v; if (typeof v === "object" && !Array.isArray(v)) return v[lang] || v.en || v[Object.keys(v)[0]] || ""; return String(v); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var X = function (v) { return esc(tx(v)); };
  var has = function (v) { return !!String(tx(v)).trim(); };
  var list = function (a) { return Array.isArray(a) ? a : []; };
  var IMGDIR = (window.RD_BASE||"assets/")+"images/opt/";
  function src(n, w) { return IMGDIR + n + "-" + w + ".webp"; }
  function pic(n, o) {
    o = o || {}; var w1 = o.w1 || 560, w2 = o.w2 || 941;
    return '<img class="' + (o.cls || "") + '" src="' + src(n, w1) + '" srcset="' + src(n, w1) + " " + w1 + "w, " + src(n, w2) + " " + w2 + 'w" sizes="' + (o.sizes || "100vw") + '" alt="' + esc(o.alt || "") + '" loading="' + (o.eager ? "eager" : "lazy") + '" decoding="async"' + (o.alt ? "" : ' aria-hidden="true"') + ">";
  }
  var mono1 = function (n) { var s = String(n || "").trim(); return s ? s.charAt(0).toUpperCase() : ""; };

  /* ---------- derived couple data ---------- */
  var C = D.couple || {}, B = C.bride || {}, G = C.groom || {}, W = D.wedding || {};
  var bName = B.name || B.fullName || "", gName = G.name || G.fullName || "";
  var firstIsBride = (C.firstNamed || "bride") !== "groom";
  var n1 = firstIsBride ? bName : gName, n2 = firstIsBride ? gName : bName;
  var initials = (C.monogram && String(C.monogram).trim()) || (mono1(n1) + mono1(n2));
  var hasDate = /^\d{4}-\d{2}-\d{2}$/.test(W.date || "");
  var namesLine = n1 && n2 ? n1 + " & " + n2 : (n1 || n2);

  function fmtDate(ds, o) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ds || "")) return "";
    var p = ds.split("-"); try { return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-GB", Object.assign({ timeZone: "UTC" }, o)).format(new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]))); } catch (e) { return ds; }
  }
  function fmtTime(ts) {
    var m = /^(\d{1,2}):(\d{2})/.exec(ts || ""); if (!m) return ""; var h = +m[1], ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + m[2] + " " + ap;
  }
  var LONG = { day: "numeric", month: "long", year: "numeric" }, SHORT = { weekday: "short", day: "numeric", month: "short" };

  var sectionOrder = (D.sections && D.sections.length ? D.sections : []).filter(function (s) { return s && s.visible !== false; }).map(function (s) { return s.id; });
  var events = list(D.events).filter(function (e) { return e && e.visible !== false && (has(e.name) || has(e.type)); });
  var mandapEvent = events.filter(function (e) { return e.type === "wedding"; })[0] || null;
  var showMandap = !!mandapEvent && sectionOrder.indexOf("mandap") >= 0;

  /* ---------- event themes ---------- */
  var THEME = {
    "ganesh-sthapana": { bg: "#f6e6c4", ink: "#3a2a1a", ac: "#a5701f", tint: "rgba(255,170,60,.45)", img: "ganesh-sthapana", name: "Ganesh Sthapana" },
    mehendi: { bg: "#e5e8d3", ink: "#2c3426", ac: "#5C6853", tint: "rgba(92,104,83,.5)", img: "mehendi", name: "Mehendi" },
    haldi: { bg: "#f8e6a4", ink: "#47370e", ac: "#a37900", tint: "rgba(255,200,40,.45)", img: "haldi", name: "Haldi" },
    sangeet: { bg: "#ead0cb", ink: "#3d2025", ac: "#67200d", tint: "rgba(103,32,13,.45)", img: "sangeet", name: "Sangeet" },
    baraat: { bg: "#f1d5b8", ink: "#40221a", ac: "#9a4a2c", tint: "rgba(190,80,40,.4)", img: "baraat", name: "Baraat" },
    wedding: { bg: "#f0d9c6", ink: "#3a1f1b", ac: "#67200d", tint: "rgba(103,32,13,.4)", img: "wedding-mandap", name: "Wedding" },
    reception: { bg: "#2b2330", ink: "#f1e6d4", ac: "#e7cb92", tint: "rgba(60,40,110,.5)", img: "reception", name: "Reception" },
    other: { bg: "#efe2c8", ink: "#4A2C18", ac: "#C08A2E", tint: "rgba(192,138,46,.4)", img: "royal-garden", name: "" }
  };

  /* ---------- small builders ---------- */
  function head(kicker, h, light) { return '<div class="center rv"><span class="kicker">' + esc(kicker) + '</span>' + (h ? '<h2 class="h2">' + h + "</h2>" : "") + "</div>"; }
  function divider(cls) { return '<img class="divider ' + (cls || "") + ' rv" src="' + src("royal-divider", 1000) + '" alt="" aria-hidden="true" loading="lazy" decoding="async" width="1000" height="334">'; }
  function mapsLink(url, address) {
    if (url) return url; if (address) return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address); return "";
  }
  function lanternSVG(cls, left, h) {
    return '<div class="lantern ' + cls + '" style="left:' + left + ';width:' + (h || "") + '" aria-hidden="true"><svg viewBox="0 0 60 130"><line x1="30" y1="0" x2="30" y2="16" stroke="#C08A2E" stroke-width="1.5"/><path d="M21 16h18l5 9H16z" fill="#C08A2E"/><path d="M17 25h26l4 9-4 50H17l-4-50z" fill="#E9CF96" fill-opacity=".55" stroke="#C08A2E" stroke-width="1.6"/><ellipse class="lt-glow" cx="30" cy="56" rx="11" ry="19" fill="#FFD27A"/><ellipse cx="30" cy="58" rx="4" ry="9" fill="#FFF3D0"/><path d="M14 84h32l-5 11H19z" fill="#C08A2E"/><path d="M30 95v16M26 111h8" stroke="#C08A2E" stroke-width="1.6" stroke-linecap="round"/></svg></div>';
  }
  function diya(cls, flames) {
    return '<div class="' + cls + '"><div class="diya-wrap"><div class="flame-glow"></div>' + pic("brass-diya-crop", { w1: 320, w2: 560, sizes: "120px", alt: "" }) + '<i class="flame"></i></div></div>';
  }
  function eventWhenH(e) { var d = fmtDate(e.date, SHORT), t = fmtTime(e.time); return (d ? '<span class="dt-lock">' + esc(d) + (t ? " · " : "") + "</span>" : "") + esc(t); }   // dates stay hidden until the guest reveals the wedding date
  function eventWhen(e) { var d = fmtDate(e.date, SHORT), t = fmtTime(e.time); return [d, t].filter(Boolean).join(" · "); }
  function attire(e) {
    var rows = [];
    if (has(e.dressCode)) rows.push("<div><dt>" + esc(T().dress) + "</dt><dd>" + X(e.dressCode) + "</dd></div>");
    if (has(e.ladies)) rows.push("<div><dt>" + esc(T().ladies) + "</dt><dd>" + X(e.ladies) + "</dd></div>");
    if (has(e.men)) rows.push("<div><dt>" + esc(T().men) + "</dt><dd>" + X(e.men) + "</dd></div>");
    return rows.length ? '<dl class="ev-attire rv">' + rows.join("") + "</dl>" : "";
  }
  function eventActions(e, idx) {
    var out = "", m = mapsLink(e.mapUrl, ""); if (m) out += '<a class="link" href="' + esc(m) + '" target="_blank" rel="noopener">' + esc(T().directions) + "</a>";
    if (/^\d{4}-\d{2}-\d{2}$/.test(e.date || "")) out += '<button type="button" class="link" data-ics-ev="' + idx + '">' + esc(T().addEvent) + "</button>";
    return out ? '<div class="ev-actions rv">' + out + "</div>" : "";
  }

  /* ---------- section renderers (return "" to hide) ---------- */
  var R = {};
  R.blessings = function () {
    var b = D.blessings || {}, show = b.showShloka !== false;
    if (!show && !has(b.familyBlessing) && !has(b.invitationWording)) return "";
    var deities =
      '<div class="b-deities-clean rv">' +
        '<figure class="b-sacred-frame"><div class="b-arch"><img src="images/client/swaminarayan.jpg" alt="Bhagwan Swaminarayan &amp; Gunatitanand Swami" loading="lazy" decoding="async"></div><figcaption>Akshar-Purushottam Maharaj</figcaption></figure>' +
        '<figure class="b-sacred-frame"><div class="b-arch"><img src="images/client/guru-maharaj.jpg" alt="HDH Mahant Swami Maharaj" loading="lazy" decoding="async"></div><figcaption>HDH Mahant Swami Maharaj</figcaption></figure>' +
      '</div>';
    var copy = '<div class="bless-copy"><span class="kicker rv">' + esc(T().bless) + "</span>";
    if (show) copy += '<p class="shloka rv" lang="sa"><span>' + SHLOKA[0] + "</span><span>" + SHLOKA[1] + "</span></p>" + (has(b.translation) ? '<p class="shloka-tr rv">' + X(b.translation) + "</p>" : "");
    copy += '<div class="rv" style="width:120px;height:1px;background:linear-gradient(90deg,transparent,var(--gold),transparent);margin:18px auto;"></div>';
    if (has(b.familyBlessing)) copy += '<p class="bless-text rv" style="font-size:1.35em;font-style:italic;color:var(--maroon)">' + X(b.familyBlessing) + "</p>";
    if (has(b.invitationWording)) copy += '<p class="bless-text rv">' + X(b.invitationWording) + "</p>";
    copy += "</div>";
    return '<section class="sec bless" id="blessings" data-sec="blessings">' + deities + copy + "</section>";
  };
  R.date = function () {
    if (!hasDate) return "";
    var ui = T();
    var wheel = '<div class="wheel rv"><img class="wbase" src="' + src("calendar-wheel", 941) + '" alt="" aria-hidden="true" loading="lazy" decoding="async">' +
      '<div class="ring ring-month" aria-hidden="true"></div><div class="ring ring-day" aria-hidden="true"></div><div class="ring ring-year" aria-hidden="true"></div>' +
      '<div class="wheel-gate" aria-hidden="true"></div><div class="wheel-core" aria-live="polite"><span class="wc-top">' + esc(ui.saveDate) + '</span><span class="wc-day"></span><span class="wc-bot"></span></div></div>';
    var full = fmtDate(W.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + (fmtTime(W.time) ? " · " + fmtTime(W.time) : "");
    return '<section class="sec date" id="date" data-sec="date"><div class="wrap center">' + head(ui.destiny, ui.destinyH) + wheel +
      '<p class="sr-only">' + esc(full) + '</p><div class="date-actions rv"><button type="button" class="btn ghost" data-reveal>' + esc(ui.reveal) + "</button></div>" +
      '<div class="countdown" role="timer"><p class="date-full">' + esc(full) + '</p><div class="date-actions" style="margin-top:18px"><button type="button" class="btn ghost" data-ics>' + esc(ui.addCal) + "</button></div>" +
      '</div></div></section>';
  };

  R.families = function () {
    var F = D.families || {}, ui = T();
    var names = function (a) { return list(a).filter(Boolean).map(function (n) { return "<span>" + esc(n) + "</span>"; }).join('<i class="fw-and">&amp;</i>'); };
    var person = function (s, rel) {
      s = s || {}; if (!has(s.fullName)) return "";
      var gp = list(s.grandparents).filter(Boolean), pr = list(s.parents).filter(Boolean);
      return '<div class="fw-person rv"><h3 class="fw-name">' + esc(s.fullName) + "</h3>" +
        (pr.length && s.showParents ? '<p class="fw-rel">' + esc(s.parentsLabel || "") + '</p><p class="fw-par">' + names(pr) + "</p>" : "") +
        (gp.length ? '<p class="fw-rel">' + esc(s.grandLabel || "") + '</p><p class="fw-par">' + names(gp) + "</p>" : "") + "</div>";
    };
    var gp = person(F.groom), bp = person(F.bride);
    if (!gp && !bp) return "";
    var h = '<section class="sec fam" id="families" data-sec="families"><div class="wrap narrow fam-words">' + head(ui.families, ui.familiesH);
    if (has(F.opening)) h += '<p class="fw-open rv">' + X(F.opening) + "</p>";
    var hostSide = firstIsBride ? (F.bride || {}) : (F.groom || {}), guestSide = firstIsBride ? (F.groom || {}) : (F.bride || {}), hp = list(hostSide.parents).filter(Boolean);
    if (hp.length) h += '<p class="fw-par fw-hosts rv">' + names(hp) + "</p>";
    if (has(F.inviteLine)) h += '<p class="fw-line rv">' + X(F.inviteLine) + "</p>";
    h += person(hostSide) + '<div class="rv" style="width:120px;height:1px;background:linear-gradient(90deg,transparent,var(--gold),transparent);margin:16px auto;"></div>';
    h += '<p class="fw-weds rv">' + esc(F.weds || "Weds") + "</p>" + person(guestSide);
    if (has(F.closing)) h += '<div class="rv" style="width:120px;height:1px;background:linear-gradient(90deg,transparent,var(--gold),transparent);margin:16px auto;"></div>' + '<p class="fw-close rv">' + X(F.closing) + "</p>";
    return h + "</div></section>";
  };

  R.couple = function () {
    var ui = T(), people = [{ p: B, role: ui.bride, key: "bride" }, { p: G, role: ui.groom, key: "groom" }].filter(function (x) { return x.p && (x.p.name || x.p.fullName || x.p.photo); });
    if (!people.length) return "";
    if (!firstIsBride) people.reverse();
    var card = function (x, i) {
      var p = x.p, nm = p.name || p.fullName, ph = p.photo ? '<div class="ph"><img src="' + esc(p.photo) + '" alt="' + esc(nm) + '" loading="lazy" decoding="async"></div>' : '<div class="ph empty" aria-hidden="true">' + esc(mono1(nm)) + "</div>";
      return '<article class="person' + (i % 2 ? " rev" : "") + '"><span class="ghost" aria-hidden="true">' + esc(mono1(nm)) + '</span><div class="portrait rv-mask">' + ph + '<img class="pf" src="' + src("portrait-frame", 560) + '" alt="" aria-hidden="true" loading="lazy" decoding="async"></div><div class="tx"><span class="kicker role rv">' + esc(x.role) + "</span><h3 class=\"rv\">" + esc(nm) + "</h3>" +
        (p.fullName && p.fullName !== nm ? '<p class="full rv">' + esc(p.fullName) + "</p>" : "") + '<div class="rv" style="width:120px;height:1px;background:linear-gradient(90deg,transparent,var(--gold),transparent);margin:16px auto;"></div>' + "</div></article>";
    };
    return '<section class="sec couple" id="couple" data-sec="couple"><div class="couple-head">' + head(ui.couple, ui.coupleH) + '</div><div class="pair">' + people.map(card).join("") + "</div></section>";
  };

  R.story = function () {
    var S = list(D.story).filter(function (s) { return s && (has(s.title) || has(s.text) || has(s.year)); }); if (!S.length) return "";
    var ui = T();
    return '<section class="story" id="story" data-sec="story" style="--n:' + S.length + '"><div class="story-track"><div class="story-sticky"><div class="story-head">' + head(ui.story, ui.storyH) + '<h2 class="sr-only">' + esc(ui.story) + '</h2></div><div class="story-rail">' + S.map(function (s, i) {
      return '<article class="chapter' + (s.photo ? "" : " no-photo") + '">' + (has(s.year) ? '<div class="ch-year" aria-hidden="true">' + X(s.year) + "</div>" : "") +
        (s.photo ? '<div class="ch-arch"><img src="' + esc(s.photo) + '" alt="' + esc(tx(s.title)) + '" loading="lazy" decoding="async"></div>' : "") +
        '<div class="ch-text">' + (has(s.title) ? "<h3>" + X(s.title) + "</h3>" : "") + (has(s.text) ? "<p>" + X(s.text) + "</p>" : "") + "</div></article>";
    }).join("") + '</div><div class="story-bar" aria-hidden="true"><i></i></div></div></div></section>';
  };

  R.corridor = function () { return ""; };   // removed: no gateway/corridor between the story and the celebrations

  R.celebrations = function () {
    var ui = T(), seq = events.filter(function (e) { return !(showMandap && e === mandapEvent); });
    if (!seq.length) return "";
    var n = seq.length, cards = seq.map(function (e, i) {
      var th = THEME[e.type] || THEME.other, nm = tx(e.name) || th.name;
      var row = function (k, v, cls) { return v ? '<div class="em-row' + (cls ? " " + cls : "") + '"><dt>' + esc(k) + "</dt><dd>" + v + "</dd></div>" : ""; };
      var dress = [has(e.dressCode) ? X(e.dressCode) : "", has(e.ladies) ? "<small>" + esc(ui.ladies) + ":</small> " + X(e.ladies) : "", has(e.men) ? "<small>" + esc(ui.men) + ":</small> " + X(e.men) : ""].filter(Boolean).join("<br>");
      var hasD = !!fmtDate(e.date, SHORT);
      /* a row the customer left empty is simply not shown (no "To be announced" lines) */
      var meta = (hasD ? row(ui.dateL, esc(fmtDate(e.date, LONG))) : "") + row(ui.timeL, fmtTime(e.time) ? esc(fmtTime(e.time)) : "") + row(ui.dress, dress) + row(ui.locL, has(e.venue) ? '<strong class="loc-name">' + X(e.venue) + "</strong>" + (has(e.address) ? '<span class="loc-addr">' + X(e.address) + "</span>" : "") : "");
      return '<article class="lt" data-ev="' + esc(e.type || "other") + '"><div class="ev-frame">' + (e.image ? '<div class="ev-round"><img src="' + esc(e.image) + '" alt="" loading="lazy" decoding="async"></div>' : '') + '<h3>' + esc(nm) + "</h3>" +
        (has(e.description) ? '<p class="ev-desc">' + X(e.description) + "</p>" : "") + (meta ? '<dl class="ev-meta">' + meta + "</dl>" : "") + eventActions(e, events.indexOf(e)) + "</div></article>";
    }).join("");
    return '<section class="cel deck" id="celebrations" data-sec="celebrations" style="--n:' + n + '"><div class="cel-head">' + head(ui.cel, ui.celH) + '</div><div class="deck-track"><div class="deck-sticky"><div class="deck-count" aria-hidden="true"><b>01</b><i></i><span>' + (n < 10 ? "0" + n : n) + '</span></div><div class="deck-stage">' + cards + "</div></div></div></section>";
  };

  R.mandap = function () {
    if (!showMandap) return "";
    var e = mandapEvent, ui = T(), nm = tx(e.name) || ui.mandap;
    var art = '<div class="mandap-art"><div class="mandap-img">' + pic("wedding-mandap", { cls: "bg", sizes: "(min-width:1024px) 560px, 100vw" }) + '<div class="m-halo"></div>' +
      pic("havan-kund-crop", { cls: "m-kund", w1: 560, w2: 941, sizes: "(min-width:1024px) 200px, 34vw", alt: "" }) + '<div class="m-flames" aria-hidden="true"><i class="fl"></i><i class="fl"></i><i class="fl"></i></div>' +
      '<div class="embers" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
      '<div class="m-diya d1"><div class="diya-wrap"><div class="flame-glow"></div>' + pic("brass-diya-crop", { w1: 320, w2: 320, sizes: "60px" }) + '<i class="flame"></i></div></div><div class="m-diya d2"><div class="diya-wrap"><div class="flame-glow"></div>' + pic("brass-diya-crop", { w1: 320, w2: 320, sizes: "60px" }) + '<i class="flame f2"></i></div></div></div><div class="m-bloom"></div></div>';
    var left = '<div class="mandap-copy left"><span class="kicker rv">' + esc(ui.mandap) + '</span><h2 class="h2 rv">' + ui.mandapH + '</h2><p class="shloka rv" lang="sa"><span>' + MSHLOKA[0] + "</span><span>" + MSHLOKA[1] + "</span></p></div>";
    var right = '<div class="mandap-copy right"><div class="m-details rv-stagger"><span class="ven" style="font-size:2rem;font-style:normal">' + esc(nm) + "</span>" + (eventWhen(e) ? '<span class="when">' + (fmtDate(e.date, LONG) ? '<span class="dt-lock">' + esc(fmtDate(e.date, LONG)) + (fmtTime(e.time) ? " · " : "") + "</span>" : "") + esc(fmtTime(e.time)) + "</span>" : "") + (has(e.venue) ? '<span class="ven loc-name">' + X(e.venue) + "</span>" + (has(e.address) ? '<span class="loc-addr">' + X(e.address) + "</span>" : "") : "") + (has(e.description) ? "<span>" + X(e.description) + "</span>" : "") + "</div>" + attire(e) + eventActions(e, events.indexOf(e)).replace(/class="link"/g, 'class="link"') + "</div>";
    return '<section class="sec mandap" id="mandap" data-sec="mandap"><div class="mandap-wrap">' + left + art + right + "</div></section>";
  };

  R.gallery = function () {
    var G2 = D.gallery || {}, cats = list(G2.categories).filter(function (c) { return c && list(c.photos).some(function (p) { return p && p.src; }); }); if (!cats.length) return "";
    cats.forEach(function (c) { c.photos = c.photos.filter(function (p) { return p && p.src; }); });
    var ui = T();
    return '<section class="sec gal" id="gallery" data-sec="gallery"><div class="wrap">' + head(ui.gallery, ui.galleryH) +
      '<p class="ga-hint rv">Swipe left or right to turn the photo</p><div class="ga-stack rv"><div class="ga-stage" tabindex="0" role="group" aria-label="' + esc(ui.gallery) + '">' +
      '<figure class="ga-card ga-back"><img src="" alt="" draggable="false"></figure><figure class="ga-card ga-front"><img src="" alt="" draggable="false"></figure></div></div>' +
      '<p class="ga-count" aria-live="polite"></p></div></section>';
  };

  R.film = function () {
    var F = list(D.films).filter(function (f) { return f && f.youtubeId; }); if (!F.length) return "";
    var ui = T();
    return '<section class="sec film" id="film" data-sec="film"><div class="wrap">' + head(ui.film, ui.filmH) + '<div class="film-list">' + F.map(function (f, i) {
      var th = f.thumbnail || ("https://i.ytimg.com/vi/" + encodeURIComponent(f.youtubeId) + "/hqdefault.jpg");
      return '<button type="button" class="film-card rv' + (f.orientation === "portrait" ? " portrait" : "") + '" data-film="' + i + '" aria-label="' + esc(ui.watch + (f.title ? ": " + f.title : "")) + '"><span class="film-thumb"><img src="' + esc(th) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="film-play"></span></span>' + (f.title ? '<span class="ft">' + esc(f.title) + "</span>" : "") + "</button>";
    }).join("") + "</div></div></section>";
  };

  R.venue = function () {
    var V = list(D.venues).filter(function (v) { return v && (v.name || v.address); }), S = list(D.accommodation).filter(function (v) { return v && v.name; }), H = list(D.hospitality).filter(function (v) { return v && (v.name || v.phone); });
    if (!V.length && !S.length && !H.length && !has(D.travel)) return "";
    var ui = T(), h = '<section class="sec venue" id="venue" data-sec="venue"><div class="wrap">' + head(ui.venue, ui.venueH);
    V.forEach(function (v) {
      var m = mapsLink(v.mapUrl, tx(v.address) || tx(v.name));
      h += '<div class="venue-item' + (v.photo ? "" : " no-photo") + '">' + (v.photo ? '<div class="v-photo rv-mask"><div class="ph"><img src="' + esc(v.photo) + '" alt="' + esc(tx(v.name)) + '" loading="lazy" decoding="async"></div><img class="pf" src="' + src("venue-frame", 560) + '" alt="" aria-hidden="true" loading="lazy" decoding="async"></div>' : "") +
        '<div class="v-info">' + (has(v.name) ? '<h3 class="rv">' + X(v.name) + "</h3>" : "") + (has(v.location) ? '<p class="loc rv">' + X(v.location) + "</p>" : "") + (has(v.address) ? '<p class="addr rv">' + X(v.address) + "</p>" : "") + (has(v.note) ? '<p class="note rv">' + X(v.note) + "</p>" : "") +
        (m ? '<a class="btn rv" href="' + esc(m) + '" target="_blank" rel="noopener">' + esc(ui.directions) + "</a>" : "") + "</div></div>";
    });
    if (S.length) h += '<div class="stay rv-stagger center" id="stay" style="margin-top:clamp(44px,8vw,90px)"><div style="grid-column:1/-1"><h3 style="margin:0">' + esc(ui.stay) + "</h3></div>" + S.map(function (s) {
      /* each stay shows just its picture, name and address */
      return '<div class="stay-item">' + (s.image ? '<div class="stay-pic"><img src="' + esc(s.image) + '" alt="' + esc(tx(s.name)) + '" loading="lazy" decoding="async"></div>' : "") + "<h4>" + X(s.name) + "</h4>" + (has(s.address) ? "<p>" + X(s.address) + "</p>" : "") + "</div>";
    }).join("") + "</div>";
    if (H.length) h += '<div class="contacts center rv"><h3>' + esc(ui.hosp) + "</h3><ul>" + H.map(function (c) { return "<li>" + (c.role ? "<small>" + X(c.role) + "</small>" : "") + (c.name ? esc(c.name) + " " : "") + (c.phone ? '<a href="tel:' + esc(String(c.phone).replace(/[^\d+]/g, "")) + '">' + esc(c.phone) + "</a>" : "") + "</li>"; }).join("") + "</ul></div>";
    if (has(D.travel)) h += '<div class="travel center rv"><h3>' + esc(ui.travel) + "</h3><p>" + X(D.travel) + "</p></div>";
    return h + "</div></section>";
  };

  var rsvpCfg = D.rsvp || {};
  function rsvpRecipients() {
    var out = [], seen = {}; list(rsvpCfg.contacts).forEach(function (c) { var p = RVRsvp.validPhone(c && c.phone); if (p && !seen[p]) { seen[p] = 1; out.push({ phone: p, label: (c.name || "") + (c.relation ? " — " + tx(c.relation) : "") }); } });
    var d = RVRsvp.validPhone(rsvpCfg.whatsapp); if (d && !seen[d]) out.unshift({ phone: d, label: "" });
    return out;
  }
  /* Names typed in the editor's RSVP Relatives card (groups: optional title + one name per line), printed under the contact persons. */
  function relativesHTML() {
    var Rl = rsvpCfg.relatives; if (!Rl) return "";
    var gs = list(Rl.groups).filter(function (g) { return g && (String(g.title || "").trim() || String(g.description || "").trim()); }); if (!gs.length) return "";
    var al = /^(left|center|right)$/.test(Rl.align) ? Rl.align : "center";
    return '<div class="rsvp-rel rv' + (Rl.columns && gs.length > 1 ? " cols" : "") + '" style="text-align:' + al + '">' + gs.map(function (g) {
      var lines = String(g.description || "").split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
      return '<div class="rr-grp">' + (String(g.title || "").trim() ? '<span class="rr-t">' + esc(g.title) + "</span>" : "") + lines.map(function (l) { return '<span class="rr-n">' + esc(l) + "</span>"; }).join("") + "</div>";
    }).join("") + "</div>";
  }
  R.rsvp = function () {
    if (rsvpCfg.enabled === false) return "";
    var ui = T();
    var contacts = list(rsvpCfg.contacts).filter(function (c) { return c && c.name; });
    if (!contacts.length) return "";
    return '<section class="sec rsvp" id="rsvp" data-sec="rsvp"><div class="wrap center">' + head(ui.rsvp, ui.rsvpH) +
      '<div class="rsvp-who rv"><span class="kicker">' + esc(ui.rsvpWho) + "</span><ul>" + contacts.map(function (c) {
        var ph = String(c.phone || "").replace(/\D/g, ""), wa = String(c.whatsapp || c.phone || "").replace(/\D/g, "");
        var ICON_CALL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z"/></svg>';
        var ICON_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.25-1.38A9.9 9.9 0 1 0 12.04 2zm0 1.8a8.1 8.1 0 1 1-4.3 15l-.3-.18-3.1.82.83-3.02-.2-.31A8.1 8.1 0 0 1 12.04 3.8zm-3.2 3.9c-.2 0-.5.07-.77.37s-1 1-1 2.4 1.03 2.8 1.17 3c.15.2 2 3.2 4.9 4.3 2.4.95 2.9.76 3.4.7.52-.05 1.7-.7 1.94-1.37s.24-1.25.17-1.37c-.07-.12-.27-.2-.57-.35s-1.7-.84-1.97-.94-.46-.15-.66.15-.76.94-.93 1.13-.34.22-.64.07a7.9 7.9 0 0 1-2.3-1.42 8.6 8.6 0 0 1-1.6-2c-.17-.3 0-.46.13-.6.13-.14.3-.35.44-.52s.2-.3.3-.5.05-.37-.02-.52-.66-1.6-.9-2.18c-.24-.57-.48-.5-.66-.5z"/></svg>';
        return '<li class="rw-item"><span class="rw-name">' + esc(c.name) + "</span>" + (c.relation ? '<small>' + X(c.relation) + "</small>" : "") +
          (ph ? '<span class="rw-row"><a class="rw-btn rw-call" href="tel:+' + ph + '" aria-label="Call ' + esc(c.name) + '">' + ICON_CALL + '</a><a class="rw-btn rw-wa" href="https://wa.me/' + wa + '" target="_blank" rel="noopener" aria-label="WhatsApp ' + esc(c.name) + '">' + ICON_WA + "</a></span>" : "") + "</li>";
      }).join("") + "</ul></div>" + relativesHTML() + "</div></section>";
  };
  R.closing = function () {
    var K = D.closing || {}, ui = T(), rel = list(K.relatives).filter(Boolean), fam = list(K.familyNames).filter(Boolean);
    var any = has(K.message) || has(K.hashtag) || has(K.thanks) || rel.length || fam.length || initials; if (!any) return "";
    var cdf = hasDate ? '<div class="cd-foot" role="timer"><div class="cd-row">' + ["d:days", "h:hours", "m:minutes", "s:seconds"].map(function (x) { var p = x.split(":"); return '<div class="cd-unit"><b data-u="' + p[0] + '">0</b><span>' + esc(ui[p[1]]) + "</span></div>"; }).join("") + '</div><p class="cd-note" aria-live="polite"></p></div>' : "";
    return '<section class="sec close" id="closing" data-sec="closing"><div class="c-palace" aria-hidden="true">' + '<img src="images/opt/akshardham-temple.png" alt="Akshardham Temple" loading="lazy" decoding="async">' + '</div><div class="close-in">' + (initials ? '<div class="c-mono rv"><img src="' + src("monogram-frame", 560) + '" alt="" loading="lazy" decoding="async"><span class="c-mono-names">' + (n1 && n2 ? '<b class="mn">' + esc(n1) + '</b><i class="amp">&amp;</i><b class="mn">' + esc(n2) + "</b>" : '<b class="mn">' + esc(namesLine || initials) + "</b>") + "</span></div>" : "") +
      '<span class="kicker rv">' + (has(K.thanks) ? X(K.thanks) : esc(ui.thanks)) + "</span>" + (has(K.message) ? '<p class="c-msg rv">' + X(K.message) + "</p>" : "") +
      (has(K.hashtag) ? '<p class="c-tag rv">' + esc(K.hashtag) + "</p>" : "") +
      (rel.length ? '<div class="c-rel rv"><b>' + esc(ui.relatives) + '</b><ul class="rel-list">' + rel.map(function (r) { var o = typeof r === "object" ? r : { name: r }; return "<li><span>" + esc(tx(o.name)) + "</span>" + (o.relation ? "<small>" + esc(tx(o.relation)) + "</small>" : "") + "</li>"; }).join("") + "</ul></div>" : "") + (fam.length ? '<div class="c-fam rv">' + fam.map(function (f) { return "<span>" + esc(f) + "</span>"; }).join("") + "</div>" : "") + cdf +
      '<div class="c-credit-wrap">' + (K.creditHtml || ('<p class="c-credit">' + esc(ui.crafted) + '</p>')) + "</div></div></section>";
  };

  /* ---------- render everything ---------- */
  var live = { cal: null, gal: null };
  function renderSections() {
    var host = $("#sections"), html = "", present = {}, prevId = "";
    sectionOrder.forEach(function (id) { if (R[id]) { var s = R[id](); if (s) { html += (html && id !== "corridor" && prevId !== "corridor" && !(id === "families" && prevId === "couple") ? '<div class="sec-div" aria-hidden="true"><i class="thread"></i><b class="knot"></b></div>' : "") + s; present[id] = true; prevId = id; } } });
    host.innerHTML = html;
    if (live.cal) { live.cal.destroy(); live.cal = null; }
    // hydrate
    var d = $("#date");
    if (d) live.cal = Cal.mount(d, { date: W.date, time: W.time, tz: W.timezone || "Asia/Kolkata", lang: lang, ui: T(),
      ics: { title: W.title || (namesLine ? namesLine + " — Wedding" : "Wedding"), date: W.date, time: W.time, tz: W.timezone || "Asia/Kolkata", location: [tx((list(D.venues)[0] || {}).name), W.city].filter(Boolean).join(", "), description: tx(D.invitation && D.invitation.personalMessage), durationMin: 240 } });
    var g = $("#gallery"); if (g) live.gal = RVGallery.mount(g, D.gallery, T(), src("portrait-frame", 560));
    var f = $("#rsvp form"); if (f) {
      var ui = T(); RVRsvp.mount(f, { ui: ui, title: ui.rsvpTitle + (namesLine ? " — " + namesLine : ""), eventNames: $$('input[name=events]', f).map(function (i) { return i.value; }), askAdults: rsvpCfg.askAdults !== false, askChildren: rsvpCfg.askChildren !== false, rest: rsvpCfg.rest || null, eventIds: $$('input[name=events]', f).map(function (i) { return i.getAttribute("data-eid") || ""; }), defaultPhone: RVRsvp.validPhone(rsvpCfg.whatsapp) });
    }
    $$("[data-ics-ev]").forEach(function (b) { b.addEventListener("click", function () { var e = events[+b.dataset.icsEv]; Cal.download({ title: (namesLine ? namesLine + " — " : "") + (tx(e.name) || (THEME[e.type] || {}).name || "Celebration"), date: e.date, time: e.time, tz: W.timezone || "Asia/Kolkata", location: tx(e.venue), description: tx(e.description), durationMin: 180 }, "event-" + (e.id || e.type)); }); });
    $$("[data-film]").forEach(function (b) { b.addEventListener("click", function () { RVGallery.filmOpen(list(D.films).filter(function (x) { return x && x.youtubeId; })[+b.dataset.film], b, { open: Music.pauseForVideo, close: Music.resumeAfterVideo }); }); });
    $$("[data-goto]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); goTo(a.dataset.goto); }); });
    buildDock(present);
    return present;
  }

  function setHeroText() {
    var ui = T(); $("#heroEyebrow").textContent = namesLine ? "" : ui.tagline;
    var nm = $("#heroNames");
    nm.innerHTML = namesLine ? (n1 ? '<span class="ln"><span>' + esc(n1) + "</span></span>" : "") + (n1 && n2 ? '<span class="ln amp"><span>weds</span></span>' : "") + (n2 ? '<span class="ln"><span>' + esc(n2) + "</span></span>" : "") : "";
    nm.hidden = !namesLine; $("#heroEyebrow").classList.toggle("tag", !namesLine); if (namesLine) nm.setAttribute("aria-label", namesLine);
    var meta = ""; 
    $("#heroMeta").innerHTML = meta; $("#heroScroll span").textContent = ui.enter;
    document.documentElement.lang = lang; document.title = (namesLine ? namesLine + " — " : "") + "Ram Darbar — " + ui.tagline;
  }
  function setPaper() {
    var ui = T(), inv = D.invitation || {}, p = $("#paperText");
    if (!p) return;   // envelope already gone (same-visit language switch)
    p.innerHTML = '<p class="pp-lead cinzel">' + (has(inv.lead) ? X(inv.lead) : esc(ui.together)) + "</p>" +
      (namesLine ? '<h2 class="pp-names">' + (n1 ? "<span>" + esc(n1) + "</span>" : "") + (n1 && n2 ? "<em>weds</em>" : "") + (n2 ? "<span>" + esc(n2) + "</span>" : "") + "</h2>" : '<h2 class="pp-names"><span>' + esc(ui.invited) + "</span></h2>") +
      '<p class="pp-line">' + (has(inv.line) ? X(inv.line) : esc(ui.pleasure)) + "</p>" + '<img class="pp-ornament" src="' + src("royal-divider", 1000) + '" alt="" aria-hidden="true">';
    $$(".seal-ini").forEach(function (s) { s.textContent = initials; s.classList.toggle("big", initials.length <= 2); }); $("#sealHint").textContent = ui.tapSeal; var inn = $("#introNames"); if (inn) inn.innerHTML = namesLine ? (n1 && n2 ? "<span>" + esc(n1) + "</span><em>weds</em><span>" + esc(n2) + "</span>" : "<span>" + esc(namesLine) + "</span>") : ""; $("#introSkip").textContent = ui.skip; $("#seal").setAttribute("aria-label", ui.sealLabel);
  }

  /* ---------- navigation ---------- */
  function goTo(id) {
    var el = id === "hero" ? null : document.getElementById(id), y = el ? el.getBoundingClientRect().top + window.scrollY - (id === "corridor" ? 0 : 0) : 0;
    window.scrollTo({ top: Math.max(0, y), behavior: reduce ? "auto" : "smooth" }); closeDock();
  }
  function buildDock(present) {
    var n = T().nav, items = [["hero", n.home]]; [["date", n.date], ["celebrations", n.celebrations], ["gallery", n.gallery], ["venue", n.venue], ["rsvp", n.rsvp]].forEach(function (x) { if (present[x[0]]) items.push(x); });
    if (!present.celebrations && present.mandap) items.splice(2, 0, ["mandap", n.celebrations]);
    $("#dockList").innerHTML = items.map(function (x) { return '<li><a href="#' + x[0] + '" data-nav="' + x[0] + '">' + esc(x[1]) + "</a></li>"; }).join("");
    $$("#dockList a").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); goTo(a.dataset.nav); }); });
  }
  function closeDock() { var d = $("#dock"); d.classList.remove("open"); $("#dockToggle").setAttribute("aria-expanded", "false"); }
  function initChrome() {
    var dock = $("#dock"), tgl = $("#dockToggle"), ui = T();
    tgl.setAttribute("aria-label", ui.menu);
    tgl.addEventListener("click", function () { var o = dock.classList.toggle("open"); tgl.setAttribute("aria-expanded", o); });
    document.addEventListener("click", function (e) { if (!dock.contains(e.target)) closeDock(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDock(); });
    $("#topBtn").addEventListener("click", function () { goTo("hero"); });
    var bar = $("#progressBar"), top = $("#topBtn"), ticking = false;
    function upd() {
      var h = document.documentElement.scrollHeight - innerHeight, y = scrollY; bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")"; top.classList.toggle("show", y > innerHeight * 1.2);
      var cur = "hero"; $$("#dockList a").forEach(function (a) { var el = document.getElementById(a.dataset.nav); if (el && el.getBoundingClientRect().top < innerHeight * .5) cur = a.dataset.nav; });
      $$("#dockList a").forEach(function (a) { a.classList.toggle("on", a.dataset.nav === cur); }); ticking = false;
    }
    addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
    var lb = $("#langBtn"); if (langs.length > 1) { lb.hidden = false; lb.textContent = ui.lang; lb.setAttribute("aria-label", ui.langLabel); lb.addEventListener("click", function () { setLang(langs[(langs.indexOf(lang) + 1) % langs.length]); }); }
    var vh = function () { document.documentElement.style.setProperty("--vh", innerHeight * .01 + "px"); }; vh(); addEventListener("resize", vh);
  }

  /* ---------- music (YouTube IFrame API starting at startSeconds, with local MP3 fallback) ---------- */
  var Music = {
    a: null, yt: null, ytReady: false, ytWanted: false, ytPlaying: false, ytStart: 0,
    ok: false, wasPlaying: false, videoPaused: false, btn: null,
    init: function () {
      var m = D.music || {}; this.btn = $("#musicBtn");
      if (!m.youtubeId && !m.src) return;
      this.ok = true; this.btn.hidden = false;
      this.btn.addEventListener("click", function () { Music.toggle(true); });
      if (m.youtubeId) {
        this.ytStart = Number(m.startSeconds) || 0;
        var host = document.createElement("div");
        host.id = "ytMusicHost";
        host.style.cssText = "position:fixed;width:1px;height:1px;left:-9999px;top:-9999px;overflow:hidden;pointer-events:none;opacity:0;";
        var inner = document.createElement("div"); inner.id = "ytMusicPlayer"; host.appendChild(inner);
        document.body.appendChild(host);
        var self = this;
        var createPlayer = function () {
          if (self.yt || !window.YT || !window.YT.Player) return;
          self.yt = new window.YT.Player("ytMusicPlayer", {
            videoId: m.youtubeId,
            width: "1", height: "1",
            playerVars: { autoplay: 0, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1, playsinline: 1, rel: 0, start: self.ytStart },
            events: {
              onReady: function () {
                self.ytReady = true;
                self.yt.setVolume(70);
                if (self.ytWanted && store.get("rv_music") !== "off") {
                  try { self.yt.seekTo(self.ytStart, true); self.yt.playVideo(); } catch (e) {}
                }
                self.ui();
              },
              onStateChange: function (e) {
                self.ytPlaying = (e.data === 1);
                if (e.data === 0) {
                  try { self.yt.seekTo(self.ytStart, true); self.yt.playVideo(); } catch (err) {}
                }
                self.ui();
              },
              onError: function () {
                self.yt = null; self.ytReady = false; self.ytPlaying = false;
                if (m.src && !self.a) { self.initAudio(m.src); if (self.ytWanted) self.start(); }
              }
            }
          });
        };
        if (window.YT && window.YT.Player) { createPlayer(); }
        else {
          var prev = window.onYouTubeIframeAPIReady;
          window.onYouTubeIframeAPIReady = function () { if (typeof prev === "function") prev(); createPlayer(); };
          var sc = document.createElement("script"); sc.src = "https://www.youtube.com/iframe_api"; sc.async = true;
          document.head.appendChild(sc);
        }
      } else if (m.src) {
        this.initAudio(m.src);
      }
      this.ui();
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
          Music.hid = Music.playing();
          if (Music.yt && Music.ytReady) { try { Music.yt.pauseVideo(); } catch (e) {} }
          else if (Music.a) { Music.a.pause(); }
        } else if (Music.hid && !Music.videoPaused && store.get("rv_music") !== "off") {
          if (Music.yt && Music.ytReady) { try { Music.yt.playVideo(); } catch (e) {} }
          else if (Music.a) { Music.a.play().catch(function () {}); }
        }
      });
    },
    initAudio: function (s) {
      var a = this.a = new Audio(); a.loop = true; a.preload = "none"; a.volume = 0; a.setAttribute("playsinline", ""); a.src = s;
      a.addEventListener("error", function () { if (!Music.yt) { Music.ok = false; Music.btn.hidden = true; } });
    },
    playing: function () { return this.yt ? this.ytPlaying : (!!this.a && !this.a.paused); },
    ui: function () { if (!this.btn) return; var on = this.playing(), ui = T(); this.btn.classList.toggle("muted", !on); this.btn.setAttribute("aria-pressed", on); this.btn.setAttribute("aria-label", on ? ui.mute : ui.unmute); },
    fade: function (to) { var a = this.a; if (!a) return; if (window.gsap) gsap.to(a, { volume: to, duration: 1.4, ease: "none" }); else a.volume = to; },
    start: function () {
      if (!this.ok || store.get("rv_music") === "off") return;
      var self = this;
      if (D.music && D.music.youtubeId) {
        this.ytWanted = true;
        if (this.yt && this.ytReady) {
          try { this.yt.seekTo(this.ytStart, true); this.yt.playVideo(); } catch (e) {}
        }
        return;
      }
      if (!this.a) return;
      var p = this.a.play(); if (p && p.then) p.then(function () { self.fade(.6); self.ui(); }).catch(function () { self.ui(); }); else { this.fade(.6); }
    },
    toggle: function (user) {
      if (!this.ok) return; var self = this;
      if (this.yt && this.ytReady) {
        if (this.ytPlaying) {
          this.ytWanted = false;
          try { this.yt.pauseVideo(); } catch (e) {}
          if (user) store.set("rv_music", "off");
        } else {
          this.ytWanted = true;
          if (user) store.set("rv_music", "on");
          try { this.yt.playVideo(); } catch (e) {}
        }
        this.ui();
        return;
      }
      if (D.music && D.music.youtubeId) {
        this.ytWanted = !this.ytWanted;
        if (user) store.set("rv_music", this.ytWanted ? "on" : "off");
        this.ui();
        return;
      }
      if (!this.a) return;
      if (this.playing()) { this.a.pause(); if (user) store.set("rv_music", "off"); } else { if (user) store.set("rv_music", "on"); this.a.volume = 0; this.a.play().then(function () { self.fade(.6); self.ui(); }).catch(function () {}); }
      this.ui();
    },
    pauseForVideo: function () {
      Music.wasPlaying = Music.playing(); Music.videoPaused = true;
      if (Music.wasPlaying) {
        if (Music.yt && Music.ytReady) { try { Music.yt.pauseVideo(); } catch (e) {} }
        else if (Music.a) { Music.a.pause(); }
        Music.ui();
      }
    },
    resumeAfterVideo: function () {
      Music.videoPaused = false;
      if (Music.wasPlaying && store.get("rv_music") !== "off") {
        if (Music.yt && Music.ytReady) { try { Music.yt.playVideo(); } catch (e) {} }
        else if (Music.a) { Music.a.play().then(function () { Music.ui(); }).catch(function () {}); }
      }
      Music.wasPlaying = false;
    }
  };
  /* ---------- loader + envelope ---------- */
  var SMALL = Math.min(innerWidth, innerHeight) <= 700;   // phones: lighter envelope layers (they render ≤ 400 css px wide)
  var ESSENTIALS = SMALL ? ["monogram-frame-560", "silk-background-560", "envelope-back-560", "envelope-front-560", "envelope-flap-560", "wax-seal-560", "invitation-paper-560", "silk-ribbon-crop-941"] : ["monogram-frame-560", "silk-background-941", "envelope-back-941", "envelope-front-941", "envelope-flap-941", "wax-seal-560", "invitation-paper-941", "silk-ribbon-crop-941"];
  function preloadEssentials(onProgress) {
    var urls = ESSENTIALS.map(function (n) { return IMGDIR + n + ".webp"; });
    var done = 0, total = urls.length + 1;
    var tick = function () { done++; onProgress(done / total); };
    var fonts = (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 2500); })]) : Promise.resolve()).then(tick);
    return Promise.all([fonts].concat(urls.map(function (u) { return new Promise(function (res) { var i = new Image(); i.onload = i.onerror = function () { tick(); res(); }; i.src = u; }); })));
  }
  function hydrateEnvelopeImages() { $$("[data-src]").forEach(function (im) { var n = im.dataset.src; var w = /^(wax-seal)$/.test(n) ? 560 : /crop/.test(n) ? 941 : (SMALL ? 560 : 941); im.src = src(n, w); im.decoding = "async"; }); }

  function showSite(opts) {
    document.body.classList.remove("is-locked"); $("#site").style.visibility = "visible"; $("#dock").hidden = false; $("#fabs").hidden = false;
    window.scrollTo(0, 0);
    A.heroEntrance(opts && opts.instant); if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  function boot() {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";   // a refresh must never resume mid-page
    window.scrollTo(0, 0);
    var lite = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || /Android [4-8]\b/.test(navigator.userAgent);
    if (lite) document.documentElement.classList.add("lite");
    setPaper(); setHeroText(); Music.init(); initChrome();
    var seen = /[?&]skip\b/.test(location.search);   // every load/refresh starts at the envelope; ?skip is a QA-only switch
    var started0 = false, failsafe = setTimeout(function () { if (!started0) proceed(); }, 9000);
    var proceed = function () {
      if (started0) return; started0 = true; clearTimeout(failsafe); hydrateEnvelopeImages();
      var built = false, build = function () { if (built) return; built = true; renderSections(); A.setup({ lite: lite, reduce: reduce }); };   // heavy scene images start only after the envelope is on screen
      
      var hide = function (cb) { cb && cb(); };   // no loading screen: the page opens straight on the envelope
      if (seen) { build(); hide(function () { $("#intro").remove(); showSite({ instant: true }); }); return; }
      var intro = $("#intro"); intro.hidden = false;
      hide(function () { var sealBtn = $("#seal"); sealBtn.classList.add("idle"); setTimeout(build, 500); });
      var started = false;
      var open = function (skipped) {
        if (started) return; started = true; var fp = $("#flap"); if (fp) fp.style.animation = "none"; Music.start(); build(); if (window.gsap) gsap.to("#introTitle", { opacity: 0, y: -10, duration: .7, ease: "power2.in" }); if (window.gsap) gsap.to("#introSkip", { opacity: 0, duration: .4 });
        A.openEnvelope({ skip: skipped, reduce: reduce, reveal: function () { showSite(); }, done: function () { intro.remove(); } });
      };
      $("#seal").addEventListener("click", function () { open(false); });
      $("#introSkip").addEventListener("click", function () { open(true); });
    };
    preloadEssentials(function () {}).then(function () { setTimeout(proceed, 120); });   // the envelope appears once its own images are ready
  }

  /* ---------- language ---------- */
  function setLang(l) {
    if (l === lang) return; lang = l; store.set("rv_lang", l); var y = scrollY;
    A.teardownSections(); setPaper(); setHeroText(); renderSections(); A.setupSections(); A.refreshHeroText();
    var lb = $("#langBtn"); lb.textContent = T().lang; lb.setAttribute("aria-label", T().langLabel); $("#dockToggle").setAttribute("aria-label", T().menu); Music.ui();
    window.scrollTo(0, y); if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  window.RV = { data: D, ui: function () { return T(); }, goTo: goTo, music: Music, lang: function () { return lang; }, setLang: setLang };
  if (!A || !Cal || !window.RVGallery || !window.RVRsvp || !window.gsap) { console.error("Ram Darbar: a required script failed to load"); document.body.classList.remove("is-locked"); var s = $("#site"); if (s) s.style.visibility = "visible"; var l = $("#loader"); if (l) l.remove(); var i = $("#intro"); if (i) i.remove(); return; }
  gsap.registerPlugin(ScrollTrigger);
  boot();
})();
