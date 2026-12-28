(function () {
  "use strict";

  const BTN_ID = "degoog-back-to-top";
  const GEAR_IDS = ["nav-settings-results", "nav-settings-top"];
  const THRESHOLD = 300;
  const SIZE = 40;
  const MARGIN = 24;
  const GAP = 16;
  const OFFSET_X = 0;
  const DEFAULT_ICON = "arrow-up";
  const DEFAULT_RADIUS = 50;

  let scroller = document.scrollingElement || document.documentElement;
  let iconName = DEFAULT_ICON;
  let radius = DEFAULT_RADIUS;
  let placeDirty = true;

  function isTargetPage() {
    return (
      !!document.getElementById("results-page") ||
      document.body.classList.contains("has-results") ||
      location.pathname.startsWith("/settings")
    );
  }

  function label() {
    return (document.documentElement.lang || "").toLowerCase().startsWith("fr")
      ? "Remonter en haut de la page"
      : "Back to top";
  }

  function applyConfig() {
    const btn = document.getElementById(BTN_ID);
    if (!btn) return;
    btn.style.setProperty("--dbt-radius", radius + "%");
    const i = btn.querySelector("i");
    if (i) i.className = "fa-solid fa-" + iconName;
  }

  async function loadConfig() {
    try {
      const id = typeof __PLUGIN_ID__ !== "undefined" ? __PLUGIN_ID__ : "";
      if (!id) return;
      const res = await fetch(`/api/plugin/${id}/config`, {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();

      if (typeof data.icon === "string" && /^[a-z0-9-]+$/.test(data.icon)) {
        iconName = data.icon;
      }
      const r = Number(data.borderRadius);
      if (Number.isFinite(r)) radius = Math.min(50, Math.max(0, r));

      applyConfig();
    } catch (err) {
      console.warn("[BackToTop] config unavailable:", err);
    }
  }

  function progress() {
    const max = scroller.scrollHeight - scroller.clientHeight;
    return max > 0
      ? Math.min(100, Math.max(0, (scroller.scrollTop / max) * 100))
      : 0;
  }

  function ensureButton() {
    let btn = document.getElementById(BTN_ID);
    if (btn) return btn;

    btn = document.createElement("button");
    btn.id = BTN_ID;
    btn.type = "button";
    btn.innerHTML =
      '<i class="fa-solid fa-' + iconName + '" aria-hidden="true"></i>';
    btn.title = label();
    btn.setAttribute("aria-label", label());

    btn.addEventListener("click", () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      scroller.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });

    document.body.appendChild(btn);
    applyConfig();
    placeDirty = true;
    return btn;
  }

  function findGearRect() {
    for (const id of GEAR_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return r;
    }
    return null;
  }

  function placeButton(btn) {
    if (!placeDirty) return;
    placeDirty = false;

    const vw = document.documentElement.clientWidth;
    let right = MARGIN;

    const gear = findGearRect();
    if (gear) {
      const center = gear.left + gear.width / 2;
      right = vw - (center + SIZE / 2);
    } else {
      const rp = document.getElementById("results-page");
      const layout = document.getElementById("results-layout");
      if (rp && rp.classList.contains("centered-mode") && layout) {
        const outside = vw - layout.getBoundingClientRect().right - GAP - SIZE;
        if (outside >= 12) right = outside;
      }
    }

    right = Math.max(0, right + OFFSET_X);
    right = Math.min(right, Math.max(MARGIN, vw - SIZE - MARGIN));
    btn.style.setProperty("--dbt-right", right + "px");
  }

  function update() {
    const existing = document.getElementById(BTN_ID);
    if (!isTargetPage()) {
      if (existing) existing.remove();
      return;
    }
    const btn = ensureButton();
    placeButton(btn);
    btn.classList.toggle("is-visible", scroller.scrollTop > THRESHOLD);
    btn.style.setProperty("--progress", progress().toFixed(1));
  }

  let ticking = false;
  function schedule() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  }

  function scheduleLayout() {
    placeDirty = true;
    schedule();
  }

  function onScroll(e) {
    const t = e.target;
    const el =
      t === document || t === document.documentElement || t === document.body
        ? document.scrollingElement || document.documentElement
        : t;
    if (el instanceof Element && el.scrollHeight > el.clientHeight) scroller = el;
    schedule();
  }

  function start() {
    loadConfig();
    update();
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("resize", scheduleLayout, { passive: true });
    new MutationObserver(scheduleLayout).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
