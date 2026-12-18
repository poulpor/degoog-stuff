import {
  API_URL,
  DEFAULT_FORMAT,
  DEFAULT_LIMIT,
  DEFAULT_WORKFLOW,
  FRESHNESS_DAYS,
  MAX_LIMIT,
  MIN_PAGE,
  isRegionCode,
} from "./const/search.js";

const toISODate = (date) => date.toISOString().slice(0, 10);

const resolveAfterDate = (timeFilter) => {
  if (!timeFilter || timeFilter === "any" || timeFilter === "custom") {
    return null;
  }

  const days = FRESHNESS_DAYS[timeFilter];
  if (!days) return null;

  const date = new Date();
  date.setDate(date.getDate() - days);
  return toISODate(date);
};

export const buildHeaders = (apiKey) => ({
  Authorization: `Bot ${apiKey}`,
  Accept: "application/json",
  "Content-Type": "application/json",
});

export const buildSearchBody = (query, page, timeFilter, options = {}) => {
  const pageNumber = Math.min(
    Math.max(Number(page) || MIN_PAGE, MIN_PAGE),
    10
  );

  const body = {
    query,
    workflow: DEFAULT_WORKFLOW,
    format: DEFAULT_FORMAT,
    page: pageNumber,
    limit: Math.min(Math.max(Number(options.limit) || DEFAULT_LIMIT, 1), MAX_LIMIT),
  };

  if (options.lensId) body.lens_id = options.lensId;

  const filters = {};

  if (options.safeSearch) filters.safe_search = true;

  if (isRegionCode(options.region)) {
    filters.region = options.region.toUpperCase();
  }

  const after = resolveAfterDate(timeFilter);
  if (after) filters.after = after;

  if (Object.keys(filters).length) body.filters = filters;

  return body;
};

export const SEARCH_URL = API_URL;