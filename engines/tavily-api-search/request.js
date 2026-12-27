import {
  API_URL,
  DEFAULT_DEPTH,
  PAGE_SIZE,
  TIME_RANGE,
  isCountryAllowed,
  isDepthAllowed,
} from "./const/search.js";

// safe_search n'est pas pris en charge avec ces profondeurs.
const NO_SAFE_SEARCH_DEPTHS = new Set(["fast", "ultra-fast"]);

export const buildHeaders = (apiKey) => ({
  Authorization: `Bearer ${apiKey}`,
  Accept: "application/json",
  "Content-Type": "application/json",
});

export const buildSearchBody = (query, timeFilter, options = {}) => {
  const depth = isDepthAllowed(options.depth) ? options.depth : DEFAULT_DEPTH;

  const body = {
    query,
    search_depth: depth,
    max_results: PAGE_SIZE,
    include_published_date: true,
    include_favicon: true,
    // Ajoute usage.credits à la réponse : coût réel de la recherche.
    include_usage: true,
  };

  if (options.includeImages) body.include_images = true;

  if (options.safeSearch && !NO_SAFE_SEARCH_DEPTHS.has(depth)) {
    body.safe_search = true;
  }

  if (options.filterByDate) body.filter_by_published_date = true;

  const language = String(options.language ?? "").trim();
  if (language) body.language = language;

  // Boost régional uniquement (topic "general", le défaut).
  if (isCountryAllowed(options.country) && options.country) {
    body.country = options.country.trim().toLowerCase();
  }

  const range = TIME_RANGE[timeFilter];
  if (range) body.time_range = range;

  return body;
};

export const SEARCH_URL = API_URL;
