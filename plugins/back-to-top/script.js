(function () {
  "use strict";

  const BTN_ID = "degoog-back-to-top";
  const FADE_ID = "degoog-back-to-top-fade";
  const GEAR_ID = "nav-settings-results";
  const DEFAULT_THRESHOLD = 1000;
  const SIZE = 40;
  const MARGIN = 24;
  const EXTRA = 20;
  const GAP = 16;
  const MIN_EDGE = 8;
  const BETWEEN_PAD = 4;
  const PLACE_OUTSIDE = true;
  const OFFSET_X = 0;
  const DEFAULT_ICON = "arrow-up";
  const DEFAULT_RADIUS = 50;
  const DEFAULT_POSITION = "right";
  const DEFAULT_BETWEEN_SHIFT = -6;
  const POSITIONS = ["right", "left", "center", "between"];

  let scroller = document.scrollingElement || document.documentElement;
  let iconName = DEFAULT_ICON;
  let radius = DEFAULT_RADIUS;
  let position = DEFAULT_POSITION;
  let fadeEnabled = false;
  let betweenShift = DEFAULT_BETWEEN_SHIFT;
  let threshold = DEFAULT_THRESHOLD;
  let placeDirty = true;

  function isTargetPage() {
    return (
      !!document.getElementById("results-page") ||
      document.body.classList.contains("has-results")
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
    placeDirty = true;
    schedule();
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
      if (POSITIONS.includes(data.position)) position = data.position;
      if (typeof data.fade === "boolean") fadeEnabled = data.fade;
      const bs = Number(data.betweenShift);
      if (Number.isFinite(bs)) betweenShift = Math.min(100, Math.max(-100, bs));
      const th = Number(data.threshold);
      if (Number.isFinite(th)) threshold = Math.min(10000, Math.max(0, th));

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
    btn.style.setProperty("--dbt-radius", radius + "%");
    placeDirty = true;
    return btn;
  }

  function ensureFade() {
    let fade = document.getElementById(FADE_ID);
    if (fade) return fade;
    fade = document.createElement("div");
    fade.id = FADE_ID;
    fade.setAttribute("aria-hidden", "true");
    document.body.appendChild(fade);
    return fade;
  }

  function findGearRect() {
    const el = document.getElementById(GEAR_ID);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  }

  function headerEl() {
    return document.getElementById("results-header");
  }

  function sideOffset(vw) {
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
    return Math.min(right + EXTRA, Math.max(0, vw - SIZE));
  }

  function outsideOffset(vw, side) {
    const header = headerEl();
    if (!header) return null;
    const r = header.getBoundingClientRect();
    if (r.width <= 0) return null;

    const free = side === "left" ? r.left : vw - r.right;
    const offset = free - GAP - SIZE;
    return Math.min(Math.max(MIN_EDGE, offset), Math.max(MIN_EDGE, vw - SIZE));
  }

  function headerCenterLeft(vw) {
    const header = headerEl();
    let cx = vw / 2;
    if (header) {
      const r = header.getBoundingClientRect();
      if (r.width > 0) cx = r.left + r.width / 2;
    }
    return Math.min(Math.max(0, cx - SIZE / 2), Math.max(0, vw - SIZE));
  }

  function betweenLeft(vw) {
    const main = document.getElementById("results-main");
    if (!main) return null;
    const m = main.getBoundingClientRect();
    if (m.width <= 0) return null;

    let left = m.right + BETWEEN_PAD;

    const layout = document.getElementById("results-layout");
    const side =
      layout &&
      [...layout.children].find(
        (c) => c !== main && c.getBoundingClientRect().width > 0
      );
    if (side) {
      const s = side.getBoundingClientRect();
      if (s.left > m.right) {
        left = Math.max(left, (m.right + s.left) / 2 - SIZE / 2);
      }
    }

    left += betweenShift;
    return Math.min(
      Math.max(left, MIN_EDGE),
      Math.max(MIN_EDGE, vw - SIZE - MIN_EDGE)
    );
  }

  function sidePx(vw, side) {
    if (PLACE_OUTSIDE) {
      const o = outsideOffset(vw, side);
      if (o !== null) return o;
    }
    return sideOffset(vw);
  }

  function placeButton(btn) {
    if (!placeDirty) return;
    placeDirty = false;

    const vw = document.documentElement.clientWidth;
    let left = "auto";
    let right = "auto";

    if (position === "left") {
      left = sidePx(vw, "left") + "px";
    } else if (position === "center") {
      left = headerCenterLeft(vw) + "px";
    } else if (position === "between") {
      const l = betweenLeft(vw);
      if (l !== null) left = l + "px";
      else right = sidePx(vw, "right") + "px";
    } else {
      right = sidePx(vw, "right") + "px";
    }

    btn.style.setProperty("--dbt-left", left);
    btn.style.setProperty("--dbt-right", right);
  }

  function update() {
    const existing = document.getElementById(BTN_ID);
    const existingFade = document.getElementById(FADE_ID);

    if (!isTargetPage()) {
      if (existing) existing.remove();
      if (existingFade) existingFade.remove();
      return;
    }

    const btn = ensureButton();
    const visible = scroller.scrollTop > threshold;

    placeButton(btn);
    btn.classList.toggle("is-visible", visible);
    btn.style.setProperty("--progress", progress().toFixed(1));

    if (fadeEnabled) {
      ensureFade().classList.toggle("is-visible", visible);
    } else if (existingFade) {
      existingFade.remove();
    }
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
