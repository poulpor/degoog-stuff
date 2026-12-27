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
    type: "toggle",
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
      "Optional two-letter ISO country code used to geo-target results. Defaults to US on Firecrawl's side when empty. The region of the current search, when present, takes precedence.",
  },
  {
    key: "location",
    label: "Location",
    type: "text",
    placeholder: "Paris,Ile-de-France,France",
    description:
      "Optional location to geo-target results more precisely, for example `Germany` or `San Francisco,California,United States`. Firecrawl recommends setting it together with the country. It is ignored when the region of the current search differs from the country configured above.",
  },
  {
    key: "includeDomains",
    label: "Only these domains",
    type: "textarea",
    placeholder: "example.com\ndocs.example.org",
    description:
      "Optional. Restrict results to these domains, one per line or separated by commas. Hostnames only: protocol and path are removed automatically. Takes precedence over the exclusion list below.",
  },
  {
    key: "excludeDomains",
    label: "Excluded domains",
    type: "textarea",
    placeholder: "pinterest.com\nquora.com",
    description:
      "Optional. Remove results from these domains, one per line or separated by commas. Ignored when the list above is filled in.",
  },
  {
    key: "firecrawlApiInfo",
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
