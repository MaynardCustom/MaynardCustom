/* Maynard Custom: photo viewer, budget guide, request form, build tracker. No libraries. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var base = document.currentScript.src.replace(/[^/]*$/, ""), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MC = (window.MC = { calm: calm, $: $, $$: $$ });
  var fire = function (n, d) { document.dispatchEvent(new CustomEvent("mc:" + n, { detail: d })); };

  /* 1. Photo viewer: arrows, swipe, zoom */
  var P = window.MC_PHOTOS || [], V, at = 0;
  function paint() {
    var p = P[at], img = $("img", V), big = p.w >= 2000 ? 2000 : p.w; V.classList.remove("zoom");
    $("source", V).srcset = base + "img/" + p.n + "-" + big + ".avif"; img.src = base + "img/" + p.n + ".webp"; img.alt = p.a; img.width = p.w; img.height = p.h;
    $("figcaption", V).textContent = p.c; $(".v-n", V).textContent = at + 1 + " / " + P.length;
  }
  MC.view = function (name) {
    if (!V) {
      V = document.createElement("dialog"); V.className = "viewer"; V.setAttribute("aria-label", "Photo viewer");
      V.innerHTML = '<figure><picture><source type="image/avif"><img alt=""></picture><figcaption></figcaption></figure><span class="v-n"></span><button class="v-x" aria-label="Close">Close</button><button class="v-p" aria-label="Previous photo">←</button><button class="v-f" aria-label="Next photo">→</button>';
      document.body.appendChild(V); var go = function (d) { at = (at + d + P.length) % P.length; paint(); }, x0 = null;
      $(".v-x", V).onclick = function () { V.close(); }; $(".v-p", V).onclick = function () { go(-1); }; $(".v-f", V).onclick = function () { go(1); };
      V.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); });
      V.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
      V.addEventListener("pointerup", function (e) { var d = e.clientX - x0; if (x0 !== null && Math.abs(d) > 50 && !V.classList.contains("zoom")) go(d < 0 ? 1 : -1); else if (e.target.tagName === "IMG") { var r = e.target.getBoundingClientRect(); e.target.style.transformOrigin = (100 * (e.clientX - r.left)) / r.width + "% " + (100 * (e.clientY - r.top)) / r.height + "%"; V.classList.toggle("zoom"); } else if (e.target === V || e.target.tagName === "FIGURE") V.close(); x0 = null; });
    }
    at = Math.max(0, P.findIndex(function (p) { return p.n === name; })); paint(); V.showModal();
  };
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-photo]"); if (b) { e.preventDefault(); MC.view(b.dataset.photo); } });

  /* 2. Brief: what the visitor wants. Any control can write to it; the form reads from it */
  var B = (MC.brief = { use: "", play: "", screen: "", budget: 0, look: [], have: [] }), KEY = "mc-brief";
  var lerp = function (a, b, t) { return a + (b - a) * Math.max(0, Math.min(1, t)); }, usd = (MC.usd = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); });
  /* Rough guide only: December 2026 prices. Change the numbers here. */
  var NEED = { "1080p": 750, "1440p": 1350, "4K": 2300 }, SAVES = { RAM: 150, "an SSD": 90, "a graphics card": 420, "a case": 80 };
  MC.advice = function () {
    var res = /4K/.test(B.screen) ? "4K" : /1440/.test(B.screen) ? "1440p" : "1080p", need = NEED[res] * (/Fortnite|Minecraft/.test(B.play) ? 0.8 : /story|everything/.test(B.play) ? 1.1 : 1);
    var m = B.budget; B.have.forEach(function (h) { need -= SAVES[h] || 0; m += SAVES[h] || 0; }); var r = B.budget / Math.max(need, 350);
    var aim = m < 1000 ? "smooth 1080p" : m < 1400 ? "fast 1080p, and 1440p in lighter games" : m < 2000 ? "strong 1440p" : m < 3000 ? "maxed-out 1440p, with 4K in reach" : "4K with headroom";
    return { res: res, ratio: r, aim: aim, fit: r < 0.85 ? "tight" : r < 1.35 ? "right" : "roomy", say: r < 0.85 ? "That’s tight for " + res + ". A good used card or a step down in resolution makes it work." : r < 1.35 ? "That’s a good match for " + res + "." : "That’s plenty for " + res + ". Some of it could go to looks, silence or storage." };
  };
  MC.split = function () {
    var t = (B.budget - 700) / 2600, s = [["Graphics card", lerp(36, 46, t), "a graphics card"], ["Processor and board", lerp(25, 20, t)], ["Memory", lerp(14, 10, t), "RAM"], ["Storage", lerp(8, 7, t), "an SSD"], ["Case, power, cooling", lerp(17, 17, t), "a case"]], free = 0;
    s.forEach(function (x) { if (x[2] && B.have.indexOf(x[2]) > -1) { var cut = x[2] === "a case" ? 6 : x[1]; x[1] -= cut; free += cut; x[3] = true; } });
    var left = s.filter(function (x) { return !x[3]; }), sum = left.reduce(function (a, x) { return a + x[1]; }, 0); left.forEach(function (x) { x[1] += (free * x[1]) / sum; }); return s;
  };
  MC.briefText = function () {
    var o = []; if (B.use) o.push("For: " + B.use); if (B.play) o.push("Plays: " + B.play); if (B.screen) o.push("Screen: " + B.screen); if (B.budget) o.push("Budget: about " + usd(B.budget)); if (B.look.length) o.push("Look: " + B.look.join(", ")); if (B.have.length) o.push("Already has: " + B.have.join(", ")); return o.join(". ") + (o.length ? "." : "");
  };
  function showBrief() {
    var t = MC.briefText();
    $$("[data-brief-out]").forEach(function (b) { b.hidden = !t; $("p", b).textContent = t; });
    $$("[data-form]").forEach(function (f) { var i = f.elements.budget; if (B.budget && (!i.value || i.dataset.auto)) { i.value = "about " + usd(B.budget); i.dataset.auto = 1; } f.elements.message.required = !t; });
  }
  MC.set = function (k, v, quiet) { B[k] = v; try { sessionStorage.setItem(KEY, JSON.stringify(B)); } catch (e) {} showBrief(); if (!quiet) fire("brief", { key: k }); };
  MC.toggle = function (k, v) { var a = B[k].slice(), i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); MC.set(k, a); };
  MC.shareLink = function () { return location.href.split("#")[0] + "#build=" + encodeURIComponent(JSON.stringify(B)); };
  document.addEventListener("click", function (e) { if (e.target.closest("[data-brief-clear]")) { Object.assign(B, { use: "", play: "", screen: "", budget: 0, look: [], have: [] }); $$("[data-form]").forEach(function (f) { if (f.elements.budget.dataset.auto) f.elements.budget.value = ""; }); MC.set("use", ""); } });
  try { var h = /#build=(.+)/.exec(location.hash), old = h ? decodeURIComponent(h[1]) : sessionStorage.getItem(KEY); if (old) { old = JSON.parse(old); Object.keys(B).forEach(function (k) { if (typeof old[k] === typeof B[k]) B[k] = old[k]; }); } } catch (e) {}
  showBrief();

  document.addEventListener("click", function (e) { var a = e.target.closest("[data-want]"); if (a) $$("[data-form]").forEach(function (f) { f.elements.message.value = "I’m interested in " + a.dataset.want + "."; }); });

  /* 3. Form */
  $$("[data-form]").forEach(function (f) {
    f.elements.budget.addEventListener("input", function () { delete this.dataset.auto; });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); if (!f.reportValidity()) return; var b = $(".send", f), s = $(".status", f), was = b.textContent, d = new FormData(f), t = MC.briefText();
      if (t) d.set("message", t + "\n\n" + (d.get("message") || "(no extra notes)")); b.disabled = true; b.textContent = "Sending"; s.className = "status"; s.textContent = "";
      fetch(f.action, { method: "POST", body: d, headers: { Accept: "application/json" } }).then(function (r) { if (!r.ok) throw 0; f.reset(); s.classList.add("ok"); s.textContent = "Got it. I’ll reply within 24 hours."; fire("sent", {}); })
        .catch(function () { s.classList.add("bad"); s.innerHTML = 'That didn’t send. Please email me at <a href="mailto:maynardscustom@gmail.com">maynardscustom@gmail.com</a>.'; }).finally(function () { b.disabled = false; b.textContent = was; });
    });
  });

  /* 4. Build tracker: codes live in shared/orders.js */
  var STAGES = (MC.stages = ["Talking it over", "Quote approved", "Finding parts", "Building", "Windows and checks", "Ready"]);
  $$("[data-track]").forEach(function (f) {
    var out = $("[data-track-out]", f);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var o = (window.MC_ORDERS || {})[f.elements.code.value.trim().toUpperCase()];
      out.innerHTML = o ? "<p><b></b><span></span></p><ol>" + STAGES.map(function (s, i) { return '<li class="' + (i < o.stage ? "done" : i === o.stage ? "now" : "") + '">' + s + "</li>"; }).join("") + "</ol>" : "<p><span></span></p>";
      if (o) $("b", out).textContent = o.title; $("span", out).textContent = o ? o.note : "I don’t have a build with that code. Check the message I sent you, or email me."; fire("track", o || {});
    });
  });

  /* 5. Gentle entrances */
  var io = "IntersectionObserver" in window && !calm ? new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }) : null;
  $$("[data-in]").forEach(function (el) { io ? io.observe(el) : el.classList.add("in"); });
})();
