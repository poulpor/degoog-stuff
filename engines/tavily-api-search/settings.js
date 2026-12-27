import { COUNTRIES, DEFAULT_DEPTH, DEPTHS } from "./const/search.js";

export const SETTINGS_SCHEMA = [
  {
    key: "apiKey",
    label: "API Key",
    type: "password",
    secret: true,
    required: true,
    placeholder: "tvly-...",
    description:
      "Create a key at app.tavily.com. The free plan includes 1,000 credits per month, and a basic search costs 1 credit.",
  },
  {
    key: "depth",
    label: "Search depth",
    type: "select",
    options: DEPTHS,
    default: DEFAULT_DEPTH,
    description:
      "`basic` is balanced and costs 1 credit. `advanced` is more precise but costs 2 credits. `fast` and `ultra-fast` lower latency and cost 1 credit; `ultra-fast` returns a single NLP summary per result and does not support safe search.",
  },
  {
    key: "country",
    label: "Country boost",
    type: "select",
    options: COUNTRIES,
    default: "",
    description:
      "Boosts results published in this country. This is a ranking preference, not a filter: sources from other countries still appear. Leave empty for no regional preference. Only applies to general web searches.",
  },
  {
    key: "includeImages",
    label: "Include images",
    type: "toggle",
    default: true,
    description:
      "Ask Tavily for images on each result, used as the result thumbnail in degoog.",
  },
  {
    key: "safeSearch",
    label: "Safe search",
    type: "toggle",
    default: false,
    description:
      "Filter adult or unsafe content. Not supported with `fast` or `ultra-fast` search depths.",
  },
//  {
//    key: "filterByDate",
//    label: "Strict date filtering",
//    type: "toggle",
//    default: false,
//    description:
//      "When enabled, results outside the selected time range are removed, including pages with no detectable publish date. This can return fewer results, and older but relevant pages may disappear.",
//  },
  {
    key: "language",
    label: "Language",
    type: "text",
    placeholder: "fr",
    description:
      "Boosts results written in this language, wherever the site is hosted. Accepts an ISO 639-1 code (`en`, `fr`, `zh-cn`) or an English language name (`english`, `french`). For best results, write queries in the same language.",
  },
  {
    key: "tavilyApiInfo",
    type: "info",
    fieldset: "API endpoint information",
    description:
      "**IMPORTANT: this engine exposes an API endpoint, visible in degoog's API playground and usable in the Notification Center plugin, to display remaining credits.**\n\n" +
      "**A monitor is already preconfigured and enabled in the Notification Center plugin**: it shows your remaining credits as an info notification, and you can set an alert value in that plugin's \"tavily\" settings to be warned when the credits falls below it.\n\n" +
      "If you prefer, you can define a rule to monitor this endpoint in the Notification Center by adding an API monitor with:\n" +
      "**API endpoint:** `/api/engine/poulpor-degoog-stuff-tavily-api-search/credits`\n" +
      "**JSON path:** `creditsRemaining`\n\n" +
      "Use `creditsUsed` instead if you want to display consumed credits. The same API key is used for both search and usage.",
  },
];
