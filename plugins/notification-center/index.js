let apiMonitors = [];
let notificationIcon = "bell-solid";

const DEFAULT_NOTIFICATION_ICON = "bell-regular";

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
      fieldset: "Notification icon",
      description:
        "**Choose the icon shown in the header.**\n",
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
      ],
      default: DEFAULT_NOTIFICATION_ICON,
    },
    {
      key: "NotificationsInfo",
      type: "info",
      fieldset: "Included Notifications",
      description:
        "The following notifications are included and require no setup:\n" +
        "\n" +
        "**degoog updates**: compares the installed version with the latest version advertised by the degoog repository. The release check is cached for 4 hours.\n" +
        "**Plugin updates**: counts installed plugins with an available update. The store repositories are refreshed every 4 hours.\n" +
        "**Proxy status**: reports proxies that fail the configured ping check. Checks every 10 minutes and when the tab becomes visible.\n",
    },
    {
      key: "apiMonitors",
      fieldset: "API monitors",
      description:
        "Add your own notifications based on endpoint checks; an alert is raised when a condition is met.\n" +
        "Use **✔️** to enable a monitor and **❌** to disable it without deleting its settings.\n" +
        "**Please see the documentation (link in the bottom left corner of this panel) for details and examples for how to set them up.**",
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
          enabled: "✔️",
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
          enabled: "✔️",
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
          enabled: "✔️",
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
          enabled: "✔️",
        },
      ]),
      itemSchema: [
      	{
          key: "enabled",
          label: "Monitoring: (enabled) ✔️/ (disabled) ❌",
          type: "select",
          options: ["✔️", "❌"],
          default: "✔️",
        },
        {
          key: "label",
          label: "Name",
          type: "text",
          required: true,
          placeholder: "FlareSolverr test",
        },
        {
          key: "includeInBadge",
          label: "Badge count: (enabled) ⓵, (disabled) ⓿",
          type: "select",
          options: ["⓵", "⓿"],
          default: "⓵",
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
