export const SETTINGS_SCHEMA = [
  {
    key: "apiKey",
    label: "API Key",
    type: "password",
    secret: true,
    required: true,
    placeholder: "Enter your ibou API key",
    description: "Create an API key in the ibou Platform dashboard.",
  },
  {
    key: "maxResults",
    label: "Results per search",
    type: "number",
    default: "10",
    min: 1,
    max: 20,
    description: "Number of results returned by ibou (1–20).",
  },
  {
    key: "detail",
    label: "Result detail",
    type: "select",
    options: ["results", "passage"],
    default: "results",
    description:
      "results costs 2 units per call; passage adds the best matching passage and costs 3 units.",
  },
];
