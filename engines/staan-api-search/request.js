import {
  API_URL,
  DEFAULT_MARKET,
  DEFAULT_SAFESEARCH,
  MAX_QUERY_CHARS,
  PAGE_SIZE,
  isMarketAllowed,
} from "./const/search.js";

export const pageToOffset = (page) => (Math.max(Number(page) || 1, 1) - 1) * PAGE_SIZE;

export const buildSearchUrl = (query, page, context, options = {}) => {
  const params = new URLSearchParams({
    q: String(query).slice(0, MAX_QUERY_CHARS),
    offset: String(pageToOffset(page)),
    safesearch: options.safesearch || DEFAULT_SAFESEARCH,
  });

  const market = context?.market || options.market || DEFAULT_MARKET;
  if (isMarketAllowed(market)) params.set("market", market);

  return `${API_URL}?${params}`;
};

export const buildHeaders = (apiKey) => ({
  Accept: "application/json",
  Authorization: `Bearer ${apiKey}`,
});
