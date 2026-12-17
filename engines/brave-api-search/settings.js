export const SETTINGS_SCHEMA = [
  {
    key: "apiKey",
    label: "API Key",
    type: "password",
    secret: true,
    required: true,
    placeholder: "bsk_live_v1_...",
    description: "Get an API key at brave.com/search/api. If you want to get Brave Admin API usage metrics, create a dedicated API key for this engine instead of using the initial search 'Plan key'.",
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
    description: "Admin key with the usage:read scope, used only to read monthly usage. The initial Plan key and API key are search keys and will not work here. Admin keys cannot run searches.",
  },
];
