export const SETTINGS_SCHEMA = [
  {
    key: "apiKey",
    label: "API Key",
    type: "password",
    secret: true,
    required: true,
    placeholder: "bsk_live_v1_...",
    description: "Get an API key at brave.com/search/api. Make sure to create and use an API key, not the search 'Plan key'",
  },
  {
    key: "safeSearch",
    label: "Safe Search",
    type: "select",
    options: ["off", "moderate", "strict"],
    default: "moderate",
    description: "Filter explicit content from results.",
  },
  {
    key: "adminKey",
    label: "Admin Key",
    type: "password",
    secret: true,
    placeholder: "bsk_admin_live_...",
    description:
      "Admin key with the usage:read scope, used to read monthly usage. Admin keys cannot run searches.",
  },
];
