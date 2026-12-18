import { DEFAULT_TYPE, TYPES } from "./const/search.js";

export const SETTINGS_SCHEMA = [
  {
    key: "apiKey",
    label: "API Key",
    type: "password",
    secret: true,
    required: true,
    placeholder: "Enter your Exa API key",
    description:
      "Search key used to run web searches. Create one at dashboard.exa.ai/api-keys. New accounts start with free credits. Each search returns one page of 10 results.",
  },
  {
    key: "type",
    label: "Search type",
    type: "select",
    options: TYPES,
    default: DEFAULT_TYPE,
    description:
      "`auto` balances quality and speed and is recommended for most uses. `lite` is cheaper and faster, served from Exa's index without live fetching, but rejects freshness options that require a live crawl.",
  },
  {
    key: "moderation",
    label: "Content moderation",
    type: "checkbox",
    default: false,
    description:
      "Enable Exa's `moderation` filter to remove unsafe content from results.",
  },
  {
    key: "country",
    label: "Country",
    type: "text",
    placeholder: "FR",
    description:
      "Optional two-letter ISO country code used to localize results through `userLocation`.",
  },
  {
    key: "serviceKey",
    label: "Service Key",
    type: "password",
    secret: true,
    placeholder: "Enter your Exa service key",
    description:
      "Team Management service key, created from the Service keys tab at dashboard.exa.ai/api-keys. Team Management access must be enabled for your team by Exa support.\n" +
      "A regular search key will not work here.",
  },
  {
    key: "exaApiInfo",
    type: "info",
    fieldset: "API endpoint information",
    description:
      "**IMPORTANT: this engine exposes an API endpoint, visible in degoog's API playground and usable in the Notification Center plugin, to display remaining credits.**\n\n" +
      "In Notification Center, add an API monitor with:\n" +
      "**API endpoint:** `/api/engine/poulpor-degoog-stuff-exa-api-search/credits`\n" +
      "**JSON path:** `creditsUsd`\n\n" +
      "The balance is the team's prepaid credit in USD, and can lag real usage by up to 5 minutes. It requires the service key below, not the search key.",
  },
];