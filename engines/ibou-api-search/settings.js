export const SETTINGS_SCHEMA = [
  {
    key: "apiKey",
    label: "API Key",
    type: "password",
    secret: true,
    required: true,
    placeholder: "Enter your ibou API key",
    description: "Create an API key in the ibou Platform dashboard.",
  },
  {
    key: "maxResults",
    label: "Results per search",
    type: "number",
    default: "10",
    min: 1,
    max: 20,
    description: "Number of results returned by ibou (1–20).",
  },
  {
    key: "detail",
    label: "Result detail",
    type: "select",
    options: ["results", "passage"],
    default: "results",
    description:
      "results costs 2 units per call; passage adds the best matching passage and costs 3 units.",
  },
  {
    key: "ibouApiInfo",
    type: "info",
    fieldset: "API endpoint information",
    description:
      "**IMPORTANT: this engine exposes an API endpoint, visible in degoog's API playground and usable in the Notification Center plugin, to display remaining units.**\n\n" +
      "**A monitor is already preconfigured and enabled in the Notification Center plugin**: it shows your balance as an info notification, and you can set an alert value in that plugin's \"ibou\" settings to be warned when the balance falls below it.\n\n" +
      "If you prefer, you can define a rule to monitor this endpoint in the Notification Center by adding an API monitor with:\n" +
      "**API endpoint:** `/api/engine/poulpor-degoog-stuff-ibou-api-search/units-remaining`\n" +
      "**JSON path:** `remaining`\n\n" +
      "The value is read from the `x-units-remaining` header of the last search, so it stays `null` until at least one search has been run since the plugin started.",
  },
];
