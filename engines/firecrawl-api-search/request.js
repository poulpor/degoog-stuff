import { API_URL, PAGE_SIZE, TBS_MAP, isCountryCode } from "./const/search.js";

export const buildHeaders = (apiKey) => ({
  Authorization: `Bearer ${apiKey}`,
  Accept: "application/json",
  "Content-Type": "application/json",
});

export const buildSearchBody = (query, timeFilter, options = {}) => {
  const body = {
    query,
    limit: PAGE_SIZE,
    sources: ["web"],
  };

  if (timeFilter && timeFilter !== "any" && timeFilter !== "custom") {
    const tbs = TBS_MAP[timeFilter];
    if (tbs) body.tbs = tbs;
  }

  if (options.safeSearch) body.safe = true;

  if (isCountryCode(options.country)) {
    body.country = options.country.toUpperCase();
  }

  if (Array.isArray(options.includeDomains) && options.includeDomains.length) {
    body.includeDomains = options.includeDomains.slice(0, 100);
  }

  if (Array.isArray(options.excludeDomains) && options.excludeDomains.length) {
    body.excludeDomains = options.excludeDomains.slice(0, 100);
  }

  return body;
};

export const SEARCH_URL = API_URL;