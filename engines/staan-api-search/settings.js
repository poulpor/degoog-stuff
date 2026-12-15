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
      "Console key used to read /v1/usage. It seems Search API keys can also access this endpoint for now.",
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
