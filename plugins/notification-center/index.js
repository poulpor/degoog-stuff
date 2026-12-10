let apiMonitors = [];
let notificationIcon = "bell-solid";

const DEFAULT_NOTIFICATION_ICON = "bell-solid";

const _parseMonitors = (raw) => {
  try {
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export default {
  name: "Notification Center",
  description:
    "Notification bell for plugin updates, proxy status, and custom Degoog API monitors.",

  trigger: "",

  isClientExposed: false,

  settingsSchema: [
    {
      key: "notificationIcon",
      label: "Notification icon",
      type: "select",
      options: [
        "bell-solid",
        "bell-regular",
        "message-solid",
        "message-regular",
        "comment-solid",
        "comment-regular",
        "comment-dots-solid",
        "comment-dots-regular",
        "envelope-solid",
        "envelope-regular",
        "warning-solid",
        "warning-regular",
      ],
      default: DEFAULT_NOTIFICATION_ICON,
    },
    {
      key: "apiMonitors",
      label: "API monitors (read Docs for help)",
      type: "list",
      addLabel: "+ Add API monitor",
      default: JSON.stringify([
        {
          label: "degoog is unhealthy",
          endpoint: "/health",
          method: "GET",
          jsonPath: "ok",
          operator: "!=",
          threshold: "true",
          valueUnit: "raw",
          severity: "danger",
          showDetails: "NameValueEndpoint",
          linkUrl: "/settings",
          checkDelaySeconds: "0",
          retries: "0",
          intervalMinutes: "30",
          includeInBadge: "⓵",
        },
        {
          label: "FlareSolverr instance is unreachable",
          endpoint:
            "/api/extensions/transports/degoog-org-official-extensions-flaresolverr-transport/test",
          method: "POST",
          jsonPath: "ok",
          operator: "==",
          threshold: "false",
          valueUnit: "raw",
          severity: "danger",
          showDetails: "Name",
          linkUrl: "/settings/transports",
          checkDelaySeconds: "5",
          retries: "1",
          intervalMinutes: "30",
          includeInBadge: "⓵",
        },
        {
          label: "Lolcat 4play extension is unreachable",
          endpoint:
            "/api/extensions/transports/degoog-org-official-extensions-lolcat-4play-transport/test",
          method: "POST",
          jsonPath: "ok",
          operator: "==",
          threshold: "false",
          valueUnit: "raw",
          severity: "danger",
          showDetails: "Name",
          linkUrl: "/settings/transports",
          checkDelaySeconds: "5",
          retries: "1",
          intervalMinutes: "30",
          includeInBadge: "⓵",
        },
        {
          label: "Indexer db size",
          endpoint: "/api/indexer/stats",
          method: "GET",
          jsonPath: "dbSizeBytes",
          operator: "always",
          threshold: "",
          valueUnit: "MiB",
          severity: "info",
          showDetails: "NameValue",
          linkUrl: "/settings/indexers",
          checkDelaySeconds: "0",
          retries: "0",
          intervalMinutes: "30",
          includeInBadge: "⓿",
        },
      ]),
      itemSchema: [
      	{
          key: "includeInBadge",
          label: "⓵ Include in badge count / ⓿ Exclude from badge count",
          type: "select",
          options: ["⓵", "⓿"],
          default: "⓵",
        },
        {
          key: "label",
          label: "Name",
          type: "text",
          required: true,
          placeholder: "FlareSolverr test",
        },
        {
          key: "endpoint",
          label: "degoog endpoint",
          type: "text",
          required: true,
          placeholder: "/healthz",
        },
        {
          key: "method",
          label: "HTTP method",
          type: "select",
          options: ["GET", "POST"],
          default: "GET",
        },
        {
          key: "jsonPath",
          label: "JSON path",
          type: "text",
          placeholder: "ok",
        },
        {
          key: "operator",
          label: "Condition",
          type: "select",
          options: ["always", ">", ">=", "<", "<=", "==", "!="],
          default: "!=",
        },
        {
          key: "threshold",
          label: "Alert value",
          type: "text",
          placeholder: "false",
        },
        {
          key: "valueUnit",
          label: "Display unit",
          type: "select",
          options: [
            "raw",
            "MiB",
            "GiB",
            "ms",
            "s",
            "min",
            "hours",
            "percent",
            "fractionToPercent",
            "count",
          ],
          default: "raw",
        },
        {
          key: "severity",
          label: "Severity",
          type: "select",
          options: ["info", "warning", "danger"],
          default: "warning",
        },
        {
          key: "showDetails",
          label: "Notification details",
          type: "select",
          options: [
            "Name",
            "NameValue",
            "NameValueEndpoint",
            "NameValueEndpointCondition",
          ],
          default: "NameValueEndpoint",
        },
        {
          key: "linkUrl",
          label: "Notification link (opens on click)",
          type: "text",
          default: "/settings",
          placeholder: "/settings",
        },
        {
          key: "checkDelaySeconds",
          label: "Delay between checks (seconds)",
          type: "number",
          default: "0",
          placeholder: "0",
        },
        {
          key: "retries",
          label: "Retries (extra checks before notification)",
          type: "number",
          default: "0",
          placeholder: "0",
        },
        {
          key: "intervalMinutes",
          label: "Check interval (minutes)",
          type: "number",
          default: "30",
          placeholder: "30",
        },
      ],
    },
  ],

  configure(settings) {
    apiMonitors = _parseMonitors(settings.apiMonitors);

    const configuredIcon = String(settings.notificationIcon || "").trim();
    notificationIcon = configuredIcon || DEFAULT_NOTIFICATION_ICON;
  },

  execute() {
    return { title: "Plugins Update Notifier Local" };
  },
};

const routes = [
  {
    method: "get",
    path: "/api-monitors",
    auth: true,
    handler: async () => {
      return new Response(
        JSON.stringify({
          monitors: apiMonitors,
          notificationIcon,
        }),
        {
          headers: { "Content-Type": "application/json" },
        }
      );
    },
  },
];

export { routes };
