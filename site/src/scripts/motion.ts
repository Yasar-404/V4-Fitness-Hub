// @ts-nocheck: plain ES5, DOM-only script (no framework, no dependencies).
/* ==========================================================================
   V4 FITNESS — MOTION & INTERACTION  v0.1
   No dependencies. Progressive enhancement: everything works without it.
   - Reveals:   [data-reveal] | ="lines" | ="wipe"   ; stagger via [data-stagger] parent
   - Counters:  [data-count="1000"] (final value must already be in the HTML)
   - Nav:       .v4-nav  → .is-scrolled (stays visible; solid + compact after 48px)
   - Dropdown:  [data-dropdown] > [data-dropdown-toggle] + .v4-dropdown__panel
   - Menu:      [data-menu-toggle][aria-controls=id] → #id.v4-menu
   - Dialog:    [data-dialog-open="id"] / [data-dialog-close]
   ========================================================================== */
(function () {
  "use strict";

  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  // data-motion-off: the head fallback already showed everything; never hide it again.
  var motionOK = !reduce.matches && "IntersectionObserver" in window && !doc.hasAttribute("data-motion-off");
  if (motionOK) doc.classList.add("v4-motion");

  /* ---------- Reveals ---------------------------------------------------- */
  function prepReveals(root) {
    root.querySelectorAll("[data-stagger]").forEach(function (group) {
      var kids = group.querySelectorAll(":scope > [data-reveal]");
      kids.forEach(function (el, i) { el.style.setProperty("--i", Math.min(i, 5)); });
    });
    root.querySelectorAll('[data-reveal="lines"]').forEach(function (el) {
      el.querySelectorAll(".v4-line > span").forEach(function (s, i) { s.style.setProperty("--l", i); });
    });
  }

  function initReveals() {
    var els = document.querySelectorAll("[data-reveal]");
    if (!motionOK) { els.forEach(function (el) { el.classList.add("is-in"); }); return; }
    prepReveals(document);
    // A wipe starts fully clipped; observing its unclipped parent instead makes the
    // trigger independent of how a browser treats clipped targets.
    var proxyFor = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var targets = (proxyFor.get(e.target) || []).slice();
        if (e.target.hasAttribute("data-reveal")) targets.push(e.target);
        targets.forEach(function (t) { t.classList.add("is-in"); });
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -5% 0px" });
    els.forEach(function (el) {
      var watch = el.getAttribute("data-reveal") === "wipe" && el.parentElement ? el.parentElement : el;
      if (watch !== el) {
        if (!proxyFor.has(watch)) proxyFor.set(watch, []);
        proxyFor.get(watch).push(el);
      }
      io.observe(watch);
    });

    // Hero: play on load rather than on intersection
    document.querySelectorAll(".v4-hero").forEach(function (h) {
      requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add("is-in"); }); });
    });
  }

  /* ---------- Count-up --------------------------------------------------- */
  function initCounters() {
    if (!motionOK) return; // final values are already in the markup
    var fmt = new Intl.NumberFormat("en-IN");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, target = +el.getAttribute("data-count"), start = null, dur = 1200;
        var textNode = el.firstChild;
        function tick(t) {
          if (start === null) start = t;
          var p = Math.min((t - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 4);
          textNode.nodeValue = fmt.format(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(tick);
        }
        textNode.nodeValue = "0";
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll("[data-count]").forEach(function (el) {
      if (el.firstChild && el.firstChild.nodeType === 3) io.observe(el);
    });
  }

  /* ---------- Navigation ------------------------------------------------- */
  function initNav() {
    var nav = document.querySelector(".v4-nav:not(.v4-nav--static)");
    if (!nav) return;
    // The bar stays put: it only switches to its solid, compact state once the page scrolls.
    // Hysteresis (on at 48px, off below 24px) stops it flickering at the threshold.
    var ticking = false;
    function update() {
      var y = window.scrollY;
      var scrolled = nav.classList.contains("is-scrolled");
      if (!scrolled && y > 48) nav.classList.add("is-scrolled");
      else if (scrolled && y < 24) nav.classList.remove("is-scrolled");
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* ---------- Dropdown --------------------------------------------------- */
  function initDropdowns() {
    document.querySelectorAll("[data-dropdown]").forEach(function (dd) {
      var btn = dd.querySelector("[data-dropdown-toggle]");
      if (!btn) return;
      var openedByHover = false;
      function set(open) {
        if (!open) openedByHover = false;
        dd.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
      }
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        // A click on a panel that hover opened pins it open; the next click closes it.
        if (openedByHover) { openedByHover = false; set(true); return; }
        set(btn.getAttribute("aria-expanded") !== "true");
      });
      // Desktop pointer: open on hover with a short intent delay, close after leaving.
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        var openT, closeT;
        dd.addEventListener("mouseenter", function () {
          clearTimeout(closeT);
          openT = setTimeout(function () {
            if (btn.getAttribute("aria-expanded") !== "true") { set(true); openedByHover = true; }
          }, 90);
        });
        dd.addEventListener("mouseleave", function () {
          clearTimeout(openT);
          closeT = setTimeout(function () {
            if (openedByHover || !dd.contains(document.activeElement) || document.activeElement === btn) set(false);
          }, 220);
        });
      }
      // Arrow down from the trigger moves into the panel.
      btn.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") {
          e.preventDefault(); set(true);
          var first = dd.querySelector(".v4-dropdown__panel a");
          if (first) first.focus();
        }
      });
      document.addEventListener("click", function (e) { if (!dd.contains(e.target)) set(false); });
      dd.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { set(false); btn.focus(); }
      });
      dd.addEventListener("focusout", function (e) {
        if (e.relatedTarget && !dd.contains(e.relatedTarget)) set(false);
      });
    });
  }

  /* ---------- Mobile menu ------------------------------------------------ */
  function initMenu() {
    document.querySelectorAll("[data-menu-toggle]").forEach(function (btn) {
      var menu = document.getElementById(btn.getAttribute("aria-controls"));
      if (!menu) return;
      menu.querySelectorAll("[data-menu-item]").forEach(function (el, i) { el.style.setProperty("--i", i); });
      function focusables() {
        return [btn].concat([].slice.call(menu.querySelectorAll("a[href], button:not([disabled])")));
      }
      function set(open) {
        menu.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
        btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        doc.classList.toggle("v4-menu-open", open);
        doc.style.overflow = open ? "hidden" : "";
        menu.toggleAttribute("inert", !open);
      }
      menu.setAttribute("inert", "");
      btn.addEventListener("click", function () { set(btn.getAttribute("aria-expanded") !== "true"); });
      menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
      document.addEventListener("keydown", function (e) {
        if (btn.getAttribute("aria-expanded") !== "true") return;
        if (e.key === "Escape") { set(false); btn.focus(); return; }
        if (e.key !== "Tab") return;
        var f = focusables(), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });
      window.matchMedia("(min-width: 1024px)").addEventListener("change", function (m) { if (m.matches) set(false); });
    });
  }

  /* ---------- Dialog ----------------------------------------------------- */
  function initDialogs() {
    document.querySelectorAll("[data-dialog-open]").forEach(function (btn) {
      var dlg = document.getElementById(btn.getAttribute("data-dialog-open"));
      if (!dlg || typeof dlg.showModal !== "function") return;
      btn.addEventListener("click", function () { dlg.showModal(); });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); }); // backdrop
      dlg.querySelectorAll("[data-dialog-close]").forEach(function (c) {
        c.addEventListener("click", function () { dlg.close(); });
      });
      dlg.addEventListener("close", function () { btn.focus(); });
    });
  }

  function init() {
    doc.setAttribute("data-motion-ready", "");
    initReveals(); initCounters(); initNav(); initDropdowns(); initMenu(); initDialogs();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
