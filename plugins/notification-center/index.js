let apiMonitors = [];
let notificationIcon = "bell-solid";

const DEFAULT_NOTIFICATION_ICON = "bell-regular";

const NOTIFICATION_ICON_OPTIONS = [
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
];

const VALUE_UNIT_OPTIONS = [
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
  "centsToDollars",
];

const _parseMonitors = (raw) => {
  try {
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

// A monitor is identified by what it checks, not by its name.
const _monitorKey = (monitor) =>
  `${String(monitor?.endpoint || "").trim().toLowerCase()}|${String(
    monitor?.jsonPath || ""
  ).trim()}`;

// Same rules as the browser script: a monitor is "enabled" unless it is
// explicitly turned off.
const _isMonitorEnabled = (monitor) => {
  const value = String(monitor?.enabled ?? "").trim();
  if (value.includes("❌")) return false;
  if (value.includes("✔")) return true;
  const normalized = value.toLowerCase();
  return !["disabled", "false", "no", "0"].includes(normalized);
};

// The browser script identifies a monitor by its name plus its endpoint. Two
// monitors sharing both would share one state, and a disabled one would keep
// clearing the alert of the enabled one.
const _monitorId = (monitor) =>
  `${String(monitor?.label || "").trim()}${String(
    monitor?.endpoint || ""
  ).trim()}`;

const _dropShadowingDisabled = (monitors) => {
  const enabledIds = new Set(
    monitors.filter(_isMonitorEnabled).map(_monitorId)
  );

  return monitors.filter(
    (monitor) => _isMonitorEnabled(monitor) || !enabledIds.has(_monitorId(monitor))
  );
};

// ---------------------------------------------------------------------------
// Setting: notification icon
// ---------------------------------------------------------------------------

const notificationIconSetting = {
  key: "notificationIcon",
  fieldset: "Notification icon",
  description: "**Choose the icon shown in the header.**\n",
  type: "select",
  options: NOTIFICATION_ICON_OPTIONS,
  default: DEFAULT_NOTIFICATION_ICON,
};

// ---------------------------------------------------------------------------
// Setting: included notifications (information only)
// ---------------------------------------------------------------------------

const includedNotificationsInfo = {
  key: "NotificationsInfo",
  type: "info",
  fieldset: "Included Notifications",
  description:
    "The following notifications are included and require no setup:\n" +
    "\n" +
    "**degoog updates**: compares the installed version with the latest version advertised by the degoog repository. The release check is cached for 4 hours.\n" +
    "**Plugin updates**: counts installed plugins with an available update. The store repositories are refreshed every 4 hours.\n" +
    "**Proxy status**: reports proxies that fail the configured ping check. Checks every 10 minutes and when the tab becomes visible.\n",
};

// ---------------------------------------------------------------------------
// Setting: API monitors
// ---------------------------------------------------------------------------

const DEFAULT_API_MONITORS = [
  {
    label: "degoog is unhealthy",
    icon: "fa-solid fa-triangle-exclamation",
    endpoint: "/health",
    method: "GET",
    jsonPath: "ok",
    operator: "!=",
    threshold: "true",
    showValueWhenOk: "no",
    valueSuffix: "",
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
    icon: "fa-solid fa-face-dizzy",
    endpoint:
      "/api/extensions/transports/degoog-org-official-extensions-flaresolverr-transport/test",
    method: "POST",
    jsonPath: "ok",
    operator: "==",
    threshold: "false",
    showValueWhenOk: "no",
    valueSuffix: "",
    valueUnit: "raw",
    severity: "danger",
    showDetails: "Name",
    linkUrl: "/settings/transports",
    checkDelaySeconds: "10",
    retries: "1",
    intervalMinutes: "10",
    includeInBadge: "⓵",
    enabled: "✔️",
  },
  {
    label: "Lolcat 4play browser's extension is unreachable.",
    icon: "fa-solid fa-face-dizzy",
    endpoint:
      "/api/extensions/transports/degoog-org-official-extensions-lolcat-4play-transport/test",
    method: "POST",
    jsonPath: "ok",
    operator: "==",
    threshold: "false",
    showValueWhenOk: "no",
    valueSuffix: "",
    valueUnit: "raw",
    severity: "danger",
    showDetails: "Name",
    linkUrl: "/settings/transports",
    checkDelaySeconds: "60",
    retries: "1",
    intervalMinutes: "60",
    includeInBadge: "⓵",
    enabled: "✔️",
  },
  {
    label: "Indexer db size",
    endpoint: "/api/indexer/stats",
    icon: "fa-solid fa-database",
    method: "GET",
    jsonPath: "dbSizeBytes",
    operator: "none",
    threshold: "",
    showValueWhenOk: "no",
    valueSuffix: "",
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
];

const API_MONITOR_ITEM_SCHEMA = [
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
    key: "icon",
    label: "Icon (optional, Font Awesome classes)",
    type: "text",
    placeholder: "fa-solid fa-database",
  },
  {
    key: "includeInBadge",
    label: "Badge count when alerting: (enabled) ⓵, (disabled) ⓿",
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
    label: "Condition (none = just display the value)",
    type: "select",
    options: ["none", ">", ">=", "<", "<=", "==", "!="],
    default: "!=",
  },
  {
    key: "threshold",
    label: "Alert value",
    type: "text",
    placeholder: "false",
  },
  {
    key: "showValueWhenOk",
    label:
      "Keep showing the value as info while the condition is not met (ignored if Condition is none)",
    type: "select",
    options: ["no", "yes"],
    default: "yes",
  },
  {
    key: "valueUnit",
    label: "Display unit",
    type: "select",
    options: VALUE_UNIT_OPTIONS,
    default: "raw",
  },
  {
    key: "valueSuffix",
    label: "Text after the value (optional)",
    type: "text",
    placeholder: "balance left",
  },
  {
    key: "severity",
    label: "Severity when the condition is met",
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
];

// ---------------------------------------------------------------------------
// API search engines (built-in monitors, only the alert value and the text
// after the value are configurable)
// ---------------------------------------------------------------------------

const ENGINE_MONITORS = [
  {
    id: "brave",
    logo: "brave",
    title: "Brave",
    name: "Brave:",
    endpoint: "/api/engine/degoog-org-official-extensions-brave-api-search/usage",
    jsonPath: "totalRequests",
    operator: ">",
    valueUnit: "count",
    defaultSuffix: "requests this month",
    what: "monthly requests",
    verb: "exceeds",
  },
  {
    id: "exa",
    logo: "exa",
    title: "Exa",
    name: "Exa: US$",
    endpoint: "/api/engine/poulpor-degoog-stuff-exa-api-search/credits",
    jsonPath: "total_cost_usd",
    operator: ">",
    valueUnit: "raw",
    defaultSuffix: "spent this month",
    what: "monthly spend (US$)",
    wholeNumbersOnly: true,
    verb: "exceeds",
  },
  {
    id: "firecrawl",
    logo: "firecrawl",
    title: "Firecrawl",
    name: "Firecrawl:",
    endpoint: "/api/engine/poulpor-degoog-stuff-firecrawl-api-search/credits",
    jsonPath: "remainingCredits",
    operator: "<",
    valueUnit: "raw",
    defaultSuffix: "monthly credits left",
    what: "credits remaining",
    verb: "falls below",
  },
  {
    id: "ibou",
    logo: "ibou",
    title: "ibou",
    name: "ibou:",
    endpoint: "/api/engine/poulpor-degoog-stuff-ibou-api-search/units-remaining",
    jsonPath: "remaining",
    operator: "<",
    valueUnit: "count",
    defaultSuffix: "units remaining",
    what: "units remaining",
    verb: "falls below",
  },
  {
    id: "linkup",
    logo: "linkup",
    title: "Linkup",
    name: "Linkup credit balance: US$",
    endpoint: "/api/engine/poulpor-degoog-stuff-linkup-api-search/balance",
    jsonPath: "balance",
    operator: "<",
    valueUnit: "raw",
    defaultSuffix: "",
    what: "balance (US$)",
    wholeNumbersOnly: true,
    verb: "falls below",
  },
  {
    id: "parallelBalance",
    logo: "parallel",
    title: "Parallel",
    name: "Parallel: US$",
    endpoint: "/api/engine/poulpor-degoog-stuff-parallel-api-search/creditsRemaining",
    jsonPath: "creditBalanceCents",
    operator: "<",
    valueUnit: "centsToDollars",
    defaultSuffix: "balance left",
    what: "balance (US$)",
    wholeNumbersOnly: true,
    // The route returns cents, the alert value is entered in dollars.
    thresholdFactor: 100,
    suffixLabel: "Text after the balance",
    verb: "falls below",
  },
  {
    id: "parallel",
    logo: "parallel",
    title: "Parallel",
    name: "Parallel:",
    endpoint: "/api/engine/poulpor-degoog-stuff-parallel-api-search/creditsRemaining",
    jsonPath: "searches",
    operator: ">",
    valueUnit: "count",
    defaultSuffix: "searches this month",
    what: "monthly searches",
    suffixLabel: "Text after the search count",
    verb: "exceeds",
  },
  {
    id: "staan",
    logo: "staan",
    title: "Staan",
    name: "Staan:",
    endpoint: "/api/engine/poulpor-degoog-stuff-staan-api-search/creditsRemaining",
    jsonPath: "remaining",
    operator: "<",
    valueUnit: "count",
    defaultSuffix: "credits",
    what: "credits remaining",
    verb: "falls below",
  },
  {
    id: "tavily",
    logo: "tavily",
    title: "Tavily",
    name: "Tavily:",
    endpoint: "/api/engine/poulpor-degoog-stuff-tavily-api-search/credits",
    jsonPath: "creditsRemaining",
    operator: "<",
    valueUnit: "raw",
    defaultSuffix: "monthly credits left",
    what: "credits remaining",
    verb: "falls below",
  },
];

const ENGINE_INTERVAL_DEFAULT = 15;
const ENGINE_INTERVAL_MIN = 5;
const ENGINE_INTERVAL_MAX = 1440;

const _engineInterval = (settings) => {
  const raw = Number(
    String(settings.engineIntervalMinutes ?? "").trim().replace(",", ".")
  );

  if (!Number.isFinite(raw) || raw <= 0) return ENGINE_INTERVAL_DEFAULT;

  return Math.min(
    ENGINE_INTERVAL_MAX,
    Math.max(ENGINE_INTERVAL_MIN, Math.round(raw))
  );
};

const engineIntervalSetting = {
  key: "engineIntervalMinutes",
  fieldset: "API search engines",
  label: "Check interval for all API search engines (minutes, 5 to 1440)",
  type: "number",
  default: String(ENGINE_INTERVAL_DEFAULT),
  placeholder: String(ENGINE_INTERVAL_DEFAULT),
};

const _thresholdKey = (engine) => `${engine.id}Threshold`;
const _suffixKey = (engine) => `${engine.id}Suffix`;

const engineMonitorsInfo = {
  key: "EngineMonitorsInfo",
  type: "info",
  fieldset: "API search engines",
  description:
    "Credit and usage counters of the API search engines are monitored automatically (an engine that is not installed, or has no value yet, is ignored).\n" +
    "Each one is displayed as an info notification. Enter an **alert value** to get a warning when the value crosses it, and optionally change the **text after the value**.\n" +
    "Leave the alert value empty for display only.\n" +
    "These counters are checked at the interval set below (15 minutes by default).\n",
};

const engineMonitorSettings = ENGINE_MONITORS.flatMap((engine) => [
  {
    key: _thresholdKey(engine),
    fieldset: engine.title,
    label: `Alert when ${engine.what} ${engine.verb}${
      engine.wholeNumbersOnly ? " (whole numbers only)" : ""
    }`,
    type: "number",
    placeholder: "empty = display only",
  },
  {
    key: _suffixKey(engine),
    fieldset: engine.title,
    label: engine.suffixLabel || "Text after the value",
    type: "text",
    default: engine.defaultSuffix,
    placeholder: engine.defaultSuffix || "optional",
  },
]);

const _buildEngineMonitors = (settings, userMonitors) => {
  // A disabled (❌) manual monitor must not hide the built-in one.
  const known = new Set(
    userMonitors
      .filter((monitor) => String(monitor?.enabled ?? "✔️").trim() !== "❌")
      .map(_monitorKey)
  );

  return ENGINE_MONITORS.filter(
    (engine) =>
      !known.has(_monitorKey({ endpoint: engine.endpoint, jsonPath: engine.jsonPath }))
  ).map((engine) => {
    const rawThreshold = String(settings[_thresholdKey(engine)] ?? "")
      .trim()
      .replace(",", ".");
    const hasThreshold = rawThreshold !== "" && Number.isFinite(Number(rawThreshold));
    let threshold = hasThreshold ? rawThreshold : "";
    if (hasThreshold && engine.thresholdFactor) {
      threshold = String(Math.round(Number(rawThreshold) * engine.thresholdFactor));
    }

    const storedSuffix = settings[_suffixKey(engine)];
    const suffix =
      storedSuffix === undefined || storedSuffix === null
        ? engine.defaultSuffix
        : String(storedSuffix).trim();

    return {
      enabled: "✔️",
      label: engine.name,
      includeInBadge: "⓵",
      endpoint: engine.endpoint,
      method: "GET",
      jsonPath: engine.jsonPath,
      operator: hasThreshold ? engine.operator : "none",
      threshold,
      showValueWhenOk: "yes",
      valueUnit: engine.valueUnit,
      valueSuffix: suffix,
      severity: "warning",
      showDetails: "NameValue",
      linkUrl: "/settings/engines",
      checkDelaySeconds: "0",
      retries: "0",
      intervalMinutes: String(_engineInterval(settings)),
      logo: engine.logo,
    };
  });
};

const apiMonitorsSetting = {
  key: "apiMonitors",
  label: "API monitors",
  description:
    "Add your own notifications based on endpoint checks (the API search engines above are already monitored); an alert is raised when a condition is met.\n" +
    "Use **✔️** to enable a monitor and **❌** to disable it without deleting its settings.\n" +
    "Set **Condition** to **none** to simply display the value returned by the JSON path (info, never counted in the badge).\n" +
    "With a condition, set the **Keep showing the value** option to **yes** to keep displaying the value as info while no alert is triggered.\n" +
    "A monitored route answering 401, 403 or 404 (for example a disabled engine) is ignored. Up to 20 enabled monitors are checked.\n\n" +
    "**Drag and drop the monitors to change their order in the notification panel. Built-in notifications (updates, proxies) always come first, and the API search engine monitors always come last.**\n\n" +
    "**Please see the documentation (link in the bottom left corner of this panel) for details and examples for how to set them up.**",
  type: "list",
  addLabel: "+ Add API monitor",
  default: JSON.stringify(DEFAULT_API_MONITORS),
  itemSchema: API_MONITOR_ITEM_SCHEMA,
};

// ---------------------------------------------------------------------------
// Plugin definition
// ---------------------------------------------------------------------------

export default {
  name: "Notification Center",
  description:
    "Notification bell for plugin updates, proxy status, and custom Degoog API monitors.",

  trigger: "",

  isClientExposed: false,

  settingsSchema: [
    notificationIconSetting,
    includedNotificationsInfo,
    engineMonitorsInfo,
    engineIntervalSetting,
    ...engineMonitorSettings,
    apiMonitorsSetting,
  ],

  configure(settings) {
    const userMonitors = _parseMonitors(settings.apiMonitors);

    // The user's own monitors come first and win over a built-in engine
    // monitor checking the same endpoint and JSON path.
    apiMonitors = _dropShadowingDisabled([
      ...userMonitors,
      ..._buildEngineMonitors(settings, userMonitors),
    ]);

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
