import {
  DEFAULT_MAX_RESULTS,
  DEFAULT_MODE,
  DEFAULT_SNIPPET_CHARS,
  MODES,
} from "./const/search.js";

export const SETTINGS_SCHEMA = [
  {
    key: "apiKey",
    label: "API Key",
    type: "password",
    secret: true,
    required: true,
    placeholder: "Enter your API key",
    description: "Generate an API key on platform.parallel.ai.\n**!!! IMPORTANT !!!**\nUsage counting: `/creditsRemaining` always returns a local counter.\nAfter each successful search, the plugin adds the count of the response's usage entry (sku_search, fallback 1) to a monthly total stored in `usage-counter.json`, reset on the 1st of each month (UTC).\nIt only covers searches made through this plugin, and resets if the file is deleted.\nFill in the optional Client ID and Refresh token below to also get your real balance.",
  },
  {
    key: "clientId",
    label: "Account API Client ID",
    type: "text",
    placeholder: "Optional",
    description: "Optional, enables the real balance in `/creditsRemaining`.\nRegister once:\n`curl -X POST https://platform.parallel.ai/getServiceKeys/register -H \"Content-Type: application/json\" -d '{\"client_name\": \"degoog\"}'`\nCopy the returned `client_id`.",
  },
  {
    key: "refreshToken",
    label: "Account API Refresh token",
    type: "password",
    secret: true,
    placeholder: "Optional",
    description: "Get one with the [device code flow](https://docs.parallel.ai/integrations/account-api) using scope `balance:read`.\nThe plugin requests a 10 minute access token only when `/creditsRemaining` is called.\nParallel rotates the refresh token on each use, so the latest one is kept in `oauth-token.json`. Paste a new token here to replace it.\nIt expires after 30 days without use.",
  },
  {
    key: "mode",
    label: "Search mode",
    type: "select",
    options: MODES,
    default: DEFAULT_MODE,
    description: "Turbo (~200ms, $1/1,000): lowest latency, English and Japanese only.\nFast (~700ms, $1/1,000): high quality, sub-second, shorter excerpts.\nBasic (~1s, $5/1,000 requests): extended snippets, best with 2-3 queries.\nAdvanced (~3s, $5/1,000): deepest multi-hop retrieval.\nEquivalences assume a $5 credit and 10 results per search."
  },
  {
    key: "maxResults",
    label: "Max results",
    type: "number",
    default: DEFAULT_MAX_RESULTS,
    min: 1,
    max: 10,
    description:
      "Results per search (1-10). Prices include 10 results; more would cost extra.",
  },
  {
    key: "snippetChars",
    label: "Snippet length",
    type: "number",
    default: DEFAULT_SNIPPET_CHARS,
    min: 100,
    max: 2000,
    description: "Maximum characters kept from the excerpts of each result.",
  },
  {
    key: "linkupApiInfo",
    type: "info",
    fieldset: "API endpoint information",
    description:
      "**IMPORTANT: this engine exposes an API endpoint, visible in degoog's API playground and usable in the Notification Center plugin, to display remaining balance.**\n\n" +
      "**A monitor is already preconfigured and enabled in the Notification Center plugin**: it shows your remaining searches for the month as an info notification, and you can set an alert value in that plugin's \"parallel\" settings to be warned when the allowed searches falls below it.\n\n" +
      "If you prefer, you can define a rule to monitor this endpoint in the Notification Center by adding an API monitor with:\n" +
      "**API endpoint:** `/api/engine/poulpor-degoog-stuff-parallel-api-search/creditsRemaining`\n" +
      "**JSON path:** `searches`\n\n" +
      "The balance is expressed in USD. The same response also provides `estimatedSearches` and `costPerSearchUsd`, based on the depth selected below.",
  },
];
];
