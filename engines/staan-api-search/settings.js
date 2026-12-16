import { MARKETS, DEFAULT_MARKET } from "./const/regions.js";

export const SETTINGS_SCHEMA = [
  {
    key: "apiKey",
    label: "API Key",
    type: "password",
    secret: true,
    required: true,
    placeholder: "Enter your API key",
    description: "Get an API key at staan.ai",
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
    key: "consoleApiKey",
    label: "Console API Key",
    type: "password",
    secret: true,
    placeholder: "YOUR_CONSOLE_API_KEY",
    description:
      "Used to access the `https://api.staan.ai/v1/usage` endpoint (see [Staan documentation](https://docs.staan.ai/api/management#usage) for details). " +
      "You can use the same Search API key you set above to access this endpoint.\n" +
      "If set, an API endpoint will be available at `/api/engine/poulpor-degoog-stuff-staan-api-search/creditsRemaining`, " +
      "exposing information such as your monthly credits remaining. You can then create a notification in the " +
      "[Notification Center](https://degoog-org.github.io/community-extensions/#/extension/github.com/poulpor/degoog-stuff/plugins/notification-center) plugin.",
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
];
