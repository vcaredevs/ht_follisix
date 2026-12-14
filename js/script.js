/* Follisix by VCare — plain JavaScript (no framework).
   The markup is already in index.html; this file adds behaviour and animation. Content lives in js/data.js. */
(function () {
  "use strict";
  var D = window.FOLLISIX, SITE = D.SITE, html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(pointer: fine)").matches;
  var cl = function (v) { return Math.max(0, Math.min(1, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var pad = function (n) { return String(n).padStart(2, "0"); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var restart = function (el, prop) { el.style[prop || "animation"] = "none"; void el.offsetWidth; el.style[prop || "animation"] = ""; };

  /* analytics: dataLayer only in production and with consent */
  function track(event, data) {
    var ok = !SITE.analytics.requireConsent || window.vcareAnalyticsConsent === true;
    if (SITE.mode === "production" && ok) (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: event, ts: Date.now() }, data || {}));
  }

  /* ───────── modal helper (focus trap, Esc, scroll lock, restore focus) ───────── */
  var activeModal = null;
  function openModal(root, onClose) {
    var dlg = $(".modal", root), prev = document.activeElement;
    root.hidden = false; html.classList.add("no-scroll");
    function items() { return $$('button, [href], input, select, textarea, video, [tabindex]:not([tabindex="-1"])', dlg).filter(function (e) { return !e.disabled && e.offsetParent !== null; }); }
    function key(e) {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        var f = items(); if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    }
    function close() {
      document.removeEventListener("keydown", key); root.hidden = true; html.classList.remove("no-scroll");
      onClose && onClose(); activeModal = null;
      prev && prev.focus && prev.focus({ preventScroll: true });
    }
    document.addEventListener("keydown", key);
    root.onmousedown = function (e) { if (e.target === root) close(); };
    $("[data-close]", root).onclick = close;
    activeModal = close;
    requestAnimationFrame(function () { (items()[0] || dlg).focus(); });
    return close;
  }

  /* ───────── consultation form ───────── */
  var consult = $("#consult-modal"), consultBody = $("#consult-body"), formTpl = consultBody.innerHTML, closeConsult;
  function openConsult(source) {
    consultBody.innerHTML = formTpl; bindForm();
    closeConsult = openModal(consult);
    track("consultation_form_open", { source: source });
  }
  function bindForm() {
    var f = $("#consult-form");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = { name: $("#f-name").value.trim(), phone: $("#f-phone").value.trim(), city: $("#f-city").value.trim(), concern: $("#f-concern").value, consent: $("#f-consent").checked };
      var errs = {};
      if (v.name.length < 2) errs.name = "Enter your full name.";
      if (!/^[+]?[\d\s-]{10,15}$/.test(v.phone)) errs.phone = "Enter a mobile number of 10 to 15 digits.";
      if (!v.city) errs.city = "Enter your city.";
      if (!v.consent) errs.consent = "Please confirm consent so a VCare team member can contact you.";
      ["name", "phone", "city"].forEach(function (k) {
        var input = $("#f-" + k), field = input.closest(".field"), old = $("#e-" + k);
        old && old.remove(); field.classList.toggle("has-err", !!errs[k]); input.setAttribute("aria-invalid", !!errs[k]);
        if (errs[k]) { var p = document.createElement("p"); p.className = "err"; p.id = "e-" + k; p.textContent = errs[k]; field.appendChild(p); input.setAttribute("aria-describedby", "e-" + k); }
      });
      var ce = $("#e-consent"); ce.hidden = !errs.consent; ce.textContent = errs.consent || "";
      $(".check", f).classList.toggle("has-err", !!errs.consent);
      var first = Object.keys(errs)[0];
      if (first) { var t = $("#f-" + first); t && t.focus(); return; }
      var live = !!SITE.booking.endpoint;
      track("consultation_submit_attempt", { mode: live ? "live" : "prototype" });
      if (!live) return done("proto");
      var btn = $("button[type=submit]", f), ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, SITE.booking.timeoutMs);
      btn.disabled = true; btn.innerHTML = '<span class="spin" aria-hidden="true"></span> Sending…';
      fetch(SITE.booking.endpoint, { method: SITE.booking.method, headers: SITE.booking.headers, signal: ctl.signal,
        body: JSON.stringify({ name: v.name, phone: v.phone, city: v.city, concern: v.concern || null, consent: true, source: "follisix-landing" }) })
        .then(function (r) { if (!r.ok) throw 0; done("ok"); track("consultation_submit_verified"); })
        .catch(function () { btn.disabled = false; btn.textContent = "Request consultation"; $("#form-err").hidden = false; track("consultation_submit_failed"); })
        .then(function () { clearTimeout(to); });
    });
  }
  function done(kind) {
    consultBody.innerHTML = kind === "proto"
      ? '<div class="form-done" role="status"><span class="slot-label">Prototype mode</span><h3>Your details were not sent.</h3><p>The form checked your entries, but no booking system is connected yet, so nothing was stored or submitted. Once the VCare booking endpoint is configured, this step will confirm a real request.</p><button class="btn btn-ghost" data-done>Close</button></div>'
      : '<div class="form-done" role="status"><span class="slot-label">Request received</span><h3>Thank you. VCare will contact you to arrange your consultation.</h3><button class="btn btn-ghost" data-done>Close</button></div>';
    $("[data-done]").onclick = function () { closeConsult(); };
    $("[data-done]").focus();
  }
  $$(".nav-cta, .drawer > .btn, .hero-ctas .btn-gold, .vid-after .btn, .final .btn, .mcta .btn").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.closest(".drawer")) closeDrawer();
      if (b.closest(".hero-ctas")) track("hero_cta_click", { cta: "book_consultation" });
      openConsult(b.closest(".drawer") ? "drawer" : b.closest(".mcta") ? "mobile_sticky" : b.closest(".final") ? "final" : b.closest(".vid-after") ? "video" : b.closest(".nav") ? "nav" : "hero");
    });
  });

  /* ───────── page load, reveal, pause off-screen animation ───────── */
  setTimeout(function () { html.classList.add("loaded"); }, 60);
  document.addEventListener("visibilitychange", function () { html.classList.toggle("doc-hidden", document.hidden); });
  (function reveal() {
    var els = $$("[data-reveal]");
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var vh = innerHeight;
    els.forEach(function (e) { e.getBoundingClientRect().top < vh * 0.92 ? e.classList.add("is-in") : e.classList.add("will-reveal"); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (e) { if (!e.classList.contains("is-in")) io.observe(e); });
  })();
  if ("IntersectionObserver" in window) {
    var pio = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle("anim-paused", !x.isIntersecting); }); }, { rootMargin: "100px" });
    $$("[data-anim-pause], #video").forEach(function (e) { pio.observe(e); });
  }
  /* magnetic buttons */
  if (!reduce && fine) $$(".hero-ctas .btn-gold, .final .btn-gold").forEach(function (n) {
    n.addEventListener("pointermove", function (r) { var m = n.getBoundingClientRect(); n.style.transform = "translate(" + (r.clientX - m.left - m.width / 2) * 0.18 + "px, " + (r.clientY - m.top - m.height / 2) * 0.28 + "px)"; });
    n.addEventListener("pointerleave", function () { n.style.transform = ""; });
  });

  /* ───────── navigation + mobile drawer ───────── */
  var nav = $(".nav"), drawer = $("#drawer"), burger = $(".nav-burger", nav), drawerKey;
  function onScrollNav() { nav.classList.toggle("is-compact", scrollY > 40); }
  addEventListener("scroll", onScrollNav, { passive: true }); onScrollNav();
  function openDrawer() {
    drawer.classList.add("is-open"); drawer.removeAttribute("inert"); drawer.setAttribute("aria-hidden", "false");
    burger.setAttribute("aria-expanded", "true"); html.classList.add("no-scroll");
    setTimeout(function () { var f = $$("a[href], button", drawer); (f[1] || f[0]).focus(); }, 60);
    drawerKey = function (e) {
      if (e.key === "Escape") closeDrawer();
      if (e.key === "Tab") { var f = $$("a[href], button", drawer); if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
    };
    document.addEventListener("keydown", drawerKey);
  }
  function closeDrawer() {
    if (!drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open"); drawer.setAttribute("inert", ""); drawer.setAttribute("aria-hidden", "true");
    burger.setAttribute("aria-expanded", "false"); html.classList.remove("no-scroll");
    document.removeEventListener("keydown", drawerKey); burger.focus();
  }
  burger.addEventListener("click", openDrawer);
  $(".drawer-top .nav-burger", drawer).addEventListener("click", closeDrawer);
  $$(".drawer-links a", drawer).forEach(function (a) { a.addEventListener("click", closeDrawer); });

  /* mobile sticky CTA */
  var mcta = $(".mcta"), storyEl = $(".story");
  function onScrollCta() {
    var m = scrollY > (storyEl.offsetTop + storyEl.offsetHeight - innerHeight), p = innerHeight + scrollY > document.body.scrollHeight - 520, on = m && !p;
    mcta.classList.toggle("is-on", on); mcta.setAttribute("aria-hidden", !on); $("button", mcta).tabIndex = on ? 0 : -1;
  }
  addEventListener("scroll", onScrollCta, { passive: true }); onScrollCta();

  /* ═════════ SCROLL STORY (hero → four formulas) ═════════ */
  var P = D.PRODUCTS, HP = D.HERO_PRODUCTS, ING = D.HERO_INGREDIENTS;
  var mqMob = matchMedia("(max-width: 900px) and (orientation: portrait), (max-width: 600px)");
  var CH = [{ id: "kit", range: [0, 0.25], at: 0 }, { id: "formulas", range: [0.25, 1], at: 0.5 }];
  var TX = { hero: [-1, 0, 0.1, 0.18], formulas: [0.2, 0.28, 2, 3] };
  var L = { persp: 1200, rotZ: 6, rotY: 12, liftPx: 14, zOuter: -80, zCentre: 20, sMin: 0.94, sMax: 1.04 };
  var KEY = {
    desk: { kit: [[0, 10, 1, 0.96, -2, 1], [0.12, 10, 1, 0.96, -2, 1], [0.3, 4, 6, 0.74, 0, 0], [1, 4, 6, 0.74, 0, 0]],
            giant: [[0, 0, -8, 1, 0, 1], [0.12, 0, -8, 1, 0, 1], [0.24, 0, -14, 1.08, 0, 0], [1, 0, -14, 1.08, 0, 0]] },
    mob: { kit: [[0, 0, -11, 0.7, -2, 1], [0.12, 0, -11, 0.7, -2, 1], [0.3, 0, 6, 0.56, 0, 0], [1, 0, 6, 0.56, 0, 0]],
           giant: [[0, 0, -26, 1, 0, 1], [0.12, 0, -26, 1, 0, 1], [0.24, 0, -27, 1.08, 0, 0], [1, 0, -27, 1.08, 0, 0]] }
  };
  var ease = function (e) { return e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2; };
  var smooth = function (e) { return e * e * (3 - 2 * e); };
  function interp(fr, n) {
    if (n <= fr[0][0]) return fr[0];
    for (var i = 1; i < fr.length; i++) if (n <= fr[i][0]) { var a = fr[i - 1], b = fr[i], t = ease((n - a[0]) / (b[0] - a[0] || 1)); return a.map(function (v, k) { return v + (b[k] - v) * t; }); }
    return fr[fr.length - 1];
  }
  var win = function (r, n) { return Math.min(cl((n - r[0]) / (r[1] - r[0])), 1 - cl((n - r[2]) / (r[3] - r[2]))); };

  var giant = $(".st-giant"), kitEl = $(".st-kit"), tHero = $(".t-hero"), tForm = $(".t-formulas"), copy = $(".st-hero-copy"),
      b2 = $(".b2"), stage = $(".b2-stage"), cards = $$(".st-card"), navBtns = $$(".st-nav button"), pin = $(".story-pin"), h2stage = $(".h2-stage", kitEl);
  var chapter = 0, cardOn = 0, spot = null, K = mqMob.matches ? KEY.mob : KEY.desk;

  function setCards() { cards.forEach(function (c, i) { c.classList.toggle("is-on", i === cardOn); c.setAttribute("aria-hidden", chapter < 1); }); }
  function setSpot() {
    HP.forEach(function (h) {
      var el = $(".h2-" + h.id, kitEl);
      el.classList.toggle("is-active", chapter === 0 && spot === h.id);
      el.classList.toggle("is-dim", chapter === 0 && !!spot && spot !== h.id);
    });
    var old = $(".kit-chip", h2stage); old && old.remove();
    if (spot && chapter === 0) {
      var h = HP.filter(function (x) { return x.id === spot; })[0], p = D.byId[spot], c = document.createElement("div");
      c.className = "kit-chip"; c.style.left = h.cx + "%"; c.setAttribute("aria-hidden", "true");
      c.innerHTML = '<span class="kc-no">' + p.no + " · " + p.stage + "</span><b>" + esc(p.name) + '</b><span class="kc-vol">' + p.volume + "</span>";
      h2stage.appendChild(c);
    }
  }
  function setChapter(i) {
    chapter = i; navBtns.forEach(function (b, k) { b.classList.toggle("is-on", k === i); k === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"); });
    setCards(); setSpot(); ingSync();
  }
  function mobileKeys() {
    if (!mqMob.matches) { K = KEY.desk; return; }
    var H = 0; for (var T = copy; T && T !== pin; T = T.offsetParent) H += T.offsetTop;
    var z = innerHeight, V = innerWidth, j = 78, te = H - 12 - j, ne = 0.84 * V, q = Math.max(0.42, Math.min(0.8, te / ne));
    var k = (j + te / 2 - z / 2) / z * 100, o = Math.max((j + 34 - z / 2) / z * 100, k - 15);
    K = { kit: [[0, 0, k, q, -2, 1], [0.12, 0, k, q, -2, 1], [0.3, 0, 6, q * 0.8, 0, 0], [1, 0, 6, q * 0.8, 0, 0]],
          giant: [[0, 0, o, 1, 0, 1], [0.12, 0, o, 1, 0, 1], [0.24, 0, o - 1, 1.08, 0, 0], [1, 0, o - 1, 1.08, 0, 0]] };
  }
  function place(el, w) {
    el.style.transform = "translate(-50%, -50%) translate3d(" + w[1].toFixed(3) + "vw, " + w[2].toFixed(3) + "vh, 0) rotate(" + w[4].toFixed(2) + "deg) scale(" + w[3].toFixed(4) + ")";
    el.style.opacity = w[5].toFixed(3); el.style.visibility = w[5] < 0.01 ? "hidden" : "visible";
  }
  var raf = 0, lastCard = -1, lastCh = -1;
  function tick() {
    raf = 0;
    var B = storyEl.getBoundingClientRect(); if (B.bottom < 0 || B.top > innerHeight) return;
    var E = cl(-B.top / (B.height - innerHeight || 1)), mob = mqMob.matches, V = interp(K.kit, E);
    place(kitEl, V); place(giant, interp(K.giant, E));
    Object.keys(TX).forEach(function (n) {
      var el = n === "hero" ? tHero : tForm, N = win(TX[n], E);
      el.style.opacity = N.toFixed(3);
      el.style.transform = "translate3d(0, " + ((1 - N) * (E > (TX[n][1] + TX[n][2]) / 2 ? -24 : 24)).toFixed(1) + "px, 0)";
      el.style.visibility = N < 0.01 ? "hidden" : "visible";
    });
    var j = ease(cl((E - 0.14) / 0.22)), ne = cl((E - 0.27) / 0.1), q = cl((E - 0.34) / 0.06), Kc = 3 * (0.5 - 0.5 * Math.cos(Math.PI * cl((E - 0.42) / 0.5)));
    var Se = stage ? stage.offsetHeight : innerHeight * 0.5;
    var Qe = (stage && b2 ? b2.offsetTop + stage.offsetTop + Se / 2 : innerHeight * 0.55) - innerHeight / 2;
    var Te = mob ? innerWidth * 0.46 : Math.min(210, innerWidth * 0.135);
    var U = Math.max(84, Math.min(Te, (Se - 2 * L.liftPx) * 0.94 * 3 / 4.7)), Xe = U * (mob ? 1.05 : 1.08);
    var ue = Math.round(Te * 4.7 / 3 + 2 * L.liftPx + 16);
    if (b2.dataset.ideal !== String(ue)) { b2.dataset.ideal = ue; b2.style.setProperty("--stage-ideal", ue + "px"); }
    var Ze = mob ? 92 * 0.8 : 70 * 0.96;
    P.forEach(function (p, w) {
      var c = cards[w], h = HP.filter(function (x) { return x.id === p.id; })[0];
      var Ae = (h.cx - 50) / 100 * Ze, Je = mob ? Ae : 0, ea = mob ? 0 : Ae;
      var aa = mob ? 0.84 * innerWidth / innerHeight * 100 : 64, ta = V[2] + (94.5 - h.h / 2 - 50) / 100 * aa * V[3];
      var ge = mob ? w - Kc : w - 1.5, W = smooth(cl(1 - Math.abs(w - Kc))) * q, ve = Math.max(-1, Math.min(1, ge / 1.5)), ye = smooth(Math.abs(ve)), be = 1 - W;
      var na = ge * Xe, ia = L.rotZ * ve * be, sa = -L.rotY * ve * be, oa = L.liftPx * ye * be - W * 6;
      var ra = lerp(L.zOuter * ye, L.zCentre, W), la = lerp(lerp(L.sMax, L.sMin, ye), L.sMax, W), Dd = j;
      var ca = Math.min(1, 0.58 * V[3] * (200 / U));
      var x = "calc(" + ((1 - Dd) * (Je + V[1])).toFixed(3) + "vw + " + ((1 - Dd) * ea).toFixed(3) + "vh + " + (Dd * na).toFixed(2) + "px)";
      var y = "calc(" + ((1 - Dd) * ta).toFixed(3) + "vh + " + (Dd * (Qe + oa)).toFixed(2) + "px)";
      c.style.setProperty("width", U.toFixed(1) + "px", "important");
      var sz = U < 120 ? "tiny" : U < 168 ? "compact" : "full"; if (c.dataset.size !== sz) c.dataset.size = sz;
      c.style.transform = "translate(-50%, -50%) perspective(" + L.persp + "px) translate3d(" + x + ", " + y + ", " + (ra * Dd).toFixed(2) + "px) rotateY(" + (sa * Dd).toFixed(2) + "deg) rotateZ(" + (ia * Dd).toFixed(2) + "deg) scale(" + lerp(ca, la, Dd).toFixed(4) + ")";
      var Pe = cl((E - 0.13) / 0.05); c.style.opacity = Pe.toFixed(3); c.style.visibility = Pe < 0.01 ? "hidden" : "visible";
      c.style.zIndex = String(Math.round(40 + W * 20 - Math.abs(ge) * 4));
      c.style.setProperty("--f", ne.toFixed(3)); c.style.setProperty("--c", (W * ne).toFixed(3));
    });
    var fe = Math.round(Kc); if (fe !== lastCard) { lastCard = fe; cardOn = fe; setCards(); }
    CH.forEach(function (c, i) { navBtns[i].style.setProperty("--bp", cl((E - c.range[0]) / (c.range[1] - c.range[0])).toFixed(3)); });
    var ci = CH.reduce(function (a, c, i) { return E >= c.range[0] ? i : a; }, 0);
    if (ci !== lastCh) { lastCh = ci; setChapter(ci); }
  }
  function sched() { if (!raf) raf = requestAnimationFrame(tick); }
  function relayout() { mobileKeys(); placeIng(); sched(); }
  function jump(i) {
    var span = storyEl.offsetHeight - innerHeight, top = storyEl.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + span * CH[i].at, behavior: reduce ? "auto" : "smooth" }); track("story_chapter_jump", { chapter: CH[i].id });
  }
  navBtns.forEach(function (b, i) { b.addEventListener("click", function () { jump(i); }); });
  $(".hero-ctas .btn-ghost").addEventListener("click", function () { jump(1); });
  $(".sn-skip").addEventListener("click", function () { track("story_skip"); });

  /* ingredient reveal (one name at a time, pausable) */
  var ir = $(".ing-reveal"), irNames = $$(".ir-name", ir), irTrack = $(".ir-track i", ir), irBtn = $(".ir-btn", ir), irCount = $(".ir-count b", ir);
  var irT = 0, irPaused = reduce, irVisible = true, irTimer = 0;
  function irRender(prev) {
    irNames.forEach(function (n, i) { n.classList.toggle("is-on", i === irT); n.classList.toggle("is-out", i === prev && i !== irT); });
    irCount.textContent = pad(irT + 1);
    irTrack.classList.remove("is-run"); void irTrack.offsetWidth; if (running()) irTrack.classList.add("is-run");
  }
  function running() { return !irPaused && irVisible && chapter === 0; }
  function ingSync() {
    clearInterval(irTimer); irTimer = 0;
    irTrack.classList.toggle("is-run", running());
    if (running()) irTimer = setInterval(function () { if (!document.hidden) { var p = irT; irT = (irT + 1) % ING.length; irRender(p); } }, 3000);
  }
  irBtn.addEventListener("click", function () {
    irPaused = !irPaused; irBtn.setAttribute("aria-pressed", irPaused);
    irBtn.setAttribute("aria-label", irPaused ? "Play ingredient animation" : "Pause ingredient animation");
    $("svg", irBtn).innerHTML = irPaused ? '<path d="M8.5 6.2v11.6L18 12z"/>' : '<path d="M9 6.5v11M15 6.5v11"/>';
    ingSync();
  });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { irVisible = e[0].isIntersecting; ingSync(); }, { threshold: 0.2 }).observe(ir);
  function placeIng() {
    var l = innerWidth, f = innerHeight, R = 0;
    if (l >= 1181 && f >= 600) { var k = 0.4 * l - 0.225 * f - 28 - Math.max(40, 0.04 * l); R = k >= 272 ? Math.min(340, Math.floor(k)) : 0; }
    var dock = $(".ir-dock"), inl = $(".ir-inline");
    if (R > 0) {
      if (!dock) { dock = document.createElement("div"); dock.className = "ir-dock"; tHero.insertBefore(dock, tHero.firstChild); }
      dock.style.setProperty("--ir-w", R + "px"); if (ir.parentNode !== dock) dock.appendChild(ir);
    } else { if (ir.parentNode !== inl) inl.appendChild(ir); dock && dock.remove(); }
  }

  /* hero product spotlight cycle */
  if (reduce) { spot = D.HERO_SPOTLIGHT[0]; }
  else setTimeout(function () {
    var i = -1, go = function () { if (chapter !== 0 || document.hidden) return; i = (i + 1) % D.HERO_SPOTLIGHT.length; spot = D.HERO_SPOTLIGHT[i]; setSpot(); };
    go(); setInterval(go, 4200);
  }, 2800);
  /* pointer parallax */
  if (!reduce && fine) addEventListener("pointermove", function (e) {
    requestAnimationFrame(function () { storyEl.style.setProperty("--px", (e.clientX / innerWidth * 2 - 1).toFixed(3)); storyEl.style.setProperty("--py", (e.clientY / innerHeight * 2 - 1).toFixed(3)); });
  }, { passive: true });

  if (reduce) { storyEl.classList.add("is-still"); setChapter(0); }
  else {
    mqMob.addEventListener ? mqMob.addEventListener("change", relayout) : mqMob.addListener(relayout);
    addEventListener("scroll", sched, { passive: true }); addEventListener("resize", relayout);
    relayout(); tick(); setTimeout(relayout, 400); document.fonts && document.fonts.ready && document.fonts.ready.then(relayout);
  }
  if (reduce) placeIng();
  setChapter(0); ingSync();

  /* ═════════ KIT EXPLORER ═════════ */
  var kTabs = $$(".kit-tab"), kImgs = $$(".ks-img"), kLights = $$(".ks-light"), kPanes = $$(".ki3-pane"), kNum = $(".ks-num"), kPanel = $("#kit-panel");
  function selectKit(id, focus) {
    var s = P.findIndex(function (p) { return p.id === id; });
    kTabs.forEach(function (t, i) { var on = i === s; t.classList.toggle("is-on", on); t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    kImgs.forEach(function (im, i) { im.classList.toggle("is-on", i === s); im.style.setProperty("--dir", i < s ? -1 : 1); });
    kLights.forEach(function (l, i) { l.classList.toggle("is-on", i === s); });
    kPanes.forEach(function (p, i) { p.classList.toggle("is-on", i === s); p.setAttribute("aria-hidden", i !== s); });
    kNum.textContent = P[s].no; restart(kNum); kPanel.setAttribute("aria-labelledby", "tab-" + id);
    track("product_select", { product: id });
  }
  kTabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectKit(P[i].id); });
    t.addEventListener("keydown", function (e) {
      var n = null, g = P.length;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (i + 1) % g; if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (i - 1 + g) % g;
      if (e.key === "Home") n = 0; if (e.key === "End") n = g - 1;
      if (n !== null) { e.preventDefault(); selectKit(P[n].id, true); }
    });
  });

  /* ═════════ SEVEN-DAY ROUTINE ═════════ */
  var days = $$(".day"), am = $(".rt-panel.am"), pm = $(".rt-panel.pm"), dayPanel = $("#day-panel");
  var names = function (ids) { return ids.map(function (id) { return D.byId[id].name; }).join(" and "); };
  function paint(panel, ids, use, day) {
    $(".rt-day", panel).textContent = "Day " + pad(day);
    var ins = $(".rt-instr", panel); ins.textContent = names(use); restart(ins);
    $$(".pthumb", panel).forEach(function (f, i) {
      var on = use.indexOf(ids[i]) > -1; f.classList.toggle("is-on", on);
      var b = $(".use-badge", f); b.classList.toggle("on", on); b.textContent = on ? "Use today" : "Not today";
    });
  }
  function selectDay(n, focus) {
    var r = D.ROUTINE[n - 1];
    days.forEach(function (d, i) { var on = i === n - 1; d.classList.toggle("is-on", on); d.setAttribute("aria-selected", on); d.tabIndex = on ? 0 : -1; if (on && focus) d.focus(); });
    dayPanel.setAttribute("aria-labelledby", "day-" + n);
    paint(am, ["shampoo", "day"], r.am, n); paint(pm, ["anagenix", "night"], r.pm, n);
    $$("#week-table tbody tr").forEach(function (tr, i) { tr.classList.toggle("is-cur", i === n - 1); });
    track("routine_day_select", { day: n });
  }
  days.forEach(function (d, i) {
    d.addEventListener("click", function () { selectDay(i + 1); });
    d.addEventListener("keydown", function (e) {
      var n = null; if (e.key === "ArrowRight") n = (i + 1) % 7; if (e.key === "ArrowLeft") n = (i + 6) % 7; if (e.key === "Home") n = 0; if (e.key === "End") n = 6;
      if (n !== null) { e.preventDefault(); selectDay(n + 1, true); }
    });
  });
  var weekBtn = $(".week-btn"), weekBody = $("#week-table"), week = $(".week");
  weekBtn.addEventListener("click", function () {
    var open = weekBtn.getAttribute("aria-expanded") !== "true";
    weekBtn.setAttribute("aria-expanded", open); weekBody.dataset.open = open; week.classList.toggle("is-open", open);
    open ? weekBody.removeAttribute("inert") : weekBody.setAttribute("inert", "");
    $("span", weekBtn).textContent = (open ? "Hide" : "View") + " the full week";
  });

  /* ═════════ WHO IT'S FOR ═════════ */
  var seg = $(".seg"), segBtns = $$("button", seg), segPill = $(".seg-pill"), panes = $$(".cx-pane"), keys = Object.keys(D.CONCERNS);
  var whoState = { male: { sel: 0, swaps: 0 }, female: { sel: 0, swaps: 0 } };
  function infoHTML(g, a, i) {
    var n = D.CONCERNS[g].items.length, w = a.name.split(" ");
    return '<p class="cx-no"><b>' + pad(i + 1) + "</b> / " + pad(n) + " · " + D.CONCERNS[g].label + '</p><h3 class="cx-name">' + esc(w[0]) + ' <span class="serif">' + esc(w.slice(1).join(" ")) + "</span></h3>" +
      (a.clinical ? '<p class="cx-clin">' + esc(a.clinical) + "</p>" : "") + '<p class="cx-text">' + esc(a.text) + '</p><ul class="cx-tags" aria-label="Typical areas">' + a.areas.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
  }
  function renderConcern(g) {
    var st = whoState[g], items = D.CONCERNS[g].items, pane = panes[keys.indexOf(g)], n = items.length, sfx = st.swaps % 2 ? "a" : "b";
    $$(".sx-card", pane).forEach(function (c, i) {
      var front = st.sel === i;
      c.className = "sx-card " + (front ? "is-front" : "is-back") + (st.swaps ? " " + (front ? "in-" : "out-") + sfx : "");
      c.setAttribute("aria-hidden", !front);
      var im = $("img", c); im.alt = front ? D.WHO_IMAGES[g][i].alt : "";
    });
    $(".sx-page", pane).innerHTML = "<b>" + pad(st.sel + 1) + "</b> / " + pad(n);
    $$(".sx-dots button", pane).forEach(function (b, i) { b.classList.toggle("is-on", st.sel === i); b.setAttribute("aria-pressed", st.sel === i); });
    $(".sx-swap", pane).setAttribute("aria-label", "Next concern: " + items[(st.sel + 1) % n].name);
    $(".cx-infos", pane).innerHTML = items.map(function (a, i) { return i === st.sel ? "" : '<div class="cx-info cx-ghost" aria-hidden="true">' + infoHTML(g, a, i) + "</div>"; }).join("") +
      '<div class="cx-info" aria-live="polite">' + infoHTML(g, items[st.sel], st.sel) + "</div>";
  }
  keys.forEach(function (g, gi) {
    var pane = panes[gi];
    function pick(i) { whoState[g].sel = i; whoState[g].swaps++; renderConcern(g); track("who_concern_select", { gender: g, concern: i }); }
    $$(".sx-card", pane).forEach(function (c, i) { c.addEventListener("click", function () { if (whoState[g].sel !== i) pick(i); }); });
    $$(".sx-dots button", pane).forEach(function (b, i) { b.addEventListener("click", function () { if (whoState[g].sel !== i) pick(i); }); });
    $(".sx-swap", pane).addEventListener("click", function () { pick((whoState[g].sel + 1) % D.CONCERNS[g].items.length); });
  });
  function selectGender(g, focus) {
    var gi = keys.indexOf(g);
    segBtns.forEach(function (b, i) { var on = i === gi; b.classList.toggle("is-on", on); b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    segPill.style.transform = "translateX(" + (gi ? 100 : 0) + "%)";
    panes.forEach(function (p, i) { p.classList.toggle("is-on", i === gi); p.setAttribute("aria-hidden", i !== gi); i === gi ? p.removeAttribute("inert") : p.setAttribute("inert", ""); });
    whoState = { male: { sel: 0, swaps: 0 }, female: { sel: 0, swaps: 0 } }; keys.forEach(renderConcern);
    track("who_gender_select", { gender: g });
  }
  segBtns.forEach(function (b, i) {
    b.addEventListener("click", function () { if (!b.classList.contains("is-on")) selectGender(keys[i]); });
    b.addEventListener("keydown", function (e) {
      var n = null; if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % keys.length; if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + keys.length) % keys.length;
      if (n !== null) { e.preventDefault(); selectGender(keys[n], true); }
    });
  });

  /* ═════════ VIDEO ═════════ */
  var V = D.VIDEO, vModal = $("#video-modal"), vid = $("video", vModal), vTopics = $(".vid-topics"), vModalTopics, vClose;
  vModalTopics = vTopics.cloneNode(true); vModalTopics.classList.add("in-modal"); $(".modal-video", vModal).appendChild(vModalTopics);
  var chapterAt = function (t) { return V.chapters.reduce(function (a, c, i) { return t >= c.t ? i : a; }, 0); };
  function markChapter(i) { $$("button", vModalTopics).forEach(function (b, k) { b.classList.toggle("is-on", k === i); k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"); }); }
  function openVideo(t, i) {
    if (!vid.getAttribute("src")) {
      vid.src = V.src; vid.preload = "metadata";
      var tr = document.createElement("track"); tr.kind = "captions"; tr.srclang = "en"; tr.label = "English"; tr.default = true;
      try { tr.src = URL.createObjectURL(new Blob([window.__VTT], { type: "text/vtt" })); } catch (e) { tr.src = V.captions; } vid.appendChild(tr);
    }
    markChapter(i);
    vClose = openModal(vModal, function () { try { vid.pause(); } catch (e) {} });
    var start = function () { try { vid.currentTime = t; } catch (e) {} vid.play().catch(function () {}); };
    vid.readyState >= 1 ? start() : vid.addEventListener("loadedmetadata", start, { once: true });
    track("explainer_video_play", { chapter: i });
  }
  vid.addEventListener("timeupdate", function () { markChapter(chapterAt(vid.currentTime)); });
  $(".vid-poster").addEventListener("click", function () { openVideo(0, 0); });
  $$("button", vTopics).forEach(function (b, i) { b.addEventListener("click", function () { openVideo(V.chapters[i].t, i); }); });
  $$("button", vModalTopics).forEach(function (b, i) { b.addEventListener("click", function () { try { vid.currentTime = V.chapters[i].t; } catch (e) {} vid.play().catch(function () {}); markChapter(i); track("explainer_video_chapter", { chapter: i }); }); });

  /* ═════════ FAQ ═════════ */
  var qas = $$(".qa");
  qas.forEach(function (qa, i) {
    $("button", qa).addEventListener("click", function () {
      var willOpen = !qa.classList.contains("is-open");
      qas.forEach(function (q, k) {
        var o = willOpen && k === i; q.classList.toggle("is-open", o); $("button", q).setAttribute("aria-expanded", o);
        var body = $(".acc-body", q); body.dataset.open = o; o ? body.removeAttribute("inert") : body.setAttribute("inert", "");
      });
      track("faq_toggle", { index: i, open: willOpen });
    });
  });

  /* social + initial state */
  $$(".ft-social a").forEach(function (a) { a.addEventListener("click", function () { track("social_click", { where: "footer" }); }); });
  selectKit(P[0].id); selectDay(1); selectGender("male");
  window.__follisixReady = true;
})();
