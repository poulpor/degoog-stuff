const ITEMS_API = "/api/store/items";
const REFRESH_API = "/api/store/repos/refresh";
const GENERAL_SETTINGS_API = "/api/settings/general";
const PROXY_PING_API = "/api/settings/proxy-ping";
const VERSION_API = "/api/version";

const API_MONITORS_API = `/api/plugin/${__PLUGIN_ID__}/api-monitors`;

const API_MONITOR_STATE_KEY = "degoogApiMonitorState";
const API_MONITOR_LOCK_KEY = "degoogApiMonitorLock";
const DISMISSED_NOTIFICATIONS_KEY = "degoogDismissedNotifications";
const UPDATE_CHECK_STATE_KEY = "degoogUpdateCheckState";

const API_MONITOR_LOCK_TTL_MS = 30 * 1000; // 30 seconds
const API_MONITOR_MIN_DELAY_MS = 1000; // 1 second
const API_MONITOR_MAX_DELAY_MS = 24 * 60 * 60 * 1000; // 24 hours

const STORE_URL = "/settings/store";
const PROXY_SETTINGS_URL = "/settings/server";
const DEGOOG_RELEASES_URL =
  "https://github.com/degoog-org/degoog/releases/latest";

const UPDATE_CHECK_API = "/api/settings/update-check?fresh=1";
const UPDATE_CHECK_INTERVAL_MS = 4 * 60 * 60 * 1000; // 4 hours

const LAUNCHER_ID = "notification-center-launcher";
const PANEL_ID = "notification-center-panel";

const CHECK_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes
const REFRESH_INTERVAL_MS = 4 * 60 * 60 * 1000; // 4 hours
const REFRESH_KEY = "degoogLastStoreRefresh";

const DEFAULT_API_MONITOR_INTERVAL_MS = 30 * 60 * 1000; // 30 minutes
const MIN_API_MONITOR_INTERVAL_MS = 60 * 1000; // 1 minute
const MAX_API_MONITOR_RETRIES = 5;
const MAX_API_MONITORS = 20;

// Operators that define an alert condition. Anything else (empty, "none",
// legacy "always") means "no condition": the value is simply displayed.
const CONDITION_OPERATORS = new Set([">", ">=", "<", "<=", "==", "!="]);

// Ordering operators need a real numeric value: a missing value (null, empty,
// not a number) must never be coerced to 0 and trigger an alert.
const ORDERING_OPERATORS = new Set([">", ">=", "<", "<="]);

// A monitored route answering with one of these statuses is treated as
// "not applicable" (disabled or missing engine, expired session): no alert,
// no notification, and it must not influence the bell visibility.
const SKIPPED_STATUSES = new Set([401, 403, 404]);

const DEFAULT_NOTIFICATION_ICON = "bell-solid";

const BUILT_IN_NOTIFICATION_TYPES = [
  "plugin-updates",
  "degoog-update",
  "proxy-status",
];

const NOTIFICATION_ICONS = {
  "bell-solid": "fa-solid fa-bell",
  "bell-regular": "fa-regular fa-bell",
  "message-solid": "fa-solid fa-message",
  "message-regular": "fa-regular fa-message",
  "comment-solid": "fa-solid fa-comment",
  "comment-regular": "fa-regular fa-comment",
  "comment-dots-solid": "fa-solid fa-comment-dots",
  "comment-dots-regular": "fa-regular fa-comment-dots",
  "envelope-solid": "fa-solid fa-envelope",
  "envelope-regular": "fa-regular fa-envelope",
};

const VERSION_PATTERN =
  /^v?\d+\.\d+(?:\.\d+)?(?:-[0-9A-Za-z.-]+)?$/;

let notificationIcon = DEFAULT_NOTIFICATION_ICON;

const _storageGet = (key, fallback = null) => {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};

const _storageSet = (key, value) => {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.warn(
      `[NotificationCenter] localStorage write failed for "${key}":`,
      error
    );
    return false;
  }
};

const _storageRemove = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors.
  }
};

const _resolveIconClasses = (value) => {
  const key = String(value || "").trim();

  if (NOTIFICATION_ICONS[key]) {
    return NOTIFICATION_ICONS[key];
  }

  // Backward compatibility with a previously stored raw class string.
  if (key.includes("fa-")) {
    return key;
  }

  return NOTIFICATION_ICONS[DEFAULT_NOTIFICATION_ICON];
};

const _escapeHtml = (value) => {
  const container = document.createElement("div");
  container.textContent = value == null ? "" : String(value);
  return container.innerHTML;
};

const _safeNotificationUrl = (value) => {
  const raw = String(value || "").trim();

  if (!raw) return "/settings";

  if (raw.startsWith("/")) return raw;

  try {
    const url = new URL(raw, window.location.origin);

    if (url.protocol === "http:" || url.protocol === "https:") {
      return url.href;
    }
  } catch {
    // Invalid URL.
  }

  return "/settings";
};

const _hostOnly = (raw) => {
  try {
    return new URL(raw).host;
  } catch {
    return "unknown proxy";
  }
};

const _sleep = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

const _formatValue = (value, unit) => {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return value == null ? "" : String(value);
  }

  switch (unit) {
    case "MiB":
      return `${(numericValue / (1024 * 1024)).toFixed(1)} MiB`;

    case "GiB":
      return `${(numericValue / (1024 * 1024 * 1024)).toFixed(2)} GiB`;

    case "ms":
      return `${numericValue.toLocaleString()} ms`;

    case "s":
      return `${numericValue.toLocaleString()} s`;

    case "min":
      return `${(numericValue / 60).toFixed(1)} min`;

    case "hours":
      return `${(numericValue / 3600).toFixed(1)} h`;

    case "percent":
      return `${numericValue.toLocaleString()}%`;

    case "fractionToPercent":
      return `${(numericValue * 100).toFixed(1)}%`;

    case "count":
      return numericValue.toLocaleString();

    case "centsToDollars":
      return (numericValue / 100).toFixed(2);

    default:
      return String(value);
  }
};

let notifications = [];
let pluginUpdateCount = 0;
let proxyDownHosts = [];

let apiMonitors = [];
// Stored monitor results: alerts (state "alert") and, optionally,
// "all good" value displays (state "ok").
let apiMonitorItems = [];

let degoogUpdate = {
  installedVersion: "",
  newestVersion: "",
  available: false,
};

let installedVersionCache = "";

let launcherButton = null;
let panelElement = null;
let wrapperElement = null;

let apiMonitorTimer = null;
let apiMonitorChecking = false;

// Access state: the bell stays hidden until a protected route answers OK.
let accessGranted = false;
let sawUnauthorized = false;
let sawAuthorized = false;

function _launcherIconHtml() {
  const iconClasses = _resolveIconClasses(notificationIcon);
  return `<i class="${_escapeHtml(iconClasses)} fa-xl" aria-hidden="true"></i>`;
}

function _renderLauncherIcon() {
  if (!launcherButton) return;
  launcherButton.innerHTML = _launcherIconHtml();
  _renderBadge();
}

function _readDegoogAuth() {
  const authenticated = window.__DEGOOG_AUTH__?.authenticated;

  if (authenticated === true) {
    sawAuthorized = true;
    accessGranted = true;
    _applyVisibility();
  } else if (authenticated === false) {
    sawUnauthorized = true;
    accessGranted = false;
    _applyVisibility();
  }
}

function _trackAuth(response) {
  if (response.status === 401 || response.status === 403) {
    sawUnauthorized = true;
  } else if (response.ok) {
    sawAuthorized = true;
  }
}

function _applyVisibility() {
  if (!wrapperElement) return;

  wrapperElement.style.display = accessGranted ? "" : "none";

  if (!accessGranted) {
    _closePanel();
  }
}

function _updateAccess() {
  if (sawUnauthorized) {
    accessGranted = false;
  } else if (sawAuthorized) {
    accessGranted = true;
  }
  // Otherwise (network errors only), keep the previous state.

  _applyVisibility();
}

function _removeBadge() {
  if (!launcherButton) return;
  const badge = launcherButton.querySelector(".notification-center-badge");
  if (badge) badge.remove();
}

function _renderBadge() {
  if (!launcherButton) return;

  const totalCount = notifications.reduce(
    (total, notification) => total + (notification.count || 0),
    0
  );

  if (totalCount <= 0) {
    _removeBadge();
    launcherButton.setAttribute("aria-label", "Notifications");
    launcherButton.title = "Notifications";
    return;
  }

  const label =
    totalCount === 1 ? "1 notification" : `${totalCount} notifications`;

  let badge = launcherButton.querySelector(".notification-center-badge");
  if (!badge) {
    badge = document.createElement("span");
    badge.className = "notification-center-badge";
    launcherButton.appendChild(badge);
  }

  badge.textContent = totalCount > 99 ? "99+" : String(totalCount);
  launcherButton.setAttribute("aria-label", label);
  launcherButton.title = label;
}

function _notificationHtml(notification) {
  const icon = notification.icon || "fa-circle-info";
  const severity = notification.severity || "info";

  const builtInClass = BUILT_IN_NOTIFICATION_TYPES.includes(notification.type)
    ? " notification-center-item-builtin"
    : "";

  return `
    <div class="notification-center-entry">
      <a
        class="notification-center-item notification-center-item-${_escapeHtml(severity)}${builtInClass}"
        href="${_escapeHtml(_safeNotificationUrl(notification.url))}"
      >
        <span class="notification-center-item-icon">
          <i class="fa-solid ${_escapeHtml(icon)}" aria-hidden="true"></i>
        </span>
        <span class="notification-center-item-content">
          <span class="notification-center-item-title">
            ${_escapeHtml(notification.title)}
          </span>
          ${
            notification.description
              ? `<span class="notification-center-item-description">
                  ${_escapeHtml(notification.description)}
                </span>`
              : ""
          }
        </span>
      </a>
      <button
        type="button"
        class="notification-center-item-dismiss"
        data-notification-id="${_escapeHtml(notification.id)}"
        aria-label="Dismiss notification"
        title="Dismiss notification"
      >
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>
    </div>
  `;
}

function _panelHtml() {
  const header = `
    <div class="notification-center-header">
      <span class="notification-center-title">Notifications</span>
    </div>
  `;

  if (notifications.length === 0) {
    return `${header}<div class="notification-center-empty">No notifications.</div>`;
  }

  return `
    ${header}
    <div class="notification-center-list">
      ${notifications.map(_notificationHtml).join("")}
    </div>
  `;
}

function _renderPanel() {
  if (!panelElement) return;
  panelElement.innerHTML = _panelHtml();
}

const _readDismissedNotifications = () => {
  try {
    const dismissed = JSON.parse(
      _storageGet(DISMISSED_NOTIFICATIONS_KEY, "{}")
    );

    return dismissed && typeof dismissed === "object" ? dismissed : {};
  } catch {
    return {};
  }
};

const _saveDismissedNotifications = (dismissed) => {
  _storageSet(
    DISMISSED_NOTIFICATIONS_KEY,
    JSON.stringify(dismissed)
  );
};

const _isNotificationDismissed = (notificationId) => {
  const dismissed = _readDismissedNotifications();
  const until = Number(dismissed[notificationId] || 0);

  return until > Date.now();
};

const _dismissNotificationUntil = (notificationId, until) => {
  const dismissed = _readDismissedNotifications();

  dismissed[notificationId] = until;

  // Remove expired entries to keep localStorage small.
  Object.keys(dismissed).forEach((id) => {
    if (Number(dismissed[id] || 0) <= Date.now()) {
      delete dismissed[id];
    }
  });

  _saveDismissedNotifications(dismissed);
};

const _clearDismissedNotification = (notificationId) => {
  const dismissed = _readDismissedNotifications();

  if (!(notificationId in dismissed)) return;

  delete dismissed[notificationId];
  _saveDismissedNotifications(dismissed);
};

function _dismissNotification(event) {
  const button = event.target.closest(".notification-center-item-dismiss");

  if (!button) return;

  event.preventDefault();
  event.stopPropagation();

  const notificationId = button.getAttribute("data-notification-id");

  if (!notificationId) return;

  const notification = notifications.find(
    (item) => item.id === notificationId
  );

  let dismissUntil = Date.now() + CHECK_INTERVAL_MS;

  if (notification?.type === "api-monitor") {
    const monitorState = _readMonitorState();
    const monitorEntry = monitorState[notification.monitorId];

    const nextCheck = Number(monitorEntry?.nextCheck || 0);

    if (Number.isFinite(nextCheck) && nextCheck > Date.now()) {
      dismissUntil = nextCheck;
    } else {
      dismissUntil = Date.now() + DEFAULT_API_MONITOR_INTERVAL_MS;
    }
  }

  _dismissNotificationUntil(notificationId, dismissUntil);

  notifications = notifications.filter(
    (item) => item.id !== notificationId
  );

  _renderPanel();
  _renderBadge();
}

function _buildNotifications() {
  const items = [];

  if (pluginUpdateCount > 0) {
    items.push({
      id: "plugin-updates",
      type: "plugin-updates",
      count: pluginUpdateCount,
      title:
        pluginUpdateCount === 1
          ? "1 plugin update available"
          : `${pluginUpdateCount} plugin updates available`,
      description: "Open the plugin store to review available updates.",
      url: STORE_URL,
      icon: "fa-circle-arrow-up",
      severity: "info",
    });
  }

  if (degoogUpdate.available) {
    items.push({
      id: "degoog-update",
      type: "degoog-update",
      count: 1,
      title: `degoog ${degoogUpdate.newestVersion} is available`,
      description: `Installed version: ${degoogUpdate.installedVersion}`,
      url: DEGOOG_RELEASES_URL,
      icon: "fa-circle-arrow-up",
      severity: "info",
    });
  }

  if (proxyDownHosts.length > 0) {
    const shown = proxyDownHosts.slice(0, 3).join(", ");
    const extra =
      proxyDownHosts.length > 3
        ? ` +${proxyDownHosts.length - 3} more`
        : "";

    items.push({
      id: "proxy-unavailable",
      type: "proxy-status",
      count: proxyDownHosts.length,
      title:
        proxyDownHosts.length === 1
          ? "1 proxy is unavailable"
          : `${proxyDownHosts.length} proxies are unavailable`,
      description: `${shown}${extra}`,
      url: PROXY_SETTINGS_URL,
      icon: "fa-triangle-exclamation",
      severity: "warning",
    });
  }

  apiMonitorItems.forEach((alert) => {
    const isOk = alert.state === "ok";

    const rawValue =
      alert.value === null || alert.value === undefined
        ? alert.reason || "unavailable"
        : alert.value;

    const value = _formatValue(rawValue, alert.valueUnit || "raw");

    let title = alert.label;
    let description = "";

    if (alert.showDetails !== "Name") {
      // No forced separator: the user decides how Name, value and suffix read
      // together (for example "Linkup: US$" + 2.35 + "balance left").
      // The suffix only follows a real value, never an error reason.
      const suffix =
        alert.value === null || alert.value === undefined
          ? ""
          : String(alert.valueSuffix || "").trim();

      title = [alert.label, value, suffix]
        .map((part) => String(part ?? "").trim())
        .filter(Boolean)
        .join(" ");
    }

    if (
      alert.showDetails === "NameValueEndpoint" ||
      alert.showDetails === "NameValueEndpointCondition"
    ) {
      description = alert.endpoint;
    }

    if (alert.showDetails === "NameValueEndpointCondition") {
      let condition = "";

      if (isOk) {
        condition = _hasCondition(alert.operator)
          ? `alert if ${alert.operator} ${_formatValue(alert.threshold, alert.valueUnit || "raw")}`
          : "";
      } else {
        condition = alert.reason
          ? alert.reason
          : `${_formatValue(alert.value, alert.valueUnit || "raw")} ${alert.operator} ${_formatValue(alert.threshold, alert.valueUnit || "raw")}`;
      }

      description = condition
        ? `${alert.endpoint} — ${condition}`
        : alert.endpoint;
    }

    const includeInBadge = !isOk && alert.includeInBadge !== "no";

    items.push({
      // "All good" displays get their own id so that dismissing one never
      // hides the alert that may replace it later.
      id: isOk ? `${alert.id}|ok` : alert.id,
      monitorId: alert.id,
      type: "api-monitor",
      count: includeInBadge ? 1 : 0,
      title,
      description,
      url: alert.linkUrl || "/settings",
      icon: "fa-gauge-high",
      severity: isOk ? "info" : alert.severity || "warning",
    });
  });

  notifications = items.filter(
    (notification) => !_isNotificationDismissed(notification.id)
  );
}

const _parseVersion = (version) => {
  const clean = String(version || "")
    .trim()
    .replace(/^v/i, "");

  const [main, prerelease = ""] = clean.split("-");

  return {
    main: main.split(".").map((part) => Number(part) || 0),
    prerelease,
  };
};

const _compareVersions = (left, right) => {
  const a = _parseVersion(left);
  const b = _parseVersion(right);

  const length = Math.max(a.main.length, b.main.length);

  for (let index = 0; index < length; index += 1) {
    const aPart = a.main[index] || 0;
    const bPart = b.main[index] || 0;

    if (aPart > bPart) return 1;
    if (aPart < bPart) return -1;
  }

  // A stable release is newer than its prereleases.
  if (!a.prerelease && b.prerelease) return 1;
  if (a.prerelease && !b.prerelease) return -1;

  if (a.prerelease === b.prerelease) return 0;

  return a.prerelease.localeCompare(b.prerelease, undefined, {
    numeric: true,
  });
};

const _readInstalledVersion = async () => {
  if (installedVersionCache) {
    return installedVersionCache;
  }

  try {
    const response = await fetch(VERSION_API, {
      credentials: "same-origin",
      cache: "no-store",
    });

    // Do not call _trackAuth() here: /api/version may be public,
    // so a 200 response does not prove access to protected routes.
    if (!response.ok) {
      console.warn(
        "[NotificationCenter] /api/version unavailable:",
        response.status
      );
      return "";
    }

    const data = await response.json();

    const rawVersion =
      data?.installedVersion ??
      data?.version ??
      data?.installed ??
      data?.currentVersion ??
      "";

    const version = String(rawVersion).trim().replace(/^v/i, "");

    if (!VERSION_PATTERN.test(version)) {
      console.warn(
        "[NotificationCenter] invalid installed version:",
        rawVersion
      );
      return "";
    }

    installedVersionCache = version;
    return version;
  } catch (error) {
    console.warn(
      "[NotificationCenter] failed to read /api/version:",
      error
    );
    return "";
  }
};

const _readUpdateCheckState = () => {
  try {
    const state = JSON.parse(
      _storageGet(UPDATE_CHECK_STATE_KEY, "{}")
    );

    return state && typeof state === "object" ? state : {};
  } catch {
    return {};
  }
};

const _saveUpdateCheckState = (state) => {
  _storageSet(
    UPDATE_CHECK_STATE_KEY,
    JSON.stringify(state)
  );
};

const _collectDegoogUpdate = async () => {
  const now = Date.now();
  const state = _readUpdateCheckState();

  if (
    Number(state.checkedAt || 0) + UPDATE_CHECK_INTERVAL_MS > now &&
    state.newestVersion
  ) {
    return state;
  }

  try {
    const response = await fetch(UPDATE_CHECK_API, {
      credentials: "same-origin",
      cache: "no-store",
    });

    _trackAuth(response);

    if (!response.ok) {
      return state;
    }

    // Degoog currently returns the available version in the JSON body:
    // { "newest": "1.3.0" }
    // Keep the header fallback for older or alternative deployments.
    const data = await response.json().catch(() => ({}));

    const newestVersion = String(
      response.headers.get("newest") ||
        data?.newest ||
        data?.newestVersion ||
        data?.latestVersion ||
        data?.version ||
        ""
    ).trim();

    if (!newestVersion) {
      return state;
    }

    const nextState = {
      ...state,
      newestVersion,
      checkedAt: now,
    };

    _saveUpdateCheckState(nextState);
    return nextState;
  } catch (error) {
    console.warn("[NotificationCenter] update check failed:", error);
    return state;
  }
};

async function _collectDegoogVersion() {
  const [installedVersion, updateState] = await Promise.all([
    _readInstalledVersion(),
    _collectDegoogUpdate(),
  ]);

  const newestVersion = String(
    updateState?.newestVersion || ""
  ).trim();

  const available =
    Boolean(installedVersion) &&
    Boolean(newestVersion) &&
    _compareVersions(newestVersion, installedVersion) > 0;

  degoogUpdate = {
    installedVersion,
    newestVersion,
    available,
  };
}

async function _refreshReposIfDue() {
  const last = Number(_storageGet(REFRESH_KEY, "0") || 0);

  if (Date.now() - last < REFRESH_INTERVAL_MS) return;

  // The timestamp is saved before the request to prevent duplicates across tabs.
  _storageSet(REFRESH_KEY, String(Date.now()));

  try {
    const response = await fetch(REFRESH_API, {
      method: "POST",
      credentials: "same-origin",
    });

    _trackAuth(response);

    if (response.status === 401 || response.status === 403) {
      // Not authenticated or not authorized: not a completed refresh.
      _storageSet(REFRESH_KEY, String(last));
      console.warn(
        "[NotificationCenter] refresh not authorized:",
        response.status
      );
      return;
    }

    if (!response.ok) {
      // Temporary failure: retry on the next page load.
      _storageSet(REFRESH_KEY, String(last));
      console.warn("[NotificationCenter] refresh failed:", response.status);
    }
  } catch (error) {
    // Network or unexpected client-side failure: retry later.
    _storageSet(REFRESH_KEY, String(last));
    console.warn("[NotificationCenter] refresh failed:", error);
  }
}

async function _collectPluginUpdates() {
  try {
    const response = await fetch(ITEMS_API, {
      credentials: "same-origin",
      cache: "no-store",
    });

    _trackAuth(response);

    if (response.status === 401 || response.status === 403) {
      pluginUpdateCount = 0;
      return;
    }

    if (!response.ok) {
      console.warn(
        "[NotificationCenter] Store API unavailable:",
        response.status
      );
      return;
    }

    const data = await response.json();
    const items = Array.isArray(data?.items) ? data.items : [];

    pluginUpdateCount = items.filter(
      (item) => item.installed && item.updateAvailable
    ).length;
  } catch (error) {
    console.warn("[NotificationCenter] plugin update check failed:", error);
  }
}

async function _collectProxyStatus() {
  try {
    const settingsResponse = await fetch(GENERAL_SETTINGS_API, {
      credentials: "same-origin",
      cache: "no-store",
    });

    _trackAuth(settingsResponse);

    if (settingsResponse.status === 401 || settingsResponse.status === 403) {
      proxyDownHosts = [];
      return;
    }

    if (!settingsResponse.ok) {
      console.warn(
        "[NotificationCenter] general settings unavailable:",
        settingsResponse.status
      );
      return;
    }

    const settings = await settingsResponse.json();

    const urls =
      settings?.proxyEnabled === true && typeof settings.proxyUrls === "string"
        ? settings.proxyUrls
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean)
        : [];

    if (urls.length === 0) {
      proxyDownHosts = [];
      return;
    }

    const pingResponse = await fetch(PROXY_PING_API, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ urls }),
    });

    if (pingResponse.status === 401 || pingResponse.status === 403) {
      proxyDownHosts = [];
      return;
    }

    if (!pingResponse.ok) {
      console.warn(
        "[NotificationCenter] proxy ping unavailable:",
        pingResponse.status
      );
      return;
    }

    const data = await pingResponse.json();
    const results = Array.isArray(data?.results) ? data.results : [];

    const down = [];
    urls.forEach((url, index) => {
      const entry = results[index];
      if (!entry || entry.ok !== true) {
        down.push(_hostOnly(url));
      }
    });

    proxyDownHosts = down;
  } catch (error) {
    console.warn("[NotificationCenter] proxy check failed:", error);
  }
}

const _getPathValue = (object, path) => {
  if (!path) return undefined;

  return path
    .split(".")
    .reduce((value, key) => {
      if (value == null) return undefined;

      const match = key.match(/^(.+?)\[(\d+)\]$/);

      if (match) {
        return value[match[1]]?.[Number(match[2])];
      }

      return value[key];
    }, object);
};

const _hasCondition = (operator) =>
  CONDITION_OPERATORS.has(String(operator || "").trim());

const _isChecked = (value) => {
  const normalized = String(value ?? "").trim().toLowerCase();

  return (
    normalized.includes("✔") ||
    normalized === "true" ||
    normalized === "yes" ||
    normalized === "1"
  );
};

const _compare = (value, operator, threshold) => {
  const numericValue = Number(value);
  const numericThreshold = Number(threshold);

  const bothNumeric =
    Number.isFinite(numericValue) && Number.isFinite(numericThreshold);

  switch (operator) {
    case ">":
      return bothNumeric
        ? numericValue > numericThreshold
        : String(value) > String(threshold);
    case ">=":
      return bothNumeric
        ? numericValue >= numericThreshold
        : String(value) >= String(threshold);
    case "<":
      return bothNumeric
        ? numericValue < numericThreshold
        : String(value) < String(threshold);
    case "<=":
      return bothNumeric
        ? numericValue <= numericThreshold
        : String(value) <= String(threshold);
    case "==":
      return String(value) === String(threshold);
    case "!=":
      return String(value) !== String(threshold);
    default:
      return false;
  }
};

const _getMonitorId = (monitor) => {
  const label = String(monitor.label || "").trim();
  const endpoint = String(monitor.endpoint || "").trim();

  return `${label}|${endpoint}`;
};

const _isMonitorEnabled = (monitor) => {
  const value = String(monitor?.enabled ?? "✔️").trim();

  if (value.includes("❌")) return false;
  if (value.includes("✔")) return true;

  const normalized = value.toLowerCase();

  return (
    normalized !== "disabled" &&
    normalized !== "false" &&
    normalized !== "no" &&
    normalized !== "0"
  );
};

const _getMonitorInterval = (monitor) => {
  const minutes = Number(monitor.intervalMinutes);

  if (!Number.isFinite(minutes) || minutes <= 0) {
    return DEFAULT_API_MONITOR_INTERVAL_MS;
  }

  return Math.max(minutes * 60 * 1000, MIN_API_MONITOR_INTERVAL_MS);
};

const _readMonitorState = () => {
  try {
    const state = JSON.parse(
      _storageGet(API_MONITOR_STATE_KEY, "{}")
    );

    return state && typeof state === "object" ? state : {};
  } catch {
    return {};
  }
};

const _saveMonitorState = (state) => {
  _storageSet(
    API_MONITOR_STATE_KEY,
    JSON.stringify(state)
  );
};

const _readStoredApiMonitorItems = () => {
  const state = _readMonitorState();

  // Follow the order of the configured monitors (the drag & drop order of
  // the settings list), not the order in which results were stored.
  const position = new Map(
    apiMonitors.map((monitor, index) => [_getMonitorId(monitor), index])
  );

  const rank = (monitorId) =>
    position.has(monitorId) ? position.get(monitorId) : Number.MAX_SAFE_INTEGER;

  return Object.entries(state)
    .filter(([, entry]) => entry?.alert)
    .sort(([left], [right]) => rank(left) - rank(right))
    .map(([, entry]) => entry.alert);
};

const _acquireApiMonitorLock = () => {
  const now = Date.now();

  let lock = null;

  try {
    lock = JSON.parse(
      _storageGet(API_MONITOR_LOCK_KEY, "null")
    );
  } catch {
    lock = null;
  }

  if (
    lock &&
    Number.isFinite(lock.timestamp) &&
    now - lock.timestamp < API_MONITOR_LOCK_TTL_MS
  ) {
    return false;
  }

  _storageSet(
    API_MONITOR_LOCK_KEY,
    JSON.stringify({
      tabId: `${Date.now()}-${Math.random()}`,
      timestamp: now,
    })
  );

  return true;
};

async function _checkMonitor(monitor) {
  const endpoint = String(monitor.endpoint || "").trim();
  const method = monitor.method === "POST" ? "POST" : "GET";

  const showDetails =
    [
      "Name",
      "NameValue",
      "NameValueEndpoint",
      "NameValueEndpointCondition",
    ].includes(monitor.showDetails)
      ? monitor.showDetails
      : "NameValueEndpoint";

  const valueUnit = monitor.valueUnit || "raw";
  const valueSuffix = String(monitor.valueSuffix || "").trim();

  const linkUrl =
    String(monitor.linkUrl || "/settings").trim() || "/settings";

  const includeInBadge =
    monitor.includeInBadge === "⓿" ||
    monitor.includeInBadge === "no"
      ? "no"
      : "yes";

  const delaySeconds = Number(monitor.checkDelaySeconds);
  const retryCount = Number(monitor.retries);

  const delayMs =
    Number.isFinite(delaySeconds) && delaySeconds > 0
      ? delaySeconds * 1000
      : 0;

  const retries =
    Number.isFinite(retryCount) && retryCount > 0
      ? Math.min(Math.floor(retryCount), MAX_API_MONITOR_RETRIES)
      : 0;

  // Allow relative Degoog endpoints, including /healthz.
  if (!endpoint.startsWith("/")) return null;

  const operator = String(monitor.operator || "").trim();
  const hasCondition = _hasCondition(operator);

  // Without a condition the value is always displayed (info, no badge).
  const showWhenOk = !hasCondition || _isChecked(monitor.showValueWhenOk);

  // Possible statuses: "alert", "ok", "skip" (nothing to report).
  const performCheck = async () => {
    try {
      const response = await fetch(endpoint, {
        method,
        credentials: "same-origin",
        cache: "no-store",
      });

      // Intentionally no _trackAuth() here: a disabled or missing engine
      // answers 403/404, which must not hide the bell.
      if (SKIPPED_STATUSES.has(response.status)) {
        return { status: "skip", value: null, reason: null };
      }

      if (!response.ok) {
        return hasCondition
          ? { status: "alert", value: null, reason: `HTTP ${response.status}` }
          : { status: "skip", value: null, reason: null };
      }

      const data = await response.json();
      const value = _getPathValue(data, monitor.jsonPath);

      // Missing or non-numeric value with an ordering operator: nothing to
      // report (for example an engine that has no balance yet).
      if (hasCondition && ORDERING_OPERATORS.has(operator)) {
        const isMissing =
          value === undefined ||
          value === null ||
          (typeof value === "string" && value.trim() === "") ||
          !Number.isFinite(Number(value));

        if (isMissing) {
          return { status: "skip", value: null, reason: null };
        }
      }

      if (!hasCondition) {
        return value === undefined || value === null
          ? { status: "skip", value: null, reason: null }
          : { status: "ok", value, reason: null };
      }

      return {
        status: _compare(value, operator, monitor.threshold) ? "alert" : "ok",
        value,
        reason: null,
      };
    } catch (error) {
      return hasCondition
        ? {
            status: "alert",
            value: null,
            reason: "Unreachable or invalid JSON",
          }
        : { status: "skip", value: null, reason: null };
    }
  };

  let result = await performCheck();

  for (
    let attempt = 0;
    attempt < retries && result.status === "alert";
    attempt += 1
  ) {
    if (delayMs > 0) {
      await _sleep(delayMs);
    }

    result = await performCheck();
  }

  if (result.status === "skip") return null;
  if (result.status === "ok" && !showWhenOk) return null;

  const isOk = result.status === "ok";

  return {
    id: _getMonitorId(monitor),
    state: isOk ? "ok" : "alert",
    label: monitor.label || endpoint,
    endpoint,
    value: result.value,
    threshold: monitor.threshold,
    operator,
    severity: isOk ? "info" : monitor.severity || "warning",
    reason: result.reason,
    linkUrl,
    showDetails,
    valueUnit,
    valueSuffix,
    includeInBadge: isOk ? "no" : includeInBadge,
  };
}

const _runScheduledApiMonitors = async () => {
  await _collectApiMonitors();

  // Rebuild the notifications so that results found by the timer show up
  // without waiting for the next global refresh.
  _buildNotifications();
  _renderBadge();

  if (panelElement && panelElement.style.display !== "none") {
    _renderPanel();
  }
};

const _scheduleNextApiMonitorCheck = () => {
  if (apiMonitorTimer) {
    clearTimeout(apiMonitorTimer);
    apiMonitorTimer = null;
  }

  const state = _readMonitorState();
  const now = Date.now();

  const enabledMonitorIds = new Set(
    apiMonitors
      .filter(_isMonitorEnabled)
      .map((monitor) => _getMonitorId(monitor))
  );

  const nextChecks = Object.entries(state)
    .filter(([monitorId]) => enabledMonitorIds.has(monitorId))
    .map(([, entry]) => Number(entry?.nextCheck || 0))
    .filter((nextCheck) => nextCheck > now);

  if (nextChecks.length === 0) return;

  const nextCheck = Math.min(...nextChecks);
  const delay = Math.min(
    Math.max(nextCheck - now, API_MONITOR_MIN_DELAY_MS),
    API_MONITOR_MAX_DELAY_MS
  );

  apiMonitorTimer = setTimeout(() => {
    _runScheduledApiMonitors();
  }, delay);
};

async function _collectApiMonitors() {
  if (apiMonitorChecking) return;

  apiMonitorChecking = true;

  try {
    const configResponse = await fetch(API_MONITORS_API, {
      credentials: "same-origin",
      cache: "no-store",
    });

    _trackAuth(configResponse);

    if (configResponse.status === 401 || configResponse.status === 403) {
      apiMonitors = [];
      apiMonitorItems = [];
      _saveMonitorState({});
      _scheduleNextApiMonitorCheck();
      return;
    }

    if (!configResponse.ok) {
      apiMonitors = [];
      apiMonitorItems = [];
      _scheduleNextApiMonitorCheck();
      return;
    }

    const configData = await configResponse.json();

    const configuredIcon = String(
      configData?.notificationIcon || ""
    ).trim();

    if (configuredIcon && configuredIcon !== notificationIcon) {
      notificationIcon = configuredIcon;
      _renderLauncherIcon();
    }

    apiMonitors = Array.isArray(configData?.monitors)
      ? configData.monitors
      : [];

    const state = _readMonitorState();
    const now = Date.now();

    // Remove state entries for monitors that no longer exist.
    const activeMonitorIds = new Set(
      apiMonitors.map((monitor) => _getMonitorId(monitor))
    );

    Object.keys(state).forEach((monitorId) => {
      if (!activeMonitorIds.has(monitorId)) {
        delete state[monitorId];
      }
    });

    // Clear alerts for monitors that have been disabled.
    apiMonitors.forEach((monitor) => {
      const monitorId = _getMonitorId(monitor);

      if (!_isMonitorEnabled(monitor) && state[monitorId]) {
        state[monitorId].alert = null;
      }
    });

    const dueMonitors = apiMonitors
      .filter(_isMonitorEnabled)
      .slice(0, MAX_API_MONITORS)
      .filter((monitor) => {
        const monitorId = _getMonitorId(monitor);
        const entry = state[monitorId] || {};
        const nextCheck = Number(entry.nextCheck || 0);

        return nextCheck <= now;
      });

    if (dueMonitors.length > 0 && _acquireApiMonitorLock()) {
      await Promise.all(
        dueMonitors.map(async (monitor) => {
          const monitorId = _getMonitorId(monitor);
          const interval = _getMonitorInterval(monitor);

          const item = await _checkMonitor(monitor);

          // Back to normal (or nothing to report): forget any dismissal of
          // the alert so that a future alert is shown again.
          if (!item || item.state !== "alert") {
            _clearDismissedNotification(monitorId);
          }

          state[monitorId] = {
            lastCheck: now,
            nextCheck: now + interval,
            alert: item || null,
          };
        })
      );
    }

    _saveMonitorState(state);

    apiMonitorItems = _readStoredApiMonitorItems();
  } catch (error) {
    // Keep the last known alerts on a temporary network/configuration error.
    apiMonitorItems = _readStoredApiMonitorItems();
    console.warn("[NotificationCenter] API monitor check failed:", error);
  } finally {
    apiMonitorChecking = false;
    _scheduleNextApiMonitorCheck();
  }
}

let refreshInFlight = null;

function _refreshNotifications() {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    sawUnauthorized = false;
    sawAuthorized = false;

    // Fast client-side authentication hint. Protected plugin routes remain
    // the real access control.
    _readDegoogAuth();

    // Do not block the first notification render on the Store repository refresh.
    _refreshReposIfDue();

    const results = await Promise.allSettled([
      _collectPluginUpdates(),
      _collectProxyStatus(),
      _collectApiMonitors(),
      _collectDegoogVersion(),
    ]);

    const labels = [
      "plugin updates",
      "proxy status",
      "API monitors",
      "degoog version",
    ];

    results.forEach((result, index) => {
      if (result.status === "rejected") {
        console.warn(
          `[NotificationCenter] ${labels[index]} collection failed:`,
          result.reason
        );
      }
    });

    _updateAccess();
    _buildNotifications();
    _renderBadge();

    if (panelElement && panelElement.style.display !== "none") {
      _renderPanel();
    }
  })().finally(() => {
    refreshInFlight = null;
  });

  return refreshInFlight;
}

async function _openPanel() {
  if (!panelElement) return;

  panelElement.style.display = "block";
  _renderPanel();

  await _refreshNotifications();

  if (panelElement.style.display === "none") return;
  _renderPanel();
}

function _closePanel() {
  if (!panelElement) return;
  panelElement.style.display = "none";
}

function _ensurePanel() {
  if (panelElement) return panelElement;

  const panel = document.createElement("div");
  panel.id = PANEL_ID;
  panel.className = "notification-center-panel ext-card";
  panel.style.display = "none";
  panelElement = panel;

  document.addEventListener("click", (event) => {
    if (!panelElement || panelElement.style.display === "none") return;
    if (panelElement.contains(event.target)) return;
    if (launcherButton && launcherButton.contains(event.target)) return;
    if (
      event.target instanceof Element &&
      event.target.closest(".notification-center-item")
    ) {
      return;
    }
    _closePanel();
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      panelElement &&
      panelElement.style.display !== "none"
    ) {
      _closePanel();
    }
  });

  panel.addEventListener("click", _dismissNotification);

  return panel;
}

function _placeWrapper(target) {
  if (!wrapperElement || !target || !target.parentElement) return;

  const alreadyPlaced =
    wrapperElement.parentElement === target.parentElement &&
    wrapperElement.nextElementSibling === target;

  if (alreadyPlaced) return;

  // Keep the bell immediately before the gear, wherever other plugins move it.
  target.parentElement.insertBefore(wrapperElement, target);
}

function _mountButton(settingsElement) {
  if (document.getElementById(LAUNCHER_ID)) return;
  if (!settingsElement.parentElement) return;

  const wrapper = document.createElement("div");
  wrapper.className = "notification-center-wrapper";
  wrapperElement = wrapper;

  const button = document.createElement("button");
  button.type = "button";
  button.id = LAUNCHER_ID;
  button.className = "header-link notification-center-launcher";
  button.setAttribute("aria-label", "Notifications");
  button.title = "Notifications";
  button.innerHTML = _launcherIconHtml();

  wrapper.appendChild(button);

  const panel = _ensurePanel();
  wrapper.appendChild(panel);

  launcherButton = button;

  button.addEventListener("click", (event) => {
    event.stopPropagation();

    if (panel.style.display === "none") {
      _openPanel();
    } else {
      _closePanel();
    }
  });

  _placeWrapper(settingsElement);
  _applyVisibility();
  _renderBadge();
}

function _findTarget() {
  return (
    document.getElementById("nav-settings-top") ||
    document.getElementById("nav-settings-results")
  );
}

function _init() {
  _refreshNotifications();

  const tryMount = () => {
    const target = _findTarget();
    if (!target) return;

    if (!document.getElementById(LAUNCHER_ID)) {
      _mountButton(target);
    } else {
      _placeWrapper(target);
    }
  };

  tryMount();

  let mountScheduled = false;

  const observer = new MutationObserver(() => {
    if (mountScheduled) return;

    mountScheduled = true;

    requestAnimationFrame(() => {
      mountScheduled = false;
      tryMount();
    });
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  window.addEventListener(
    "pagehide",
    () => observer.disconnect(),
    { once: true }
  );

  // Internal Degoog checks remain on a fixed cycle.
  setInterval(_refreshNotifications, CHECK_INTERVAL_MS);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      _refreshNotifications();
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", _init, { once: true });
} else {
  _init();
}
