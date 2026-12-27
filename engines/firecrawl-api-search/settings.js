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
  },
  {
    type: "info",
    fieldset: "API endpoint information",
    description:
      "**This engine exposes an API endpoint (visible in degoog's API playground) that returns the remaining credits.**\n\n" +
      "**A monitor is already preconfigured and enabled in the Notification Center plugin**: it shows your balance as an info notification, and you can set an alert value in that plugin's \"Firecrawl\" settings to be warned when the balance falls below it.\n\n" +
      "If you prefer, you can define a rule to monitor this endpoint in the Notification Center by adding an API monitor with:\n" +
      "**API endpoint:** `/api/engine/poulpor-degoog-stuff-firecrawl-api-search/credits`\n" +
      "**JSON path:** `remainingCredits`\n\n" +
      "The same response also provides `estimatedSearches`, `billingPeriodEnd` and `daysRemaining`, following the 30-day billing cycle of your account rather than the calendar month.",
  },
];
