import {
  DEFAULT_DEPTH,
  DEFAULT_MAX_RESULTS,
  DEPTHS,
  DEPTH_LABELS,
  MAX_RESULTS,
} from "./const/search.js";

export const SETTINGS_SCHEMA = [
  {
    key: "apiKey",
    label: "API Key",
    type: "password",
    secret: true,
    required: true,
    placeholder: "Enter your API key",
    description: "Get an API key at app.linkup.so",
  },
  {
    key: "depth",
    label: "Search depth",
    type: "select",
    options: DEPTHS,
    default: DEFAULT_DEPTH,
    description:
      "`flash` and `fast` pass the query to the index as written, without LLM interpretation. `standard` interprets the query and can run parallel sub-searches. `deep` chains multiple searches and scrapes and costs ten times more per call. See the [depth documentation](https://docs.linkup.so/pages/documentation/endpoints/search/overview.md).",
  },
  {
    key: "maxResults",
    label: "Results per search",
    type: "number",
    default: String(DEFAULT_MAX_RESULTS),
    min: 1,
    max: MAX_RESULTS,
    description: "Number of sources returned by Linkup (1–20).",
  },
  {
    key: "includeImages",
    label: "Include images",
    type: "checkbox",
    default: false,
    description:
      "Not tested. Image results are filtered out by the parser, so this has no visible effect in web search. Kept as a proof of concept for a possible future image search engine.",
  },
  {
    key: "linkupApiInfo",
    type: "info",
    fieldset: "API endpoint information",
    description:
      "**IMPORTANT: this engine exposes an API endpoint, visible in degoog's API playground and usable in the Notification Center plugin, to display remaining balance.**\n\n" +
      "**A monitor is already preconfigured and enabled in the Notification Center plugin**: it shows your balance as an info notification, and you can set an alert value in that plugin's \"linkup\" settings to be warned when the balance falls below it.\n\n" +
      "If you prefer, you can define a rule to monitor this endpoint in the Notification Center by adding an API monitor with:\n" +
      "**API endpoint:** `/api/engine/poulpor-degoog-stuff-linkup-api-search/balance`\n" +
      "**JSON path:** `balance`\n\n" +
      "The balance is expressed in USD. The same response also provides `estimatedSearches` and `costPerSearchUsd`, based on the depth selected below.",
  },
];
