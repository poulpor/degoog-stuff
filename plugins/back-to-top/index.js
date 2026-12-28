const DEFAULT_ICON = "arrow-up";
const DEFAULT_RADIUS = 50;
const POSITIONS = ["left", "center", "between", "right"];
const DEFAULT_POSITION = "right";
const DEFAULT_FADE = false;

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
}

export default {
  name: "Back to top",
  description:
    "Adds a floating button with a scroll-progress ring on the results and settings pages. Click it to scroll back to the top. The Font Awesome icon, the corner radius (0 = square, 50 = round), the position (right, left or centered on the header) and an optional background fade behind the button can be set in the settings.",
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
      key: "position",
      label: "Position",
      type: "select",
      options: POSITIONS,
      default: DEFAULT_POSITION,
      description:
        "right: aligned with the settings gear. left: mirror of the right position. center: centered on the results header. between: in the gap between the results and the right sidebar.",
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
          },
          { headers: { "Cache-Control": "no-store" } }
        ),
    },
  ],

  execute() {
    return { title: "Back to top" };
  },
};
