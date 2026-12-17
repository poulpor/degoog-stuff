export const SETTINGS_SCHEMA = [
  {
    key: "apiKey",
    label: "API Key",
    type: "password",
    secret: true,
    required: true,
    placeholder: "fc-...",
    description:
      "Get an API key at firecrawl.dev. Each search returns a single page of 10 results and costs 2 credits, so the 1000-credit allowance covers about 500 searches per 30-day cycle.",
  },
  {
    key: "safeSearch",
    label: "Safe search",
    type: "checkbox",
    default: false,
    description:
      "Enable Firecrawl's `safe` filter to omit explicit content from results.",
  },
  {
    key: "country",
    label: "Country",
    type: "text",
    placeholder: "FR",
    description:
      "Optional two-letter ISO country code used to geo-target results. Defaults to US on Firecrawl's side when empty.",
  },
  {
    key: "firecrawlApiInfo",
    type: "info",
    fieldset: "API endpoint information",
    description:
      "**IMPORTANT: this engine exposes an API endpoint, visible in degoog's API playground and usable in the Notification Center plugin, to display remaining credits.**\n\n" +
      "In Notification Center, add an API monitor with:\n" +
      "**API endpoint:** `/api/engine/poulpor-degoog-stuff-firecrawl-api-search/credits`\n" +
      "**JSON path:** `remainingCredits`\n\n" +
      "The same response also provides `estimatedSearches`, `billingPeriodEnd` and `daysRemaining`, following the 30-day billing cycle of your account rather than the calendar month.",
  },
];