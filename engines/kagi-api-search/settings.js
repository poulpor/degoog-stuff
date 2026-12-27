export const SETTINGS_SCHEMA = [
  {
    key: "apiKey",
    label: "API Key",
    type: "password",
    secret: true,
    required: true,
    placeholder: "Enter your Kagi API key",
    description:
      "**Please use the 'Kagi API Search' engine available in the official-extensions repo instead of this one!** Search API key from your Kagi account settings. The Search API requires a paid plan.",
  },
  {
    key: "safeSearch",
    label: "Safe search",
    type: "checkbox",
    default: false,
    description:
      "Enable Kagi's `safe_search` filter to omit potentially NSFW results.",
  },
  {
    key: "region",
    label: "Region",
    type: "text",
    placeholder: "FR",
    description:
      "Optional two-letter ISO 3166-1 country code used to localize results. Leave empty for no region.",
  },
  {
    key: "lensId",
    label: "Lens",
    type: "text",
    placeholder: "Lens ID or shareable lens URL",
    description:
      "Optional lens to apply, from kagi.com/settings/lenses. Accepts a bare ID or a full lens URL.",
  },
];
