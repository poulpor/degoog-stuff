import {
  API_URL,
  DEFAULT_TYPE,
  FRESHNESS_HOURS,
  PAGE_SIZE,
  isCountryCode,
  isTypeAllowed,
} from "./const/search.js";

export const buildHeaders = (apiKey) => ({
  "x-api-key": apiKey,
  Accept: "application/json",
  "Content-Type": "application/json",
});

const resolveStartDate = (timeFilter, now = new Date()) => {
  if (!timeFilter || timeFilter === "any" || timeFilter === "custom") {
    return null;
  }

  const hours = FRESHNESS_HOURS[timeFilter];
  if (!hours) return null;

  return new Date(now.getTime() - hours * 3600 * 1000).toISOString();
};

export const buildSearchBody = (query, timeFilter, options = {}) => {
  const body = {
    query,
    type: isTypeAllowed(options.type) ? options.type : DEFAULT_TYPE,
    numResults: PAGE_SIZE,
    // Sans contents, Exa ne renvoie aucun extrait : le snippet serait vide.
    contents: { highlights: true },
  };

  if (options.moderation) body.moderation = true;

  if (isCountryCode(options.country)) {
    body.userLocation = options.country.toUpperCase();
  }

  if (Array.isArray(options.includeDomains) && options.includeDomains.length) {
    body.includeDomains = options.includeDomains.slice(0, 1200);
  }

  if (Array.isArray(options.excludeDomains) && options.excludeDomains.length) {
    body.excludeDomains = options.excludeDomains.slice(0, 1200);
  }

  const start = resolveStartDate(timeFilter);
  if (start) body.startPublishedDate = start;

  return body;
};

export const SEARCH_URL = API_URL;