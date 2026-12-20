export const SETTINGS_SCHEMA = [
  {
    key: "braveApiInfo",
    type: "info",
    fieldset: "API endpoint information",
    description:
      "**IMPORTANT: ⚠️ this fork is deprecated, as an API endpoint was recently added in Brave API Search v1.2.0 engine, maintained by fccview in the official-extensions store.**\n\n" +
      "This engine exposes an API endpoint, visible in degoog's API playground and usable in the Notification Center plugin, to display monthly usage.**\n\n" +
      "In Notification Center, add an API monitor with:\n" +
      "**API endpoint:** `/api/engine/poulpor-degoog-stuff-brave-api-search/usage`\n" +
      "**JSON path:** `totalRequests`\n\n" +
      "The value is the number of requests consumed since the first day of the current month, as billed by Brave. It requires the Admin Key below, not the search key.",
  },
  {
    key: "apiKey",
    label: "API Key",
    type: "password",
    secret: true,
    required: true,
    placeholder: "bsk_live_v1_...",
    description: "Get an API key at brave.com/search/api. If you want to get Brave Admin API usage metrics, create a dedicated API key for this engine instead of using the initial search 'Plan key'.",
  },
  {
    key: "safeSearch",
    label: "Safe Search",
    type: "select",
    options: ["off", "moderate", "strict"],
    default: "moderate",
    description: "Filter explicit content from results.",
  },
  {
    key: "adminKey",
    label: "Admin Key",
    type: "password",
    secret: true,
    placeholder: "bsk_admin_live_...",
    description: "Admin key with the usage:read scope, used only to read monthly usage. The initial Plan key and API key are search keys and will not work here. Admin keys cannot run searches.",
  },
];
