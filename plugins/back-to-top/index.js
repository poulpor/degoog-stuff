const DEFAULT_ICON = "arrow-up";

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

let settings = { icon: DEFAULT_ICON };

function applySettings(saved = {}) {
  settings.icon = ICONS.includes(saved.icon) ? saved.icon : DEFAULT_ICON;
}

export default {
  name: "Back to top",
  description:
    "Adds a floating button (bottom-right) with a scroll-progress ring on the results and settings pages. Click it to scroll back to the top. The Font Awesome icon can be chosen in the settings.",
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
          { icon: settings.icon },
          { headers: { "Cache-Control": "no-store" } }
        ),
    },
  ],

  execute() {
    return { title: "Back to top" };
  },
};