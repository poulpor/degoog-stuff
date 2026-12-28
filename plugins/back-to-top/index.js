const DEFAULT_ICON = "arrow-up";
const DEFAULT_RADIUS = 50;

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

let settings = { icon: DEFAULT_ICON, borderRadius: DEFAULT_RADIUS };

function applySettings(saved = {}) {
  settings.icon = ICONS.includes(saved.icon) ? saved.icon : DEFAULT_ICON;

  const radius = Number(saved.borderRadius);
  settings.borderRadius = Number.isFinite(radius)
    ? Math.min(50, Math.max(0, radius))
    : DEFAULT_RADIUS;
}

export default {
  name: "Back to top",
  description:
    "Adds a floating button (bottom-right) with a scroll-progress ring on the results and settings pages. Click it to scroll back to the top. The Font Awesome icon and the corner radius (0 = square, 50 = round) can be set in the settings.",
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
          { icon: settings.icon, borderRadius: settings.borderRadius },
          { headers: { "Cache-Control": "no-store" } }
        ),
    },
  ],

  execute() {
    return { title: "Back to top" };
  },
};
