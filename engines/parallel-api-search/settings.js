import {
  DEFAULT_MAX_RESULTS,
  DEFAULT_MODE,
  DEFAULT_SNIPPET_CHARS,
  MAX_RESULTS_LIMIT,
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
    description:
      "Generate an API key on platform.parallel.ai.\n**!!! IMPORTANT !!!**\nUsage counting: `/creditsRemaining` always returns a local counter.\nAfter each successful search, the plugin adds the count of the response's usage entry (sku_search, fallback 1) to a monthly total stored in `usage-counter.json`, reset on the 1st of each month (UTC).\nIt only covers searches made through this plugin, and resets if the file is deleted.\nFill in the optional Client ID and Refresh token below to also get your real balance.",
  },
  {
    key: "clientId",
    label: "Account API Client ID",
    type: "text",
    placeholder: "Optional",
    description:
      "Optional, enables the real balance in `/creditsRemaining`.\nRegister once:\n`curl -X POST https://platform.parallel.ai/getServiceKeys/register -H \"Content-Type: application/json\" -d '{\"client_name\": \"degoog\"}'`\nCopy the returned `client_id`.",
  },
  {
    key: "refreshToken",
    label: "Account API Refresh token",
    type: "password",
    secret: true,
    placeholder: "Optional",
    description:
      "Get one with the [device code flow](https://docs.parallel.ai/integrations/account-api) using scope `balance:read`.\nThe plugin requests a 10 minute access token only when `/creditsRemaining` is called.\nParallel rotates the refresh token on each use, so the latest one is kept in `oauth-token.json`. Paste a new token here to replace it.\nIt expires after 30 days without use.",
  },
  {
    key: "mode",
    label: "Search mode",
    type: "select",
    options: MODES,
    default: DEFAULT_MODE,
    description:
      "Turbo (~200ms, $1/1,000): lowest latency, English and Japanese only.\nFast (~700ms, $1/1,000): high quality, sub-second, shorter excerpts.\nBasic (~1s, $5/1,000 requests): extended snippets, best with 2-3 queries.\nAdvanced (~3s, $5/1,000): deepest multi-hop retrieval.\nEquivalences assume a $5 credit and 10 results per search.",
  },
  {
    key: "maxResults",
    label: "Max results",
    type: "text",
    default: String(DEFAULT_MAX_RESULTS),
    placeholder: String(DEFAULT_MAX_RESULTS),
    description: `Results per search (1-${MAX_RESULTS_LIMIT}). Prices include 10 results; more would cost extra.`,
  },
  {
    key: "snippetChars",
    label: "Snippet length",
    type: "select",
    options: ["200", "400", "600", "1000", "2000"],
    default: String(DEFAULT_SNIPPET_CHARS),
    description: "Maximum characters kept from the excerpts of each result.",
  },
  {
    key: "parallelApiInfo",
    type: "info",
    fieldset: "API endpoint information",
    description:
      "**IMPORTANT: this engine exposes an API endpoint, visible in degoog's API playground and usable in the Notification Center plugin.**\n\n" +
      "**A monitor is already preconfigured and enabled in the Notification Center plugin.**\n\n" +
      "If you prefer, you can define a rule to monitor this endpoint in the Notification Center by adding an API monitor with:\n" +
      "**API endpoint:** `/api/engine/poulpor-degoog-stuff-parallel-api-search/creditsRemaining`\n" +
      "**JSON path:** `searches` (searches made this month through this plugin)\n\n" +
      "When the optional Client ID and Refresh token are filled in, the same response also provides `creditBalanceCents` (your real balance, in cents) and `pendingDebitCents`. Use `creditBalanceCents` as the JSON path to be warned when the balance gets low.",
  },
];
