import { MARKETS, DEFAULT_MARKET } from "./const/regions.js";

export const SETTINGS_SCHEMA = [
  {
    key: "apiKey",
    label: "API Key",
    type: "password",
    secret: true,
    required: true,
    placeholder: "Enter your API key",
    description: "Search key used to run web searches. Get one at staan.ai.",
  },
  {
    key: "market",
    label: "Market",
    type: "select",
    options: MARKETS,
    default: DEFAULT_MARKET,
    description:
      "`Market` parameter of Staan’s Web Search API, according to the [documentation’s enumeration](https://docs.staan.ai/api/search#search-2).",
  },
  {
    key: "safesearch",
    label: "Safe search",
    type: "select",
    options: ["off", "strict"],
    default: "off",
    description:
      "`strict` filters unsafe (adult, violent) content from results. Safe searches are served by a dedicated provider, so ranking can differ from `off`. If every result is filtered, the search returns no results; if the filter is unavailable, the request fails instead of returning unfiltered results. The filter is best-effort.",
  },
  {
    key: "consoleApiKey",
    label: "Console API Key",
    type: "password",
    secret: true,
    placeholder: "YOUR_CONSOLE_API_KEY",
    description:
      "Key used to read usage from `https://api.staan.ai/v1/usage` (see [Staan documentation](https://docs.staan.ai/api/management#usage)). " +
      "Some search keys also have account scope and work here; if the route returns a 403, use a key created in the staan console instead.\n" +
      "If set, an API endpoint is available at `/api/engine/poulpor-degoog-stuff-staan-api-search/creditsRemaining`, " +
      "exposing information such as your monthly credits remaining. You can then create a notification in the " +
      "[Notification Center](https://degoog-org.github.io/community-extensions/#/extension/github.com/poulpor/degoog-stuff/plugins/notification-center) plugin.",
  },
  {
    key: "monthlyCredits",
    label: "Monthly credit limit",
    type: "number",
    default: "2000",
    min: 1,
    description:
      "Credit allowance of your staan plan, used to compute remaining credits and usage percentage.",
  },
  {
    key: "periodStart",
    label: "Credit period start",
    type: "text",
    placeholder: "YYYY-MM-DD",
    description:
      "Leave empty to use the current calendar month automatically.",
  },
  {
    key: "periodEnd",
    label: "Credit period end",
    type: "text",
    placeholder: "YYYY-MM-DD",
    description:
      "Leave empty to use the current calendar month automatically.",
  },
  {
    key: "staanApiInfo",
    type: "info",
    fieldset: "API endpoint information",
    description:
      "**IMPORTANT: this engine exposes an API endpoint, visible in degoog's API playground and usable in the Notification Center plugin, to display remaining credits.**\n\n" +
      "**A monitor is already preconfigured and enabled in the Notification Center plugin**: it shows your credits left for the month as an info notification, and you can set an alert value in that plugin's \"staan\" settings to be warned when the credits falls below it.\n\n" +
      "If you prefer, you can define a rule to monitor this endpoint in the Notification Center by adding an API monitor with:\n" +
      "**API endpoint:** `/api/engine/poulpor-degoog-stuff-staan-api-search/creditsRemaining`\n" +
      "**JSON path:** `remaining`\n\n" +
      "Other useful fields in the same response: `used`, `total`, `percentUsed` and `overLimit`. Figures are available through the previous day. Requires the Console API Key you set above.",
  }, 
];
