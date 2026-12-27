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
const STORE_REFRESH_CLAIM_API = `/api/plugin/${__PLUGIN_ID__}/store-refresh/claim`;
const STORE_REFRESH_SUCCESS_API = `/api/plugin/${__PLUGIN_ID__}/store-refresh/success`;
const STORE_REFRESH_FAILURE_API = `/api/plugin/${__PLUGIN_ID__}/store-refresh/failure`;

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

// Monochrome logos of the built-in API engine monitors. Paste the full SVG
// markup of each logo between the quotes (transparent background, one solid
// shape, square viewBox, for example
// '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="..."/></svg>').
// The colour of the SVG is ignored: only its shape is used, painted with the
// theme colour. An empty entry keeps the default gauge icon.
const ENGINE_LOGOS = {
  brave: '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 24 24"><path d="m15.68 0 2.096 2.38s1.84-.512 2.709.358c.868.87 1.584 1.638 1.584 1.638l-.562 1.381.715 2.047s-2.104 7.98-2.35 8.955c-.486 1.919-.818 2.66-2.198 3.633a186 186 0 0 1-4.293 2.916c-.409.256-.92.692-1.38.692s-.97-.436-1.38-.692a186 186 0 0 1-4.293-2.916c-1.38-.973-1.712-1.714-2.197-3.633-.247-.975-2.351-8.955-2.351-8.955l.715-2.047-.562-1.381s.716-.768 1.585-1.638c.868-.87 2.708-.358 2.708-.358L8.321 0h7.36zm-3.679 14.936c-.14 0-1.038.317-1.758.69s-1.242.637-1.409.742-.065.301.087.409 2.194 1.69 2.393 1.866c.198.175.489.464.687.464s.49-.29.688-.464 2.24-1.759 2.392-1.866.254-.305.087-.41-.689-.368-1.41-.741c-.72-.373-1.617-.69-1.757-.69m0-11.278s-.409.001-1.022.206-1.278.46-1.584.46-2.581-.434-2.581-.434-2.695 3.262-2.695 3.959.339.881.68 1.243l2.02 2.149c.192.203.59.511.356 1.066-.235.555-.58 1.26-.196 1.977.384.716 1.042 1.194 1.464 1.115.421-.08 1.412-.598 1.776-.834.364-.237 1.518-1.19 1.518-1.554s-1.193-1.02-1.413-1.168c-.22-.15-1.226-.725-1.247-.95-.02-.227-.012-.293.284-.851.297-.559.831-1.304.742-1.8-.089-.495-.95-.753-1.565-.986s-1.799-.671-1.947-.74-.11-.133.339-.175c.448-.043 1.719-.212 2.292-.052s1.552.403 1.632.532c.079.13.149.134.067.579s-.5 2.581-.541 2.96c-.04.38-.12.63.288.724.409.094 1.097.256 1.333.256s.924-.162 1.333-.256c.408-.093.329-.344.288-.723-.04-.38-.46-2.516-.541-2.961s-.012-.45.067-.579c.08-.129 1.059-.372 1.632-.532s1.845.009 2.292.052c.449.042.487.107.339.175-.148.069-1.332.508-1.947.74-.615.233-1.476.49-1.565.986-.09.496.445 1.241.742 1.8s.304.624.284.85-1.026.802-1.247.95c-.22.15-1.413.804-1.413 1.169 0 .364 1.154 1.317 1.518 1.554.364.236 1.355.755 1.776.834s1.08-.4 1.464-1.115c.384-.716.039-1.422-.195-1.977s.163-.863.355-1.066l2.02-2.149c.341-.362.68-.546.68-1.243s-2.695-3.96-2.695-3.96-2.274.436-2.58.436-.972-.256-1.585-.461-1.022-.206-1.022-.206"/></svg>',
  exa: '<svg xmlns="http://www.w3.org/2000/svg" width="214" height="204"><path fill="#fff" fill-rule="evenodd" d="m124.124 4.573.049-.033 83.111 131.814-.037.049L214 147.114l.008.004-8.488 24.217-12.89 4.507v.024l-78.85 27.576-.008-.024-1.644.574H101.88l-1.598-.557v.007l-78.85-27.576v-.008L8.488 171.33 0 147.114l6.774-10.748-.008-.012L84.183 13.575h.004l5.694-9.031.012.009L92.763 0h28.478zm-15.747 129.812c-.762.008-1.847.041-2.969.087l-64.52 22.573v5.06l64.304 22.492h3.62l64.353-22.508v-5.044zm8.355-96.87v79.22l63.559 22.236 3.126-3.906-62.3-98.808zm-86.128 97.518 3.15 3.934 63.518-22.215V37.516l-4.385-1.26z"/></svg>',
  firecrawl: '<svg xmlns="http://www.w3.org/2000/svg" width="50" height="72" fill="none"><path fill="#fff" d="M41.715 23.193c-2.762.82-4.844 2.675-6.37 4.69-.327.432-1.01.107-.88-.423 2.92-12.007-.937-21.986-12.961-26.898a.803.803 0 0 0-1.085.937c5.47 21.961-17.537 20.109-14.63 45.005.05.427-.43.72-.78.47-1.09-.782-2.307-2.415-3.142-3.562a.502.502 0 0 0-.887.16c-.665 2.404-.98 4.67-.98 6.92 0 8.749 4.497 16.45 11.304 20.915.39.255.89-.11.758-.557a13.5 13.5 0 0 1-.563-3.697c0-.788.05-1.593.173-2.343.285-1.885.94-3.68 2.04-5.314 3.772-5.663 11.334-11.132 10.127-18.56-.078-.47.477-.78.827-.457 5.328 4.868 6.383 11.415 5.508 17.287-.075.51.564.782.887.382a11.6 11.6 0 0 1 2.892-2.587c.27-.168.63-.04.733.26.602 1.752 1.497 3.397 2.342 5.042a13.46 13.46 0 0 1 .905 9.982.502.502 0 0 0 .755.57C45.5 66.95 50 59.248 50 50.494c0-3.043-.532-6.025-1.54-8.82-2.112-5.862-7.472-10.264-6.117-17.904.065-.365-.273-.682-.628-.577"/></svg>',
  ibou: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 224.5 262.42"><path d="m50.69 189.62.18.05c10.2 2.62 21.11-1.18 28.78-8.14 1.66-1.53 3.2-3.26 4.53-5.23.4-.59.98-1.04 1.66-1.26 16.16-5.27 27.05-20.11 29.87-36.77l.52-2.79a5.09 5.09 0 0 0-4.35-5.96l-6.51-.84a5.08 5.08 0 0 0-5.73 4.73l-.17 2.76c-.53 9.46-4.33 18.57-11.76 24.49-2.64 2.14-5.77 3.82-9.06 5a4.48 4.48 0 0 0-2.7 2.92c-.6 2.07-1.8 4.19-3.37 6.12-4.83 5.84-12.83 9.87-20.48 8.95l-.25-.03c-1.59-.19-3.05.86-3.37 2.43-.33 1.59.64 3.15 2.21 3.57M165.98 151.23c1.09 2.13 4.23 1.82 4.85-.48 2.1-7.78 3.46-18.57 2.81-26.86-.3-3.88-3.3-7.11-7.17-7.5-.24-.03-.47-.04-.71-.05-8.04-.4-13.38 8.29-9.71 15.46z"/><path d="M190.56 107.46c-8.45 0-15.58-11.37-15.58-24.82s7.13-24.81 15.58-24.81 15.59 11.36 15.59 24.81-7.14 24.82-15.59 24.82m-39.61-24.82c0 13.6-7.39 25.08-16.15 25.08s-16.16-11.48-16.16-25.08c0-13.59 7.4-25.08 16.16-25.08s16.15 11.49 16.15 25.08m29.14 108.23c-.52.52-1.06 1.02-1.6 1.52-9.04 8.28-19.78 12.7-29.65 15-.7.17-1.41.33-2.1.47-1 .21-1.99.39-2.97.55-.15.03-.31.06-.46.08-.04.01-.08.02-.12.02-6.14 1-11.7 1.25-15.99 1.21h-.01c-7.01-.08-14.18-.9-20.71-2.38l-2.37-.54c-1.21-.28-2.48.13-3.31 1.07l-.77.87-.83.94c-5.34 6.03-12.23 9.59-20.87 10.77-.92.12-1.86.22-2.82.29-2.96.22-6.1.2-9.45-.09l-2.19-.19a3.39 3.39 0 0 0-2.72 1c-.08.09-.16.17-.24.27l-1.36 1.71c-2.17 2.71-4.94 5.67-8.01 8.42-6.79 6.1-15.06 11.16-21.56 10.23h-.01c-.18-.03-.34-.06-.51-.09l-.42-.09c-.13-.04-.27-.07-.4-.1-.26-.08-.52-.17-.78-.26-.07-.03-.14-.07-.22-.1-.21-.09-.42-.18-.63-.29l-.24-.12c-.27-.15-.53-.31-.79-.48-2.5-1.72-10.1-10.54-2.99-51.96 5.22-30.35 15.81-63.25 20.12-75.99 2.72-8.01 12.57-36.01 25.39-59.72 16.48-30.47 26.31-32.83 28.93-32.83 5.1 0 9.77 6.68 12.1 10.67l1.5 2.57a2.72 2.72 0 0 0 2.55 1.34l2.97-.22c4.1-.29 8.34-.44 12.61-.44 5.1 0 10.12.21 14.94.63l4.54.4c.99.08 1.89-.55 2.15-1.5l1.2-4.4c2.47-9.05 4.97-9.05 6.04-9.05 3.09 0 12.11 6.38 21.99 25.45.35.67.09 1.49-.57 1.85-7.16 3.83-12.8 11.3-15.68 20.77a.68.68 0 0 1-1.31 0c-1.35-4.42-3.33-8.5-5.88-12.03-5.57-7.74-13.51-12.18-21.78-12.18s-16.21 4.44-21.78 12.18c-3.61 5.01-6.09 11.11-7.25 17.72a2.58 2.58 0 0 1-1.95 2.06c-5.22 1.27-15.27 3.69-15.27 3.69-3.17.76-3.21 5.36 0 6.14l15.19 3.67c1.05.25 1.85 1.1 2.04 2.16 1.17 6.58 3.64 12.66 7.24 17.65 5.57 7.74 13.51 12.18 21.78 12.18s16.21-4.44 21.78-12.18c2.55-3.54 4.53-7.62 5.88-12.04a.68.68 0 0 1 1.31 0c4.24 13.98 14.51 23.61 26.79 23.61 2.77 0 5.42-.49 7.94-1.41.64-.24 1.33.22 1.38.9.24 3.89.38 7.76.38 11.59 0 25.92-6.79 45.78-20.17 59.03m33.92-85.71c3.44-6.27 5.44-14.02 5.44-22.52 0-18.13-9.13-32.93-21.79-37-.67-.21-1.2-.7-1.5-1.33-5.95-12.65-20.57-39.26-38.13-39.26-8.1 0-14.18 4.46-18.12 13.28-.25.54-.79.89-1.38.86-5.92-.29-12.06-.3-18.01-.03-.35.01-.69-.15-.9-.44-4.98-6.98-12.33-13.67-22.19-13.67-13.54 0-27.32 13.31-42.13 40.7-13.02 24.08-22.8 51.41-26.4 62.05-4.43 13.07-15.31 46.86-20.7 78.26-6.26 36.42-3.22 58.29 9.29 66.87 3.36 2.31 8.03 4.45 13.98 4.45 2.54 0 5.31-.37 8.33-1.24 2.92-.84 6.06-2.15 9.43-4.05 2.11-1.19 4.12-2.5 6.01-3.87 2.69-1.96 5.14-4.03 7.3-6.04a87 87 0 0 0 5.55-5.64c.4-.44.98-.68 1.57-.66 2.56.06 5.03-.01 7.44-.21 11.71-.96 21.59-5.02 29.49-12.16.48-.42 1.11-.61 1.73-.5 6.08 1.06 12.46 1.65 18.71 1.72 7.52.08 14.77-.58 21.64-1.92 14.94-2.91 28.13-9.07 38.52-18.08.44-.38.88-.77 1.31-1.16.16-.15.32-.29.47-.43.57-.53 1.13-1.06 1.68-1.61 16.33-16.17 24.62-39.62 24.62-69.69 0-8.23-.54-16.64-1.58-25.05-.06-.56.05-1.13.32-1.63"/></svg>',
  linkup: '<svg xmlns="http://www.w3.org/2000/svg" width="167.226" height="119.886" fill="none" style="max-height:500px"><path fill="#212121" d="M218.32 114.554v1.259h-22.187v-1.259l5.507-7.081V11.802l-5.507-7.71V2.99L212.813 0v107.473zm31.592 0v1.259h-22.186v-1.259l5.507-7.081V45.161l-5.507-7.553v-1.26l16.679-2.989v74.114zm-11.329-94.885q-3.62 0-5.979-2.36-2.203-2.36-2.203-5.822t2.203-5.822q2.36-2.36 5.979-2.36 3.462 0 5.822 2.36 2.518 2.36 2.518 5.822t-2.518 5.822q-2.36 2.36-5.822 2.36m20.724 94.885 5.507-7.081V45.161l-5.507-7.71v-1.102l16.68-2.99v17.466q3.776-8.496 10.857-13.375 7.082-4.878 16.05-4.878 8.025 0 14.162 3.305 6.294 3.304 9.756 9.598 3.462 6.137 3.462 14.792v47.206l5.507 7.081v1.259h-22.187v-1.259l5.508-7.081v-45.79q0-6.609-2.361-11.172-2.202-4.563-6.451-6.767-4.25-2.36-9.756-2.36-5.823 0-10.858 2.833-5.035 2.832-8.654 8.182-3.462 5.35-5.035 12.431v42.643l5.507 7.081v1.259h-22.187zm157.594-80.408v1.259l-11.644 7.553-49.41 43.43v-9.6L393.14 42.8v-7.395l.315-1.26zm-3.934 73.327 9.284 7.081v1.259h-24.862l-.157-1.259 1.888-6.924-27.852-38.709 8.969-6.451zm-46.734 7.081v1.259h-22.187v-1.259l5.507-7.081V11.802l-5.507-7.71V2.99L360.725 0v107.473zm88.366 2.832q-8.025 0-14.319-3.304-6.137-3.304-9.598-9.441-3.462-6.296-3.462-14.949V44.846l-5.508-7.238v-1.26l16.68-2.989v54.917q0 6.765 2.36 11.33 2.36 4.562 6.452 6.765 4.248 2.203 9.756 2.203 5.821 0 10.857-2.832t8.497-8.182q3.62-5.35 5.036-12.431V44.846l-5.508-7.238v-1.26l16.837-2.989v74.114l5.508 7.081v1.259H481.35v-16.68q-3.62 8.34-10.858 13.375-7.08 4.878-15.893 4.878m52.182 26.593 5.507-7.396V45.161l-5.507-7.71v-1.102l16.679-2.99v17.31q3.62-8.498 11.172-13.219 7.553-4.878 16.523-4.878 10.7 0 18.882 5.508 8.183 5.35 12.746 15.106 4.563 9.599 4.563 21.872 0 12.116-5.035 21.872-5.035 9.599-14.005 15.106-8.812 5.35-19.669 5.35-7.71 0-14.319-3.304t-10.858-9.441v31.942l7.711 7.396v1.259h-24.39zm41.069-33.516q8.025 0 14.162-4.564 6.294-4.563 9.756-12.588 3.462-8.183 3.462-18.253 0-9.599-3.305-17.309-3.147-7.867-9.126-12.274-5.822-4.406-13.533-4.406-6.766 0-12.273 3.148-5.508 3.147-9.127 8.969-3.619 5.664-4.406 13.217v21.715q1.416 6.767 4.721 11.959 3.462 5.035 8.497 7.711 5.036 2.675 11.172 2.675M55.53 2.19c10.971 0 20.127 5.011 27.594 12.731 3.23 3.339 6.167 7.205 8.836 11.444 10.436-4.107 20.814-5.484 29.875-1.767 8.544 3.506 13.454 9.764 15.582 17.431 2.079 7.486 1.478 16.16-.48 24.802a104 104 0 0 1-2.555 9.18c3.933-.29 7.594-.425 10.904-.377 5.021.073 9.46.567 12.867 1.705 6.344 2.118 8.379 9.93 3.767 14.84-3.038 3.235-8.225 6.844-15.921 10.742-7.75 3.925-18.247 8.244-32.094 12.814a3.403 3.403 0 0 1-4.458-2.971c-.57-7.449-1.697-16.467-3.482-26.048a511 511 0 0 0-20.343 4.131C54.692 97.755 22.4 107.626 4.931 115.6a3.402 3.402 0 0 1-4.813-3.186c.488-18.037 3.697-45.151 11.829-67.875 4.064-11.356 9.437-21.848 16.507-29.552C35.583 7.216 44.542 2.19 55.53 2.19m89.657 80.246c-3.878-.056-8.364.157-13.329.61-3.242 8.31-7.259 16.325-11.185 23.16 9.276-3.344 16.593-6.487 22.253-9.354 7.414-3.755 11.789-6.94 14.035-9.33 1.181-1.258.719-3.168-.963-3.73-2.427-.81-6.05-1.286-10.811-1.356M89.112 35.044c-11.656 5.638-24.03 14.817-35.655 25.161-11.6 10.322-22.325 21.685-30.68 31.568-4.253 5.03-7.838 9.61-10.597 13.434 18.79-7.266 45.965-15.194 71.96-21a519 519 0 0 1 20.49-4.163c-2.37-11.087-5.615-22.6-9.883-33.076-1.713-4.206-3.58-8.213-5.603-11.94zm35.068 48.84a316 316 0 0 0-11.51 1.677 268 268 0 0 1 2.539 16.496c3.122-5.5 6.266-11.721 8.971-18.172M55.53 8.995c-8.66 0-15.907 3.883-22.063 10.592-6.216 6.773-11.209 16.328-15.115 27.245C12.256 63.865 9 83.654 7.639 99.889c2.77-3.758 6.137-8.008 9.942-12.508 8.53-10.089 19.477-21.691 31.354-32.259 11.7-10.41 24.43-19.93 36.734-25.968-2.301-3.557-4.778-6.756-7.435-9.503C71.698 12.893 64.208 8.994 55.53 8.994m63.723 21.898c-6.569-2.695-14.675-2.012-23.838 1.432 2.057 3.843 3.93 7.9 5.633 12.077 4.47 10.974 7.844 22.975 10.292 34.484 5.466-.897 10.71-1.635 15.621-2.18 1.348-3.809 2.492-7.633 3.341-11.377 1.838-8.116 2.213-15.528.561-21.479-1.602-5.769-5.128-10.298-11.61-12.957"/></svg>',
  parallel: '<svg xmlns="http://www.w3.org/2000/svg" width="542" height="540" fill="none"><path fill="#1d1c1a" d="M535.608 211.301H387.655c.396 2.328.72 4.692 1.043 7.056H153.34c-.431 3.115-.862 6.267-1.222 9.383H3.267c-.72 4.656-1.367 9.347-1.87 14.11h149.355c-.252 3.116-.432 6.268-.611 9.384h241.757c.108 2.328.216 4.691.288 7.055h149.175v-7.521c-.971-13.466-2.877-26.645-5.753-39.467M391.898 288.802H150.141c.143 3.152.359 6.268.611 9.384H1.397a266 266 0 0 0 1.87 14.11h148.851c.36 3.152.755 6.268 1.222 9.383h235.358c-.323 2.364-.683 4.692-1.043 7.056h147.953c2.876-12.822 4.782-26.001 5.753-39.467v-7.521H392.186c-.072 2.364-.18 4.692-.288 7.055M381.256 359.283H160.712c.791 3.152 1.654 6.268 2.516 9.384H18.62a287 287 0 0 0 6.004 14.11h142.883c1.043 3.152 2.085 6.268 3.2 9.383h200.482a560 560 0 0 1-2.625 7.056h140.474a266 266 0 0 0 20.171-46.988H382.91c-.539 2.364-1.115 4.692-1.69 7.055zM355.332 429.765H186.67a288 288 0 0 0 4.818 9.383H59.751a304 304 0 0 0 12.188 14.111h127.387a407 407 0 0 0 5.717 9.383h131.953a296 296 0 0 1-4.531 7.056h121.059c15.424-14.004 29.195-29.797 41.06-46.988H358.712c-1.115 2.364-2.193 4.727-3.344 7.055zM309.886 500.211h-77.769a332 332 0 0 0 8.018 9.383h-94.093c37.177 19.268 79.387 30.299 124.15 30.406h1.582c56.305-.179 108.583-17.441 151.836-46.88H315.495c-1.87 2.364-3.739 4.728-5.645 7.055zM232.118 39.825h77.769c1.906 2.328 3.775 4.691 5.645 7.055h108.115C380.358 17.441 328.116.18 271.811 0h-1.582c-44.799.143-86.974 11.138-124.15 30.406h94.092c-2.732 3.08-5.393 6.232-8.018 9.383zM186.671 110.306h168.662a253 253 0 0 1 3.344 7.056h135.872c-11.865-17.191-25.636-32.985-41.06-46.988H332.43a296 296 0 0 1 4.531 7.055H205.008a502 502 0 0 0-5.717 9.383H71.905a240 240 0 0 0-12.19 14.111h131.738a463 463 0 0 0-4.818 9.383zM160.747 180.752h220.545a416 416 0 0 1 1.69 7.055H529.28a266 266 0 0 0-20.17-46.987H368.636a400 400 0 0 1 2.624 7.055H170.779a286 286 0 0 0-3.2 9.383H24.696a260 260 0 0 0-6.005 14.111H163.3c-.863 3.116-1.726 6.232-2.517 9.383z"/></svg>',
  staan: '<svg xmlns="http://www.w3.org/2000/svg" width="435" height="435" fill="none"><mask id="a" width="387" height="435" x="0" y="0" maskUnits="userSpaceOnUse" style="mask-type:luminance"><path fill="#fff" d="M386.299.002H0V434.59h386.299z"/></mask><g mask="url(#a)"><path fill="#fff" d="M45.446 120.854c24.966-24.968 56.37-39.57 88.871-43.815 12.651-1.653 22.922 8.94 22.922 21.701 0 13.169-10.983 23.496-23.899 26.071-20.027 3.994-39.134 13.753-54.66 29.278-41.81 41.81-41.81 109.6 0 151.41 41.812 41.811 109.599 41.811 151.409 0 15.455-15.452 25.196-34.458 29.226-54.386 2.603-12.888 12.924-23.829 26.071-23.829 12.787 0 23.393 10.308 21.706 22.981-4.314 32.357-18.901 63.604-43.766 88.469-60.164 60.167-157.714 60.167-217.88 0-60.166-60.166-60.166-157.714 0-217.88"/><path fill="#000" d="M45.446 120.854c24.966-24.968 56.37-39.57 88.871-43.815 12.651-1.653 22.922 8.94 22.922 21.701 0 13.169-10.983 23.496-23.899 26.071-20.027 3.994-39.134 13.753-54.66 29.278-41.81 41.81-41.81 109.6 0 151.41 41.812 41.811 109.599 41.811 151.409 0 15.455-15.452 25.196-34.458 29.226-54.386 2.603-12.888 12.924-23.829 26.071-23.829 12.787 0 23.393 10.308 21.706 22.981-4.314 32.357-18.901 63.604-43.766 88.469-60.164 60.167-157.714 60.167-217.88 0-60.166-60.166-60.166-157.714 0-217.88"/><path fill="#000" d="M272.389 314.576c-9.175-9.176-24.052-9.176-33.229 0s-9.176 24.052 0 33.229l70.174 70.173c9.175 9.175 24.052 9.175 33.228 0 9.175-9.176 9.175-24.053 0-33.23z"/><path fill="#000" d="M272.389 314.576c-9.175-9.176-24.052-9.176-33.229 0s-9.176 24.052 0 33.229l70.174 70.173c9.175 9.175 24.052 9.175 33.228 0 9.175-9.176 9.175-24.053 0-33.23zM284.994.002a4.77 4.77 0 0 0-4.622 3.582L269.974 43.9a57.42 57.42 0 0 1-41.257 41.261l-39.293 10.136a5.044 5.044 0 0 0 0 9.769l39.293 10.134a57.42 57.42 0 0 1 41.257 41.262l10.398 40.316a4.773 4.773 0 0 0 9.245 0l10.304-39.962a58.04 58.04 0 0 1 41.705-41.706l40.997-10.576a4.497 4.497 0 0 0 0-8.705l-41.001-10.576a58.05 58.05 0 0 1-41.701-41.705L289.617 3.584a4.776 4.776 0 0 0-4.623-3.582"/></g></svg>',
  tavily: '<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" fill-rule="evenodd" viewBox="0 0 24 24"><path d="M8.033 14.273a1.6 1.6 0 0 1 1.139.47l.04.042.044.043a1.61 1.61 0 0 1 0 2.277l-3.073 3.073.816.816c.6.6.303 1.627-.525 1.814l-5.159 1.165a1.07 1.07 0 0 1-.897-.2l-.102-.09a1.07 1.07 0 0 1-.289-1l1.164-5.158A1.079 1.079 0 0 1 3.006 17l.816.817 3.074-3.074a1.6 1.6 0 0 1 1.137-.47m9.009-1.027c0-.85.935-1.366 1.653-.912l4.47 2.824c.336.212.503.562.503.911 0 .35-.167.7-.501.913l-4.472 2.824a1.079 1.079 0 0 1-1.654-.912v-1.155h-7.027c.37-.4.605-.902.677-1.438l.022-.232a2.65 2.65 0 0 0-.492-1.669h6.821zM8.188 0c.35 0 .7.168.913.503l2.823 4.47a1.079 1.079 0 0 1-.911 1.655H9.857v6.692h-1.67a2.63 2.63 0 0 0-1.668.48V6.629H5.365a1.078 1.078 0 0 1-.912-1.654L7.276.503A1.07 1.07 0 0 1 8.188 0"/></svg>',
};

const _logoMaskUrl = (key) => {
  const svg = Object.prototype.hasOwnProperty.call(ENGINE_LOGOS, key)
    ? String(ENGINE_LOGOS[key] || "").trim()
    : "";

  if (!svg.startsWith("<svg")) return "";

  const encoded = encodeURIComponent(svg).replace(/'/g, "%27");

  return `url('data:image/svg+xml,${encoded}')`;
};

const _logoColor = (severity) => {
  if (severity === "info") return "var(--text-primary)";
  if (severity === "warning") return "var(--warning)";

  return "var(--danger, var(--warning))";
};

const _iconClasses = (value) => {
  const tokens = String(value || "")
    .split(/\s+/)
    .filter((token) => /^fa-[a-z0-9-]+$/.test(token));

  if (tokens.length === 0) return "fa-solid fa-gauge-high";

  const hasStyle = tokens.some((token) =>
    ["fa-solid", "fa-regular", "fa-brands"].includes(token)
  );

  return hasStyle ? tokens.join(" ") : `fa-solid ${tokens.join(" ")}`;
};

const _iconHtml = (notification, icon, severity) => {
  const mask = notification.logo ? _logoMaskUrl(notification.logo) : "";

  if (!mask) {
    return `<i class="${_escapeHtml(_iconClasses(icon))}" aria-hidden="true"></i>`;
  }

  const style = [
    "display:inline-block",
    "width:1.1em",
    "height:1.1em",
    "vertical-align:-0.15em",
    `background-color:${_logoColor(severity)}`,
    `-webkit-mask:${mask} center / contain no-repeat`,
    `mask:${mask} center / contain no-repeat`,
  ].join(";");

  return `<span class="notification-center-logo" style="${style}" aria-hidden="true"></span>`;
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
          ${_iconHtml(notification, icon, severity)}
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
      icon: alert.icon || "fa-gauge-high",
      logo: alert.logo || "",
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

// The 4-hour rhythm of the store repository refresh is shared by every
// browser and computer: the server (index.js) keeps the timestamp in a JSON
// file and decides who may refresh.
let storeRefreshNextAllowed = 0;

const _reportStoreRefresh = async (ok) => {
  try {
    await fetch(ok ? STORE_REFRESH_SUCCESS_API : STORE_REFRESH_FAILURE_API, {
      method: "POST",
      credentials: "same-origin",
    });
  } catch {
    // The server will allow a new attempt after its own safety delay.
  }
};

async function _refreshReposIfDue() {
  if (Date.now() < storeRefreshNextAllowed) return;

  try {
    const claim = await fetch(STORE_REFRESH_CLAIM_API, {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
    });

    _trackAuth(claim);

    // Not authorized, or the route is unavailable: never refresh blindly.
    if (!claim.ok) return;

    const data = await claim.json().catch(() => null);
    const next = Number(data?.nextAllowedAt);

    if (Number.isFinite(next)) storeRefreshNextAllowed = next;

    if (!data?.allowed) return;
  } catch (error) {
    console.warn("[NotificationCenter] refresh claim failed:", error);
    return;
  }

  try {
    const response = await fetch(REFRESH_API, {
      method: "POST",
      credentials: "same-origin",
    });

    _trackAuth(response);

    if (!response.ok) {
      console.warn("[NotificationCenter] refresh failed:", response.status);
    }

    await _reportStoreRefresh(response.ok);
  } catch (error) {
    console.warn("[NotificationCenter] refresh failed:", error);
    await _reportStoreRefresh(false);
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
    logo: String(monitor.logo || ""),
    icon: String(monitor.icon || "").trim(),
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
