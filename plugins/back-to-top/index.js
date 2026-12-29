const DEFAULT_ICON = "arrow-up";
const DEFAULT_RADIUS = 50;
const POSITIONS = ["right", "left", "center", "between"];
const DEFAULT_POSITION = "right";
const DEFAULT_FADE = false;
const DEFAULT_BETWEEN_SHIFT = -6;
const DEFAULT_THRESHOLD = 1000;

const ICONS = [
  "arrow-up",
  "chevron-up",
  "angle-up",
  "angles-up",
  "caret-up",
  "up-long",
  "circle-arrow-up",
  "circle-chevron-up",
  "circle-up",
  "turn-up",
  "plane-up",
  "rocket",
  "paw",
];

let settings = {
  icon: DEFAULT_ICON,
  borderRadius: DEFAULT_RADIUS,
  position: DEFAULT_POSITION,
  fade: DEFAULT_FADE,
  betweenShift: DEFAULT_BETWEEN_SHIFT,
  threshold: DEFAULT_THRESHOLD,
};

function toBool(value, fallback) {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "boolean") return value;
  return ["true", "1", "on", "yes"].includes(String(value).toLowerCase());
}

function applySettings(saved = {}) {
  settings.icon = ICONS.includes(saved.icon) ? saved.icon : DEFAULT_ICON;

  const radius = Number(saved.borderRadius);
  settings.borderRadius = Number.isFinite(radius)
    ? Math.min(50, Math.max(0, radius))
    : DEFAULT_RADIUS;

  settings.position = POSITIONS.includes(saved.position)
    ? saved.position
    : DEFAULT_POSITION;

  settings.fade = toBool(saved.fade, DEFAULT_FADE);

  const shift = Number(saved.betweenShift);
  settings.betweenShift =
    saved.betweenShift === undefined || saved.betweenShift === "" || !Number.isFinite(shift)
      ? DEFAULT_BETWEEN_SHIFT
      : Math.min(100, Math.max(-100, shift));

  const threshold = Number(saved.threshold);
  settings.threshold =
    saved.threshold === undefined || saved.threshold === "" || !Number.isFinite(threshold)
      ? DEFAULT_THRESHOLD
      : Math.min(10000, Math.max(0, threshold));
}

export default {
  name: "Back to top",
  description:
    "Adds a floating button with a scroll-progress ring on the results page. Click it to scroll back to the top.",
  trigger: "back-to-top",
  isClientExposed: false,

  settingsSchema: [
    {
      key: "icon",
      label: "Button icon",
      type: "select",
      options: ICONS,
      default: DEFAULT_ICON,
      description:
        "Font Awesome (solid) icon shown inside the button, without the fa- prefix.",
    },
    {
      key: "borderRadius",
      label: "Corner radius (%)",
      type: "number",
      default: DEFAULT_RADIUS,
      description:
        "From 0 (square) to 50 (round). Applied to the button and to its inner disc.",
    },
    {
      key: "threshold",
      label: "Scroll threshold (px)",
      type: "number",
      default: DEFAULT_THRESHOLD,
      description:
        "Distance scrolled from the top of the page (0 to 10000) before the button appears. Higher values make it appear further down the page.",
    },
    {
      key: "position",
      label: "Position",
      type: "select",
      options: POSITIONS,
      default: DEFAULT_POSITION,
      description:
        "right: aligned with the settings gear. left: mirror of the right position. center: centered on the results header. between: in the gap between the results and the right sidebar.",
    },
    {
      key: "betweenShift",
      label: "Between offset (px)",
      type: "number",
      default: DEFAULT_BETWEEN_SHIFT,
      description:
        "A special setting for Zeon, happy tinkering :) Fine horizontal adjustment for the \"between\" position, from -100 to 100. Negative moves the button left, positive moves it right.",
    },
    {
      key: "fade",
      label: "Fade behind button",
      type: "toggle",
      default: DEFAULT_FADE,
      description:
        "Shows a subtle full-width gradient (background colour to transparent) behind the button to make it easier to see.",
    },
  ],

  configure(saved = {}) {
    applySettings(saved);
  },

  routes: [
    {
      method: "get",
      path: "/config",
      handler: async () =>
        Response.json(
          {
            icon: settings.icon,
            borderRadius: settings.borderRadius,
            position: settings.position,
            fade: settings.fade,
            betweenShift: settings.betweenShift,
            threshold: settings.threshold,
          },
          { headers: { "Cache-Control": "no-store" } }
        ),
    },
  ],

  execute() {
    return { title: "Back to top" };
  },
};
