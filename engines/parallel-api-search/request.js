import {
  API_URL,
  DEFAULT_MAX_RESULTS,
  DEFAULT_MODE,
  FRESHNESS_DAYS,
  MAX_RESULTS_LIMIT,
  MODES,
  SUPPORTED_LOCATIONS,
} from "./const/search.js";

const toDateString = (daysAgo) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date.toISOString().slice(0, 10);
};

const toLocation = (region) => {
  if (typeof region !== "string" || !/^[a-z]{2}$/i.test(region.trim())) return "";
  const code = region.trim().toLowerCase();
  const normalized = code === "uk" ? "gb" : code;
  return SUPPORTED_LOCATIONS.has(normalized) ? normalized : "";
};

export const buildSearchBody = (query, timeFilter, context, options = {}) => {
  const q = String(query ?? "").trim();

  const mode = MODES.includes(options.mode) ? options.mode : DEFAULT_MODE;
  const maxResults = Math.min(
    Math.max(Number(options.maxResults) || DEFAULT_MAX_RESULTS, 1),
    MAX_RESULTS_LIMIT
  );

  const advanced_settings = { max_results: maxResults };

  const location = toLocation(context?.region);
  if (location) advanced_settings.location = location;

  if (timeFilter && FRESHNESS_DAYS[timeFilter]) {
    advanced_settings.source_policy = {
      after_date: toDateString(FRESHNESS_DAYS[timeFilter]),
    };
  }

  return {
    objective: `Find the most relevant web pages for: ${q}`,
    search_queries: [q],
    mode,
    advanced_settings,
  };
};

export const buildSearchUrl = () => API_URL;

export const buildHeaders = (apiKey) => ({
  Accept: "application/json",
  "Content-Type": "application/json",
  "x-api-key": apiKey,
});
