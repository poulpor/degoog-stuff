import {
  API_URL,
  DEFAULT_DEPTH,
  PAGE_SIZE,
  TIME_RANGE,
  isCountryAllowed,
  isDepthAllowed,
} from "./const/search.js";

export const buildHeaders = (apiKey) => ({
  Authorization: `Bearer ${apiKey}`,
  Accept: "application/json",
  "Content-Type": "application/json",
});

export const buildSearchBody = (query, timeFilter, options = {}) => {
  const body = {
    query,
    search_depth: isDepthAllowed(options.depth) ? options.depth : DEFAULT_DEPTH,
    max_results: PAGE_SIZE,
    include_published_date: true,
    include_favicon: true,
    // Free to enable: adds usage.credits to the response, useful to verify
    // the real cost of a search without calling /usage.
    include_usage: true,
  };

  if (options.includeImages) body.include_images = true;

  if (options.safeSearch) body.safe_search = true;

  if (options.filterByDate) body.filter_by_published_date = true;

  if (options.language) body.language = options.language;

  // Regional boost only: Tavily ranks sources from that country higher
  // without excluding the rest. Only supported with topic "general",
  // which is the default.
  if (isCountryAllowed(options.country)) {
    body.country = options.country;
  }

  const range = TIME_RANGE[timeFilter];
  if (range) body.time_range = range;

  return body;
};

export const SEARCH_URL = API_URL;